import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { isIP } from 'node:net';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import type { Database } from 'better-sqlite3';
import { parse as parseYaml } from 'yaml';
import { html, raw } from 'hono/html';
import {
  docsFolderOf, encodedSlug, forLocale, isDocSourcePath, localePath, publicSlug,
  type NoteRow, type SiteConfig,
} from '@opennote/core';
import { SubscribersRepo } from '@opennote/db';
import {
  formatFromHeader, parseMailbox, resolveSmtpConfigFromEnv, sendSmtpMail, type SmtpSendFn,
} from './smtp-client.js';
import {
  listAllQqBotGroups, listEnabledQqBotGroupIds, resolveQqOfficialConfig, resolveQqOneBotConfig,
  sendQqOfficialMessage, sendQqOneBotMessage, type QqBotGroupRow,
} from './qq-bot.js';

export interface DigestItem {
  section: 'posts' | 'docs';
  slug: string;
  title: string;
  url: string;
  timestamp: string;
  changelog?: string;
  summary?: string;
  excerpt?: string;
  highlights?: readonly string[];
  coverUrl?: string;
  readingMinutes?: number;
  tags?: readonly string[];
}

export interface DigestRecommendation {
  title: string;
  url: string;
  summary?: string;
  readingMinutes?: number;
  publishedDate?: string;
}

export interface Digest {
  title: string;
  items: readonly DigestItem[];
}

export interface DigestOptions {
  since?: string;
  vaultDir?: string;
  includeAllWikiUpdates?: boolean;
  locales?: readonly string[];
}

interface Webhooks {
  wecomWebhook?: string;
  feishuWebhook?: string;
  qqWebhook?: string;
  discordWebhook?: string;
}

export interface DigestDeps extends Webhooks {
  db: Database;
  config: SiteConfig;
  salt?: string;
  vaultDir?: string;
  fetchImpl?: typeof fetch;
  smtpSender?: SmtpSendFn;
}

export interface DispatchOptions extends DigestOptions, Webhooks {
  dryRun?: boolean;
}

interface RichEmailBody {
  html: string;
  chars: number;
}

const EMAIL_FULL_BODY_MAX_CHARS = 4500;
const FEISHU_IMAGE_MAX_BYTES = 8 * 1024 * 1024;
const HIGH_RISK_EMAIL_HOSTS = new Set(['qm.qq.com', 'applink.feishu.cn']);

export function isHighRiskEmailUrl(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    for (const blocked of HIGH_RISK_EMAIL_HOSTS) {
      if (host === blocked || host.endsWith(`.${blocked}`)) return true;
    }
    return false;
  } catch {
    return true;
  }
}

function resolveCommunityPageUrl(siteUrl: string, wikiUrl?: string): string {
  const base = (wikiUrl || siteUrl).replace(/\/+$/, '');
  return `${base}/docs/community-and-links.html`;
}

export function signUnsubscribeToken(email: string, secret: string): string {
  return createHmac('sha256', secret).update(email.trim().toLowerCase()).digest('hex');
}

export function verifyUnsubscribeToken(email: string, token: string, secret: string): boolean {
  if (token.length !== 64 || /[^0-9a-f]/i.test(token)) return false;
  return timingSafeEqual(Buffer.from(token, 'hex'), Buffer.from(signUnsubscribeToken(email, secret), 'hex'));
}

/** Keep links valid across restarts even on installations without an explicit subscriber salt. */
export function subscriberSalt(db: Database, configured?: string): string {
  const salt = configured || process.env.OPENNOTE_SUBSCRIBERS_SALT;
  if (salt) return salt;
  db.exec(`
    CREATE TABLE IF NOT EXISTS digest_signing_key (
      id INTEGER PRIMARY KEY CHECK (id = 1), secret TEXT NOT NULL
    );
    INSERT OR IGNORE INTO digest_signing_key (id, secret) VALUES (1, hex(randomblob(32)));
  `);
  return db.prepare<[], { secret: string }>('SELECT secret FROM digest_signing_key WHERE id = 1').get()!.secret;
}

type DigestRow = Pick<
  NoteRow,
  'slug' | 'url_slug' | 'lang' | 'title' | 'summary' | 'cover' | 'body_html' | 'body_text'
  | 'reading_minutes' | 'source_path' | 'published_at' | 'created_at' | 'updated_at'
>;

interface DigestFrontmatter {
  notify?: boolean;
  changelog?: string;
  tldr?: string;
  cover?: string;
}

async function readDigestFrontmatter(vault: string, source: string): Promise<DigestFrontmatter> {
  const path = resolve(vault, source);
  const rel = relative(vault, path);
  if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) return { notify: false };
  try {
    const rawText = await readFile(path, 'utf8');
    const yaml = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(rawText)?.[1];
    if (!yaml) return {};
    const fm = parseYaml(yaml) as {
      notify?: unknown;
      changelog?: unknown;
      tldr?: unknown;
      digest_summary?: unknown;
      cover?: unknown;
    } | null;
    const cleanStr = (v: unknown) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');
    const changelog = cleanStr(fm?.changelog);
    const tldr = cleanStr(fm?.tldr) || cleanStr(fm?.digest_summary);
    const cover = typeof fm?.cover === 'string' ? fm.cover.trim() : '';
    return {
      ...(typeof fm?.notify === 'boolean' && { notify: fm.notify }),
      ...(changelog && { changelog }),
      ...(tldr && { tldr }),
      ...(cover && { cover }),
    };
  } catch (error) {
    // A missing vault file has no metadata. Never send a file whose notification preference could not be parsed.
    return (error as NodeJS.ErrnoException).code === 'ENOENT' ? {} : { notify: false };
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)));
}

function stripTags(htmlStr: string): string {
  return decodeHtmlEntities(htmlStr.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function truncateText(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars - 1);
  const stop = Math.max(
    slice.lastIndexOf('。'),
    slice.lastIndexOf('！'),
    slice.lastIndexOf('？'),
    slice.lastIndexOf('. '),
    slice.lastIndexOf('! '),
    slice.lastIndexOf('? '),
  );
  if (stop >= Math.floor(maxChars * 0.55)) {
    return slice.slice(0, stop + 1).trim();
  }
  const space = slice.lastIndexOf(' ');
  if (space >= Math.floor(maxChars * 0.7)) {
    return slice.slice(0, space).trim() + '…';
  }
  return slice.trim() + '…';
}

function resolvePublicMediaUrl(rawUrl: string | null | undefined, baseOrigin: string): string | undefined {
  const trimmed = rawUrl?.trim();
  if (!trimmed || /^(?:javascript|vbscript|data|file):/i.test(trimmed)) return undefined;
  try {
    const resolved = trimmed.startsWith('/') ? new URL(trimmed, baseOrigin) : new URL(trimmed);
    if (resolved.protocol !== 'https:' && resolved.protocol !== 'http:') return undefined;
    return resolved.href;
  } catch {
    return undefined;
  }
}

function extractFirstInlineImage(
  bodyHtml: string | null | undefined,
  baseOrigin: string,
  skipUrls?: ReadonlySet<string>,
): string | undefined {
  if (!bodyHtml) return undefined;
  const imgRe = /<img\b[^>]*\bsrc=(?:"([^"]+)"|'([^']+)')[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = imgRe.exec(bodyHtml)) !== null) {
    const src = (match[1] ?? match[2] ?? '').trim();
    if (!src || src.startsWith('data:') || /\.svg(?:\?|$)/i.test(src)) continue;
    const resolved = resolvePublicMediaUrl(src, baseOrigin);
    if (!resolved) continue;
    if (skipUrls?.has(resolved) || /(?:wechat[-_]?qr|qrcode)/i.test(resolved)) continue;
    return resolved;
  }
  return undefined;
}

function extractLeadParagraphs(bodyHtml: string | null | undefined, bodyText: string | null | undefined): string[] {
  const paras: string[] = [];
  if (bodyHtml) {
    // Strip block-level embeds/code fences but preserve inline <code> inside paragraphs.
    const cleaned = bodyHtml
      .replace(/<(?:script|style|pre|table|figure|figcaption|blockquote)\b[^>]*>[\s\S]*?<\/(?:script|style|pre|table|figure|figcaption|blockquote)>/gi, '');
    const pRe = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
    let match: RegExpExecArray | null;
    while ((match = pRe.exec(cleaned)) !== null && paras.length < 4) {
      const text = stripTags(match[1] ?? '');
      if (text.length >= 24) paras.push(text);
    }
  }
  if (!paras.length && bodyText) {
    for (const chunk of bodyText.split(/\r?\n\s*\r?\n/)) {
      const text = chunk.replace(/\s+/g, ' ').trim();
      if (text.length >= 24) paras.push(text);
      if (paras.length >= 3) break;
    }
  }
  return paras;
}

const NON_HIGHLIGHT_HEADING_RE =
  /^(?:往期推荐|往期精选|相关推荐|相关阅读|延伸阅读|推荐阅读|扩展阅读|参考资料|参考链接|further\s+reading|related\s+(?:posts?|reading|articles?)|references?|see\s+also|more\s+from\b)/i;

const INLINE_RECS_HEADING_RE =
  /<h[23]\b[^>]*>[^<]*(?:往期推荐|往期精选|相关推荐|further\s+reading|related\s+posts?)/i;

function extractHighlights(bodyHtml: string | null | undefined): string[] {
  if (!bodyHtml) return [];
  const headings: string[] = [];
  const hRe = /<h2\b[^>]*>([\s\S]*?)<\/h2>/gi;
  let match: RegExpExecArray | null;
  while ((match = hRe.exec(bodyHtml)) !== null && headings.length < 4) {
    const inner = (match[1] ?? '')
      .replace(/<a\b[^>]*\bclass=(?:"[^"]*\bheading-anchor\b[^"]*"|'[^']*\bheading-anchor\b[^']*')[^>]*>[\s\S]*?<\/a>/gi, '');
    const text = stripTags(inner).replace(/^#+\s*/, '').replace(/\s*#$/, '').trim();
    if (text.length >= 4 && text.length <= 90 && !NON_HIGHLIGHT_HEADING_RE.test(text)) {
      headings.push(text);
    }
  }
  return headings;
}

function overlapsSignificantly(a: string, b: string): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/[\s\p{P}]+/gu, '');
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return false;
  const sampleLen = Math.min(36, na.length, nb.length);
  return sampleLen >= 16 && (na.includes(nb.slice(0, sampleLen)) || nb.includes(na.slice(0, sampleLen)));
}

/**
 * Sanitize article HTML for email clients:
 * - removes scripts, styles, iframes, embeds, forms, svgs, media and event handlers;
 * - strips javascript:/data: URLs, rewrites high-risk third-party shortlinks (qm.qq.com / applink.feishu.cn)
 *   to the own-domain community directory, and resolves relative href/src against baseOrigin;
 * - applies clean email-safe inline styles to common editorial blocks.
 */
export function sanitizeHtmlForEmail(rawHtml: string, baseOrigin: string, communityFallbackUrl?: string): string {
  const origin = baseOrigin.replace(/\/+$/, '');
  const fallbackCommunityHref = communityFallbackUrl ?? resolveCommunityPageUrl(origin);
  let clean = rawHtml
    .replace(/<a\b[^>]*\bclass=(?:"[^"]*\bheading-anchor\b[^"]*"|'[^']*\bheading-anchor\b[^']*')[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<(?:script|style|iframe|object|embed|form|svg|video|audio|canvas|noscript)\b[^>]*>[\s\S]*?<\/(?:script|style|iframe|object|embed|form|svg|video|audio|canvas|noscript)>/gi, '')
    .replace(/<(?:input|button|textarea|select|link|meta|base|iframe|object|embed)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:style|class|id|data-[a-z0-9_-]+)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Rewrite <a href="..."> safely
  clean = clean.replace(/<a\b([^>]*)\bhref=(?:"([^"]*)"|'([^']*)')([^>]*)>/gi, (_m, pre: string, d1: string, d2: string, post: string) => {
    const rawHref = (d1 ?? d2 ?? '').trim();
    const resolvedHref = resolvePublicMediaUrl(rawHref, origin);
    const safeHref = !resolvedHref
      ? '#'
      : isHighRiskEmailUrl(resolvedHref)
        ? fallbackCommunityHref
        : resolvedHref;
    const escapedHref = safeHref.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    return `<a${pre} href="${escapedHref}" style="color:#2563eb;text-decoration:underline;"${post}>`;
  });

  // Rewrite <img src="..."> safely (drop unsafe or SVG/data images)
  clean = clean.replace(/<img\b([^>]*)>/gi, (_m, attrs: string) => {
    const srcMatch = /\bsrc=(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const altMatch = /\balt=(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const rawSrc = (srcMatch?.[1] ?? srcMatch?.[2] ?? '').trim();
    if (!rawSrc || /\.svg(?:\?|$)/i.test(rawSrc)) return '';
    const safeSrc = resolvePublicMediaUrl(rawSrc, origin);
    if (!safeSrc) return '';
    const alt = (altMatch?.[1] ?? altMatch?.[2] ?? '').replace(/"/g, '&quot;');
    const escapedSrc = safeSrc.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    return `<img src="${escapedSrc}" alt="${alt}" style="max-width:100%;height:auto;border-radius:8px;margin:14px 0;display:block;">`;
  });

  // Apply crisp inline email typography
  return clean
    .replace(/<h1\b[^>]*>/gi, '<h2 style="margin:22px 0 10px;font-size:20px;line-height:1.35;color:#111827;">')
    .replace(/<\/h1>/gi, '</h2>')
    .replace(/<h2\b[^>]*>/gi, '<h2 style="margin:22px 0 10px;font-size:18px;line-height:1.4;color:#111827;">')
    .replace(/<h3\b[^>]*>/gi, '<h3 style="margin:18px 0 8px;font-size:16px;line-height:1.4;color:#1f2937;">')
    .replace(/<p\b[^>]*>/gi, '<p style="margin:0 0 12px;font-size:15px;line-height:1.75;color:#374151;">')
    .replace(/<blockquote\b[^>]*>/gi, '<blockquote style="margin:14px 0;padding:10px 14px;border-left:3px solid #93c5fd;background:#f8fafc;color:#475569;border-radius:4px;">')
    .replace(/<ul\b[^>]*>/gi, '<ul style="margin:0 0 14px;padding-left:20px;color:#374151;">')
    .replace(/<ol\b[^>]*>/gi, '<ol style="margin:0 0 14px;padding-left:20px;color:#374151;">')
    .replace(/<li\b[^>]*>/gi, '<li style="margin:0 0 6px;font-size:15px;line-height:1.65;">')
    .replace(/<pre\b[^>]*>/gi, '<pre style="margin:14px 0;padding:12px 14px;background:#0f172a;color:#e2e8f0;border-radius:8px;overflow-x:auto;font-size:13px;line-height:1.55;">')
    .replace(/<code\b[^>]*>/gi, '<code style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.9em;">')
    .replace(/<hr\b[^>]*\/?>/gi, '<hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">')
    .replace(/<table\b[^>]*>/gi, '<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:14px;">')
    .replace(/<th\b[^>]*>/gi, '<th style="border:1px solid #e5e7eb;padding:8px 10px;background:#f8fafc;text-align:left;color:#111827;">')
    .replace(/<td\b[^>]*>/gi, '<td style="border:1px solid #e5e7eb;padding:8px 10px;color:#374151;">')
    .trim();
}

function parseAllowedLocales(explicit?: readonly string[], envRaw?: string): Set<string> | null {
  const list = explicit?.length
    ? explicit
    : (envRaw ?? process.env.DIGEST_LOCALES ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  return list.length ? new Set(list.map((s) => s.toLowerCase())) : null;
}

async function collectDigestData(
  db: Database,
  config: SiteConfig,
  opts: DigestOptions = {},
): Promise<{ items: DigestItem[]; fullBodies: Map<string, RichEmailBody> }> {
  const until = Date.now();
  const since = new Date(opts.since ?? until - 86_400_000);
  const rows = db.prepare<{ since: string }, DigestRow>(`
    SELECT slug, url_slug, lang, title, summary, cover, body_html, body_text, reading_minutes,
           source_path, published_at, created_at, updated_at
    FROM notes
    WHERE visibility = 'public' AND (julianday(COALESCE(published_at, created_at)) > julianday(@since)
                                   OR julianday(updated_at) > julianday(@since))
  `).all({ since: since.toISOString() });

  const allowedLocales = parseAllowedLocales(opts.locales);
  const locales = new Map(Object.entries(config.i18n?.locales ?? {})
    .filter(([key, locale]) => {
      if (locale.external_origin) return false;
      if (!allowedLocales) return true;
      return allowedLocales.has(key.toLowerCase()) || allowedLocales.has(locale.content_lang.toLowerCase());
    })
    .map(([key, locale]) => [locale.content_lang, forLocale(config, key)]));

  const hasTagsTable = Boolean(
    db.prepare<[], { name: string }>("SELECT name FROM sqlite_master WHERE type='table' AND name='tags'").get(),
  );
  const tagsStmt = hasTagsTable
    ? db.prepare<[string], { tag: string }>('SELECT tag FROM tags WHERE slug = ? LIMIT 4')
    : null;

  const vault = opts.vaultDir ?? config.paths.vault;
  const items: DigestItem[] = [];
  const fullBodies = new Map<string, RichEmailBody>();

  for (const row of rows) {
    const local = config.i18n ? locales.get(row.lang ?? '') : config;
    if (!local || (row.published_at && Date.parse(row.published_at) > until)) continue;
    const section = isDocSourcePath(row.source_path, docsFolderOf(local)) ? 'docs' : 'posts';
    const timestamp = section === 'docs' ? row.updated_at : row.published_at ?? row.created_at;
    const time = Date.parse(timestamp);
    if (!(time > since.getTime() && time <= until)) continue;
    const fm = vault ? await readDigestFrontmatter(vault, row.source_path) : {};
    if (fm.notify === false || (section === 'docs' && fm.notify !== true && !opts.includeAllWikiUpdates)) continue;

    const wikiUrl = (local.docs as { url?: string } | undefined)?.url;
    const base = (section === 'docs' && wikiUrl ? wikiUrl : local.site.url).replace(/\/+$/, '');
    const url = base + localePath(local, '/' + section + '/' + encodedSlug(row) + '.html');
    const siteOrigin = local.site.url.replace(/\/+$/, '');

    const rawSummary = fm.tldr || row.summary?.trim().replace(/\s+/g, ' ') || '';
    const leadParas = extractLeadParagraphs(row.body_html, row.body_text);
    const summary = rawSummary
      ? truncateText(rawSummary, 280)
      : leadParas[0]
        ? truncateText(leadParas[0], 260)
        : undefined;

    const distinctLeads = leadParas.filter((p) => !summary || !overlapsSignificantly(p, summary));
    const excerpt = distinctLeads.length
      ? truncateText(distinctLeads.slice(0, 2).join('\n\n'), 360)
      : undefined;

    const channelQrUrls = new Set(
      [
        resolvePublicMediaUrl(config.docs?.channels?.wechat_mp_qr, siteOrigin),
        resolvePublicMediaUrl(config.docs?.channels?.wechat_qr, siteOrigin),
      ].filter((u): u is string => Boolean(u)),
    );
    const highlights = extractHighlights(row.body_html);
    const explicitCover =
      resolvePublicMediaUrl(fm.cover, siteOrigin)
      ?? resolvePublicMediaUrl(row.cover, siteOrigin)
      ?? extractFirstInlineImage(row.body_html, siteOrigin, channelQrUrls);
    const hasSubstance = Boolean(summary || (row.body_text && row.body_text.trim().length > 0));
    const ogFallback = hasSubstance ? `${siteOrigin}/og/${encodeURIComponent(row.slug)}.png` : undefined;
    const coverUrl = explicitCover ?? ogFallback;

    const readingMinutes = typeof row.reading_minutes === 'number' && row.reading_minutes > 0
      ? Math.round(row.reading_minutes)
      : undefined;
    const tags = tagsStmt ? tagsStmt.all(row.slug).map((r) => r.tag).filter(Boolean) : [];

    if (row.body_html?.trim()) {
      const sanitized = sanitizeHtmlForEmail(row.body_html, siteOrigin, resolveCommunityPageUrl(siteOrigin, wikiUrl));
      if (sanitized) {
        fullBodies.set(url, { html: sanitized, chars: (row.body_text ?? '').trim().length });
      }
    }

    items.push({
      section,
      slug: publicSlug(row),
      title: row.title,
      url,
      timestamp: new Date(time).toISOString(),
      ...(fm.changelog && { changelog: fm.changelog }),
      ...(summary && { summary }),
      ...(excerpt && { excerpt }),
      ...(highlights.length && { highlights }),
      ...(coverUrl && { coverUrl }),
      ...(readingMinutes && hasSubstance && { readingMinutes }),
      ...(tags.length && { tags }),
    });
  }

  items.sort((a, b) => b.timestamp.localeCompare(a.timestamp) || a.url.localeCompare(b.url));
  return { items, fullBodies };
}

export async function collectDigestItems(db: Database, config: SiteConfig, opts: DigestOptions = {}): Promise<DigestItem[]> {
  const { items } = await collectDigestData(db, config, opts);
  return items;
}

type RecommendationRow = Pick<
  NoteRow,
  'slug' | 'url_slug' | 'lang' | 'title' | 'summary' | 'reading_minutes' | 'source_path' | 'published_at' | 'created_at'
>;

export function collectRecentRecommendations(
  db: Database,
  config: SiteConfig,
  excludeUrls: ReadonlySet<string>,
  opts: Pick<DigestOptions, 'locales'> = {},
  limit = 3,
): DigestRecommendation[] {
  if (limit <= 0) return [];
  const nowMs = Date.now();
  const allowedLocales = parseAllowedLocales(opts.locales);
  const locales = new Map(Object.entries(config.i18n?.locales ?? {})
    .filter(([key, locale]) => {
      if (locale.external_origin) return false;
      if (!allowedLocales) return true;
      return allowedLocales.has(key.toLowerCase()) || allowedLocales.has(locale.content_lang.toLowerCase());
    })
    .map(([key, locale]) => [locale.content_lang, forLocale(config, key)]));

  const localeLangs = config.i18n ? [...locales.keys()] : null;
  if (localeLangs && localeLangs.length === 0) return [];

  const rows = localeLangs
    ? db.prepare<string[], RecommendationRow>(`
        SELECT slug, url_slug, lang, title, summary, reading_minutes, source_path, published_at, created_at
        FROM notes
        WHERE visibility = 'public' AND lang IN (${localeLangs.map(() => '?').join(', ')})
        ORDER BY julianday(COALESCE(published_at, created_at)) DESC
      `).all(...localeLangs)
    : db.prepare<[], RecommendationRow>(`
        SELECT slug, url_slug, lang, title, summary, reading_minutes, source_path, published_at, created_at
        FROM notes
        WHERE visibility = 'public'
        ORDER BY julianday(COALESCE(published_at, created_at)) DESC
      `).all();

  const recs: DigestRecommendation[] = [];
  const seen = new Set(excludeUrls);
  for (const row of rows) {
    if (recs.length >= limit) break;
    const local = config.i18n ? locales.get(row.lang ?? '') : config;
    if (!local) continue;
    if (row.published_at && Date.parse(row.published_at) > nowMs) continue;
    if (isDocSourcePath(row.source_path, docsFolderOf(local))) continue;

    const base = local.site.url.replace(/\/+$/, '');
    const url = base + localePath(local, '/posts/' + encodedSlug(row) + '.html');
    if (seen.has(url)) continue;
    seen.add(url);

    const rawSummary = row.summary?.trim().replace(/\s+/g, ' ') || '';
    const summary = rawSummary ? truncateText(rawSummary, 100) : undefined;
    const readingMinutes = typeof row.reading_minutes === 'number' && row.reading_minutes > 0
      ? Math.round(row.reading_minutes)
      : undefined;
    const ts = row.published_at ?? row.created_at;
    const parsedTs = ts ? Date.parse(ts) : NaN;
    const publishedDate = Number.isFinite(parsedTs) ? new Date(parsedTs).toISOString().slice(0, 10) : undefined;

    recs.push({
      title: row.title,
      url,
      ...(summary && { summary }),
      ...(readingMinutes && { readingMinutes }),
      ...(publishedDate && { publishedDate }),
    });
  }
  return recs;
}

const sectionNames = { posts: '📝 技术博客 · Blog posts', docs: '📘 知识库 · Wiki updates' } as const;

function sections(digest: Digest) {
  return (['posts', 'docs'] as const)
    .map((section) => ({
      section,
      title: sectionNames[section],
      items: digest.items.filter((item) => item.section === section),
    }))
    .filter((group) => group.items.length);
}

function isZhLanguage(lang?: string): boolean {
  return !lang || /^zh\b/i.test(lang);
}

function markdownText(text: string): string {
  return text.replace(/\s+/g, ' ').replace(/[\\`*_\[\]<>]/g, '\\$&');
}

function hasRichMeta(items: readonly DigestItem[]): boolean {
  return items.some((i) => Boolean(i.summary || i.excerpt || i.highlights?.length || i.coverUrl));
}

function formatRichMarkdownItem(item: DigestItem, opts: { rich: boolean; zh?: boolean | undefined }): { full: string; compact: string } {
  const url = item.url.replace(/\(/g, '%28').replace(/\)/g, '%29');
  const link = `[${markdownText(item.title)}](${url})`;
  const compactBase = `- ${link}` + (item.changelog ? ` — ${markdownText(item.changelog)}` : '');
  if (!opts.rich) return { full: compactBase, compact: compactBase };

  const metaParts: string[] = [];
  if (item.readingMinutes) {
    metaParts.push(opts.zh === false ? `⏱ ${item.readingMinutes} min read` : `⏱ 约 ${item.readingMinutes} 分钟`);
  }
  if (item.tags?.length) {
    metaParts.push(item.tags.slice(0, 3).map((t) => `#${markdownText(t)}`).join(' '));
  }

  const lines: string[] = [`**${link}**` + (metaParts.length ? `  (${metaParts.join(' · ')})` : '')];
  if (item.changelog) {
    lines.push((opts.zh === false ? '**Update:** ' : '**本次更新：**') + markdownText(item.changelog));
  }
  if (item.summary) {
    lines.push(markdownText(item.summary));
  }
  if (item.excerpt) {
    for (const para of item.excerpt.split(/\n{2,}/).slice(0, 2)) {
      const clean = para.trim();
      if (clean) lines.push(markdownText(clean));
    }
  }
  if (item.highlights?.length) {
    const headingLabel = opts.zh === false ? '**Key takeaways:**' : '**核心看点：**';
    lines.push(headingLabel + '\n' + item.highlights.slice(0, 4).map((h) => `• ${markdownText(h)}`).join('\n'));
  }
  const ctaText = opts.zh === false
    ? `👉 [Read full details & more →](${url})`
    : (item.readingMinutes
        ? `👉 [查看更多详情与完整内容（约 ${item.readingMinutes} 分钟）↗](${url})`
        : `👉 [查看更多详情与完整内容 ↗](${url})`);
  lines.push(ctaText);
  return { full: lines.join('\n\n'), compact: compactBase };
}

// Keep complete links and report overflow. Byte budgets also bound UTF-8 CJK and emoji on WeCom/Feishu/Discord.
function markdownList(
  items: readonly DigestItem[],
  byteBudget: number,
  opts: { rich?: boolean; zh?: boolean; countByChars?: boolean } = {},
): string {
  const measure = (s: string) => (opts.countByChars ? s.length : Buffer.byteLength(s));
  const useRich = Boolean(opts.rich && items.length <= 5 && hasRichMeta(items));
  const sepStr = useRich ? '\n\n---\n\n' : '\n';
  const blocks: string[] = [];
  let used = 0;

  for (const item of items) {
    const { full, compact } = formatRichMarkdownItem(item, { rich: useRich, zh: opts.zh });
    const sepCost = blocks.length ? measure(sepStr) : 0;
    const candidate = used + sepCost + measure(full) <= byteBudget - 40 ? full : compact;
    const cost = sepCost + measure(candidate);
    if (used + cost > byteBudget - 40) break;
    used += cost;
    blocks.push(candidate);
  }
  if (blocks.length < items.length) {
    blocks.push('… (+' + (items.length - blocks.length) + ')');
  }
  return blocks.join(sepStr);
}

export function formatWecomPayload(digest: Digest) {
  const groups = sections(digest);
  const title = '**' + markdownText(digest.title.slice(0, 200)) + '**';
  const budget = Math.floor((3950 - Buffer.byteLength(title)) / Math.max(groups.length, 1));
  const content = [
    title,
    ...groups.map((g) => '**' + g.title + '**\n' + markdownList(g.items, budget, { rich: true })),
  ].join('\n\n');
  return { msgtype: 'markdown' as const, markdown: { content } };
}

export interface FeishuFormatOptions {
  imgKeys?: Record<string, string> | undefined;
  language?: string | undefined;
}

export function formatFeishuPayload(digest: Digest, opts: FeishuFormatOptions = {}) {
  const groups = sections(digest);
  const zh = isZhLanguage(opts.language);
  const rich = hasRichMeta(digest.items);
  const elements: Record<string, unknown>[] = [];

  // Optional hero cover image (uploaded to Feishu im/v1/images when FEISHU_APP_ID/SECRET are configured)
  const lead = digest.items[0];
  const heroKey = lead?.coverUrl ? opts.imgKeys?.[lead.coverUrl] : undefined;
  if (heroKey && lead) {
    elements.push({
      tag: 'img',
      img_key: heroKey,
      alt: { tag: 'plain_text', content: lead.title.slice(0, 120) },
      mode: 'fit_horizontal',
      preview: true,
    });
  }

  const perGroupBudget = Math.floor(11000 / Math.max(groups.length, 1));
  for (const g of groups) {
    elements.push({
      tag: 'div',
      text: {
        tag: 'lark_md',
        content: '**' + g.title + '**\n\n' + markdownList(g.items, perGroupBudget, { rich, zh }),
      },
    });
  }

  // Add a clean primary CTA button when rich editorial metadata is present
  if (rich && lead) {
    elements.push({
      tag: 'action',
      actions: [
        {
          tag: 'button',
          text: { tag: 'plain_text', content: zh ? '查看更多详情 ↗' : 'Read full details ↗' },
          type: 'primary',
          url: lead.url,
        },
      ],
    });
  }

  const headerTitle = rich && digest.items.length === 1 && lead
    ? `${zh ? 'Lumio 更新' : 'Lumio Update'}｜${lead.title}`.slice(0, 200)
    : digest.title.slice(0, 200);

  return {
    msg_type: 'interactive' as const,
    card: {
      config: { wide_screen_mode: true },
      header: { template: 'blue', title: { tag: 'plain_text' as const, content: headerTitle } },
      elements,
    },
  };
}

export function formatQqPayload(digest: Digest) {
  const rich = hasRichMeta(digest.items);
  const coverUrl = digest.items.find((i) => i.coverUrl)?.coverUrl;

  if (rich && digest.items.length === 1) {
    const item = digest.items[0]!;
    const parts: string[] = [`【${item.title}】`];
    if (item.changelog) parts.push(`本次更新：${item.changelog}`);
    if (item.summary) parts.push(item.summary);
    if (item.highlights?.length) {
      parts.push('核心看点：\n' + item.highlights.slice(0, 3).map((h) => `• ${h}`).join('\n'));
    }
    const cta = item.readingMinutes
      ? `👉 更多详情与完整内容，点此查看（约 ${item.readingMinutes} 分钟）：\n${item.url}`
      : `👉 更多详情与完整内容，点此查看：\n${item.url}`;
    parts.push(cta);
    const full = parts.join('\n\n');
    const message = full.length <= 1950 ? full : full.slice(0, 1940) + '\n…';
    return {
      message,
      title: digest.title,
      items: digest.items,
      ...(coverUrl ? { coverUrl } : {}),
    };
  }

  const blocks = sections(digest).map((g) => {
    const formatted = g.items.map((item) => {
      if (!rich) {
        return item.title + (item.changelog ? ' — ' + item.changelog : '') + '\n' + item.url;
      }
      const header = `【${item.title}】` + (item.readingMinutes ? `（约 ${item.readingMinutes} 分钟）` : '');
      const parts = [header];
      if (item.changelog) parts.push(`本次更新：${item.changelog}`);
      if (item.summary) parts.push(item.summary);
      if (g.items.length <= 2 && item.highlights?.length) {
        parts.push('核心看点：\n' + item.highlights.slice(0, 3).map((h) => `• ${h}`).join('\n'));
      }
      parts.push(`👉 更多详情：\n${item.url}`);
      return parts.join('\n');
    });
    return [g.title, ...formatted].join('\n\n');
  });

  const full = [digest.title, ...blocks].join('\n\n');
  const message = full.length <= 1950 ? full : full.slice(0, 1940) + '\n…';
  return {
    message,
    title: digest.title,
    items: digest.items,
    ...(coverUrl ? { coverUrl } : {}),
  };
}

export function formatDiscordPayload(digest: Digest) {
  const groups = sections(digest);
  const rich = hasRichMeta(digest.items);
  const perEmbedBudget = Math.min(3900, Math.floor(5400 / Math.max(groups.length, 1)));

  return {
    content: digest.title.slice(0, 2000),
    embeds: groups.map((g) => {
      const hero = g.items.find((i) => i.coverUrl) ?? g.items[0];
      const description = markdownList(g.items, perEmbedBudget, { rich, zh: false, countByChars: true });
      return {
        title: g.title,
        description,
        color: g.section === 'posts' ? 0x2563eb : 0x059669,
        ...(hero?.url ? { url: hero.url } : {}),
        ...(hero?.coverUrl ? { image: { url: hero.coverUrl } } : {}),
      };
    }),
    allowed_mentions: { parse: [] as const },
  };
}

/** Plain-text copy ready to paste into WeChat or QQ community groups. */
export function formatForwardCopy(digest: Digest): string {
  return formatQqPayload(digest).message;
}

export interface DigestPreview {
  items: DigestItem[];
  payloads: {
    wecom: ReturnType<typeof formatWecomPayload>;
    feishu: ReturnType<typeof formatFeishuPayload>;
    qq: ReturnType<typeof formatQqPayload>;
    discord: ReturnType<typeof formatDiscordPayload>;
  };
  subscriberCount: number;
}

type Skipped<Reason extends string> = { skipped: true; reason: Reason };
type BotDelivery =
  | { ok: boolean; status: number }
  | Skipped<'webhook_not_configured' | 'no_items' | 'already_sent' | 'in_progress' | 'no_qq_groups'>;
export interface EmailDeliveryError {
  readonly status: number;
  readonly reason?: string;
}

type EmailDelivery =
  | { sent: number; failed: number; provider?: 'smtp' | 'resend'; errors?: readonly EmailDeliveryError[] }
  | Skipped<'resend_not_configured' | 'no_items' | 'no_subscribers'>;

export interface DigestDelivery extends DigestPreview {
  email: EmailDelivery;
  bots: Record<keyof DigestPreview['payloads'], BotDelivery>;
  ok: boolean;
}

export interface DigestChannelStatus {
  email: {
    configured: boolean;
    provider: 'smtp' | 'resend' | null;
    host?: string;
    from?: string;
  };
  feishu: { configured: boolean; imageUpload?: boolean };
  qq: {
    configured: boolean;
    mode: 'official' | 'onebot' | 'webhook' | null;
    allowUrls?: boolean;
    groupCount: number;
    groups: QqBotGroupRow[];
  };
  wecom: { configured: boolean };
  discord: { configured: boolean };
}

export function getDigestChannelStatus(db: Database, env: NodeJS.ProcessEnv = process.env): DigestChannelStatus {
  const smtp = resolveSmtpConfigFromEnv(env);
  const resendConfigured = Boolean(env.RESEND_API_KEY?.trim() && env.RESEND_FROM?.trim());
  const qqOfficial = resolveQqOfficialConfig(env);
  const qqOneBot = resolveQqOneBotConfig(env);
  const qqWebhook = Boolean(env.LUMIO_QQ_WEBHOOK?.trim() || env.QQ_WEBHOOK_URL?.trim());
  const feishuImageUpload = Boolean(env.FEISHU_APP_ID?.trim() && env.FEISHU_APP_SECRET?.trim());

  const qqGroups = listAllQqBotGroups(db);
  let qqMode: 'official' | 'onebot' | 'webhook' | null = null;
  let qqGroupCount = 0;
  if (qqOfficial) {
    qqMode = 'official';
    qqGroupCount = listEnabledQqBotGroupIds(db, qqOfficial.envGroupOpenIds).length;
  } else if (qqOneBot) {
    qqMode = 'onebot';
    qqGroupCount = qqOneBot.groupIds.length;
  } else if (qqWebhook) {
    qqMode = 'webhook';
    qqGroupCount = 1;
  }

  return {
    email: smtp
      ? { configured: true, provider: 'smtp', host: `${smtp.host}:${smtp.port}`, from: smtp.fromAddress }
      : resendConfigured
        ? { configured: true, provider: 'resend', from: env.RESEND_FROM!.trim() }
        : { configured: false, provider: null },
    feishu: {
      configured: Boolean(env.LUMIO_FEISHU_WEBHOOK?.trim() || env.FEISHU_WEBHOOK_URL?.trim()),
      ...(feishuImageUpload ? { imageUpload: true } : {}),
    },
    qq: {
      configured: qqMode !== null,
      mode: qqMode,
      ...(qqOfficial ? { allowUrls: qqOfficial.allowUrls } : {}),
      groupCount: qqGroupCount,
      groups: qqGroups,
    },
    wecom: { configured: Boolean(env.LUMIO_WECOM_WEBHOOK?.trim() || env.WECOM_WEBHOOK_URL?.trim()) },
    discord: { configured: Boolean(env.LUMIO_DISCORD_WEBHOOK?.trim() || env.DISCORD_WEBHOOK_URL?.trim()) },
  };
}

export function hasConfiguredDigestChannels(db: Database, env: NodeJS.ProcessEnv = process.env): boolean {
  const st = getDigestChannelStatus(db, env);
  return st.email.configured || st.feishu.configured || st.qq.configured || st.wecom.configured || st.discord.configured;
}

export function isSubscriberEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/u.test(email);
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) {
    return true;
  }
  const ipType = isIP(h);
  if (ipType === 4) {
    const parts = h.split('.').map(Number);
    const [a = 0, b = 0] = parts;
    return (
      a === 0 || a === 10 || a === 127
      || (a === 169 && b === 254)
      || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168)
      || (a === 100 && b >= 64 && b <= 127)
    );
  }
  if (ipType === 6) {
    return h === '::1' || h === '::' || h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80');
  }
  return false;
}

function ensureFeishuImageCacheTable(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS feishu_image_cache (
      url TEXT PRIMARY KEY,
      img_key TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

/**
 * Upload a public cover image to Feishu `im/v1/images` and cache its `img_key` in SQLite.
 * Requires optional `FEISHU_APP_ID` + `FEISHU_APP_SECRET` (with `im:resource` scope).
 */
export async function resolveFeishuImageKey(
  db: Database,
  coverUrl: string,
  fetcher: typeof fetch = fetch,
  env: NodeJS.ProcessEnv = process.env,
): Promise<string | null> {
  const appId = env.FEISHU_APP_ID?.trim();
  const appSecret = env.FEISHU_APP_SECRET?.trim();
  if (!appId || !appSecret || !coverUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(coverUrl);
  } catch {
    return null;
  }
  if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || isPrivateOrLocalHostname(parsed.hostname)) {
    return null;
  }

  ensureFeishuImageCacheTable(db);
  const cached = db
    .prepare<[string], { img_key: string }>('SELECT img_key FROM feishu_image_cache WHERE url = ?')
    .get(coverUrl);
  if (cached?.img_key) return cached.img_key;

  try {
    const tokenRes = await fetcher('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ app_id: appId, app_secret: appSecret }),
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    if (!tokenRes.ok) return null;
    const tokenData = (await tokenRes.json().catch(() => null)) as { code?: number; tenant_access_token?: string } | null;
    const tenantToken = tokenData?.tenant_access_token?.trim();
    if (!tenantToken || (typeof tokenData?.code === 'number' && tokenData.code !== 0)) return null;

    const imgRes = await fetcher(coverUrl, {
      method: 'GET',
      signal: AbortSignal.timeout(10_000),
      redirect: 'follow',
    });
    if (!imgRes.ok) return null;
    const contentType = (imgRes.headers.get('content-type') ?? 'image/jpeg').split(';')[0]!.trim();
    if (!contentType.startsWith('image/')) return null;
    const buf = Buffer.from(await imgRes.arrayBuffer());
    if (!buf.length || buf.length > FEISHU_IMAGE_MAX_BYTES) return null;

    const ext = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
    const form = new FormData();
    form.append('image_type', 'message');
    form.append('image', new Blob([buf], { type: contentType }), `cover.${ext}`);

    const upRes = await fetcher('https://open.feishu.cn/open-apis/im/v1/images', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tenantToken}` },
      body: form,
      signal: AbortSignal.timeout(12_000),
      redirect: 'error',
    });
    if (!upRes.ok) return null;
    const upData = (await upRes.json().catch(() => null)) as { code?: number; data?: { image_key?: string } } | null;
    const imgKey = upData?.data?.image_key?.trim();
    if (!imgKey || (typeof upData?.code === 'number' && upData.code !== 0)) return null;

    db.prepare('INSERT OR REPLACE INTO feishu_image_cache (url, img_key, created_at) VALUES (?, ?, ?)')
      .run(coverUrl, imgKey, new Date().toISOString());
    return imgKey;
  } catch {
    return null;
  }
}

async function postJson(fetcher: typeof fetch, url: string, payload: unknown, headers: Record<string, string> = {}) {
  const body = JSON.stringify(payload);
  const send = () => fetcher(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body,
    signal: AbortSignal.timeout(8000), redirect: 'error',
  });
  try {
    let response = await send();
    if (response.status === 429 && headers['Idempotency-Key']) {
      const seconds = Number(response.headers.get('retry-after') ?? 1);
      if (Number.isFinite(seconds) && seconds >= 0 && seconds <= 30) {
        await response.body?.cancel();
        await delay(seconds * 1000);
        response = await send();
      }
    }
    // Both Chinese group bots and OneBot can report a rejected message with HTTP 200.
    const ack = await response.json().catch(() => null) as {
      errcode?: number; code?: number; StatusCode?: number; retcode?: number; status?: string;
    } | null;
    const code = ack?.errcode ?? ack?.code ?? ack?.StatusCode ?? ack?.retcode ?? 0;
    return { ok: response.ok && Number(code) === 0 && ack?.status !== 'failed', status: response.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

// A retry of a partially delivered digest should only post to the remaining destinations.
// Hold a short lease during the HTTP call so overlapping cron invocations cannot both send it.
async function runWithBotLease<T extends { ok: boolean; status: number } | { skipped: true; reason: 'no_qq_groups' }>(
  db: Database,
  channel: string,
  destinationKey: string,
  payload: unknown,
  sender: () => Promise<T>,
): Promise<T | Skipped<'already_sent' | 'in_progress'>> {
  const key = createHash('sha256').update(JSON.stringify([channel, destinationKey, payload])).digest('hex');
  const now = Date.now();
  const lease = now + 60_000;
  db.exec(`CREATE TABLE IF NOT EXISTS digest_bot_deliveries (
    delivery_key TEXT PRIMARY KEY, sent INTEGER NOT NULL, expires_at INTEGER NOT NULL
  )`);
  const claim = db.transaction((): 'claimed' | 'already_sent' | 'in_progress' => {
    db.prepare('DELETE FROM digest_bot_deliveries WHERE expires_at <= ?').run(now);
    const existing = db.prepare<[string], { sent: number }>('SELECT sent FROM digest_bot_deliveries WHERE delivery_key = ?').get(key);
    if (existing) return existing.sent ? 'already_sent' : 'in_progress';
    db.prepare('INSERT INTO digest_bot_deliveries (delivery_key, sent, expires_at) VALUES (?, 0, ?)').run(key, lease);
    return 'claimed';
  }).immediate();
  if (claim !== 'claimed') return { skipped: true, reason: claim } as const;

  let result: T;
  try {
    result = await sender();
  } catch {
    db.prepare('DELETE FROM digest_bot_deliveries WHERE delivery_key = ? AND expires_at = ?').run(key, lease);
    return { ok: false, status: 0 } as T;
  }

  if ('ok' in result && result.ok) {
    db.prepare('UPDATE digest_bot_deliveries SET sent = 1, expires_at = ? WHERE delivery_key = ? AND expires_at = ?')
      .run(now + 86_400_000, key, lease);
  } else {
    db.prepare('DELETE FROM digest_bot_deliveries WHERE delivery_key = ? AND expires_at = ?').run(key, lease);
  }
  return result;
}

async function sendBot(db: Database, fetcher: typeof fetch, channel: string, url: string, payload: unknown) {
  return runWithBotLease(db, channel, url, payload, () => postJson(fetcher, url, payload));
}

export async function renderDigestEmailHtml(
  digest: Digest,
  config: SiteConfig,
  unsubscribeHref: string,
  fullBodies: Map<string, RichEmailBody> = new Map(),
  recommendations: readonly DigestRecommendation[] = [],
): Promise<string> {
  const zh = isZhLanguage(config.site.language);
  const singlePost = digest.items.length === 1;
  const groups = sections(digest);
  const dateLabel = new Date().toISOString().slice(0, 10);
  const singleFullBody = singlePost && digest.items[0] ? fullBodies.get(digest.items[0].url) : undefined;
  const rendersSingleFullBody = Boolean(
    singleFullBody && singleFullBody.chars > 0 && singleFullBody.chars <= EMAIL_FULL_BODY_MAX_CHARS,
  );
  const bodyAlreadyHasRecs = Boolean(
    rendersSingleFullBody && singleFullBody && INLINE_RECS_HEADING_RE.test(singleFullBody.html),
  );

  const sectionBlocks = await Promise.all(groups.map(async (g) => {
    const cards = await Promise.all(g.items.map(async (item) => {
      const fullBody = singlePost ? fullBodies.get(item.url) : undefined;
      const includeFullBody = Boolean(fullBody && fullBody.chars > 0 && fullBody.chars <= EMAIL_FULL_BODY_MAX_CHARS);
      const metaBits: string[] = [];
      if (item.readingMinutes) {
        metaBits.push(zh ? `约 ${item.readingMinutes} 分钟阅读` : `${item.readingMinutes} min read`);
      }
      if (item.tags?.length) {
        metaBits.push(item.tags.slice(0, 3).map((t) => `#${t}`).join('  '));
      }
      const ctaLabel = includeFullBody
        ? (zh ? '在浏览器中查看原文与互动 →' : 'View on the web →')
        : (zh
            ? (item.readingMinutes ? `阅读全文（约 ${item.readingMinutes} 分钟）→` : '阅读全文 →')
            : (item.readingMinutes ? `Read full article (${item.readingMinutes} min) →` : 'Read full article →'));

      return html`<article style="margin:0 0 24px;padding:0 0 24px;border-bottom:1px solid #e5e7eb;">
        ${item.coverUrl ? html`<a href="${item.url}" style="display:block;margin:0 0 16px;text-decoration:none;">
          <img src="${item.coverUrl}" alt="${item.title}" style="width:100%;max-height:340px;object-fit:cover;border-radius:10px;display:block;border:1px solid #e5e7eb;">
        </a>` : ''}
        <h3 style="margin:0 0 8px;font-size:20px;line-height:1.38;font-weight:700;">
          <a href="${item.url}" style="color:#111827;text-decoration:none;">${item.title}</a>
        </h3>
        ${metaBits.length ? html`<p style="margin:0 0 14px;font-size:13px;color:#6b7280;">${metaBits.join('  ·  ')}</p>` : ''}
        ${item.changelog ? html`<div style="margin:0 0 12px;padding:10px 14px;background:#ecfdf5;border-left:3px solid #10b981;border-radius:6px;font-size:14px;line-height:1.6;color:#065f46;">
          <strong>${zh ? '更新说明：' : 'Changelog: '}</strong>${item.changelog}
        </div>` : ''}
        ${item.summary ? html`<div style="margin:0 0 16px;padding:12px 16px;background:#eff6ff;border-left:4px solid #2563eb;border-radius:6px;font-size:14px;line-height:1.7;color:#1e3a8a;">
          <strong style="display:block;margin:0 0 4px;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#2563eb;">TL;DR</strong>
          ${item.summary}
        </div>` : ''}
        ${includeFullBody && fullBody
          ? html`<div style="margin:16px 0 20px;">${raw(fullBody.html)}</div>`
          : html`${item.excerpt ? html`<div style="margin:0 0 14px;font-size:15px;line-height:1.75;color:#374151;">
              ${item.excerpt.split(/\n{2,}/).map((p) => html`<p style="margin:0 0 10px;">${p}</p>`)}
            </div>` : ''}
            ${item.highlights?.length ? html`<div style="margin:0 0 16px;padding:12px 16px;background:#f8fafc;border-radius:8px;border:1px solid #e5e7eb;">
              <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#111827;">${zh ? '📌 本文核心章节' : '📌 Key sections'}</p>
              <ul style="margin:0;padding-left:18px;color:#374151;font-size:14px;line-height:1.65;">
                ${item.highlights.map((h) => html`<li style="margin:0 0 4px;">${h}</li>`)}
              </ul>
            </div>` : ''}`}
        <p style="margin:16px 0 0;">
          <a href="${item.url}" style="display:inline-block;padding:10px 18px;background:#2563eb;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;">${ctaLabel}</a>
        </p>
      </article>`;
    }));

    return html`<section style="margin:0 0 8px;">
      <p style="margin:0 0 16px;font-size:13px;font-weight:700;letter-spacing:0.03em;color:#2563eb;text-transform:uppercase;">${g.title}</p>
      ${cards}
    </section>`;
  }));

  const siteUrl = config.site.url.replace(/\/+$/, '');
  const wikiUrl = (config.docs as { url?: string } | undefined)?.url?.replace(/\/+$/, '');
  const communityPageUrl = resolveCommunityPageUrl(siteUrl, wikiUrl);
  const subscribeGuideUrl = `${siteUrl}/feed/index.html`;
  const channels = config.docs?.channels;
  const wechatMpQr = resolvePublicMediaUrl(channels?.wechat_mp_qr, siteUrl);
  const bodyAlreadyHasWechatQr = Boolean(
    rendersSingleFullBody && singleFullBody && wechatMpQr && singleFullBody.html.includes(wechatMpQr),
  );
  const rawFeishuUrl = resolvePublicMediaUrl(channels?.feishu_url, siteUrl);
  const safeFeishuUrl = rawFeishuUrl && !isHighRiskEmailUrl(rawFeishuUrl) ? rawFeishuUrl : undefined;
  const rawQqUrl = resolvePublicMediaUrl(channels?.qq_url, siteUrl);
  const safeQqUrl = rawQqUrl && !isHighRiskEmailUrl(rawQqUrl) ? rawQqUrl : undefined;
  const rawDiscordUrl = resolvePublicMediaUrl(channels?.discord_url ?? config.site.community_url, siteUrl);
  const safeDiscordUrl = rawDiscordUrl && !isHighRiskEmailUrl(rawDiscordUrl) ? rawDiscordUrl : undefined;
  const qqGroupNumber = /\d{6,12}/.exec(channels?.qq_title ?? '')?.[0] ?? '972220164';

  const showAutoRecs = !bodyAlreadyHasRecs && recommendations.length > 0;
  const recsBlock = showAutoRecs
    ? html`<section style="margin:4px 0 22px;padding:16px 18px;background:#f8fafc;border-radius:10px;border:1px solid #e5e7eb;">
        <p style="margin:0 0 12px;font-size:14px;font-weight:700;color:#111827;">${zh ? '📚 往期推荐' : '📚 Recent Posts'}</p>
        ${recommendations.map((rec, idx) => html`<div style="margin:0;padding:${idx === 0 ? '0 0 10px' : '10px 0 0'};${idx > 0 ? 'border-top:1px solid #e5e7eb;' : ''}">
          <a href="${rec.url}" style="font-size:14px;font-weight:600;color:#1d4ed8;text-decoration:none;line-height:1.45;">${rec.title}</a>
          ${rec.publishedDate || rec.readingMinutes ? html`<span style="margin-left:6px;font-size:12px;color:#6b7280;">${[
            rec.publishedDate,
            rec.readingMinutes ? (zh ? `约 ${rec.readingMinutes} 分钟` : `${rec.readingMinutes} min`) : '',
          ].filter(Boolean).join(' · ')}</span>` : ''}
          ${rec.summary ? html`<p style="margin:4px 0 0;font-size:13px;line-height:1.55;color:#4b5563;">${rec.summary}</p>` : ''}
        </div>`)}
      </section>`
    : '';

  const communityLinks: Array<{ label: string; href?: string }> = zh
    ? [
        ...(rawFeishuUrl ? [{ label: '🐦 飞书开发者社区', href: safeFeishuUrl ?? communityPageUrl }] : []),
        ...(rawQqUrl || channels?.qq_title
          ? [{ label: `🐧 QQ 交流群 (${qqGroupNumber})`, ...(safeQqUrl && { href: safeQqUrl }) }]
          : []),
        ...(safeDiscordUrl ? [{ label: '👾 Discord 社区', href: safeDiscordUrl }] : []),
        ...(wikiUrl ? [{ label: '📘 开发者知识库', href: `${wikiUrl}/` }] : []),
        { label: '🟠 RSS / 订阅指南', href: subscribeGuideUrl },
      ]
    : [
        ...(safeDiscordUrl ? [{ label: '👾 Discord Community', href: safeDiscordUrl }] : []),
        ...(wikiUrl ? [{ label: '📘 Developer Docs', href: `${wikiUrl}/` }] : []),
        ...(wikiUrl || rawFeishuUrl || rawQqUrl ? [{ label: '🔔 Official Communities', href: communityPageUrl }] : []),
        { label: '🟠 RSS / Subscribe', href: subscribeGuideUrl },
      ];

  const showWechatMpCard = Boolean(wechatMpQr && !bodyAlreadyHasWechatQr);
  const showCommunityCard = showWechatMpCard || communityLinks.length > 0;
  const communityBlock = showCommunityCard
    ? html`<section style="margin:4px 0 22px;padding:16px 18px;background:#f8fafc;border-radius:10px;border:1px solid #e5e7eb;">
        ${showWechatMpCard && wechatMpQr ? html`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 ${communityLinks.length ? '12px' : '0'};">
          <tr>
            <td width="96" valign="top" style="padding:0 14px 0 0;">
              <img src="${wechatMpQr}" alt="${channels?.wechat_mp_title ?? (zh ? 'Lumio 微信公众号' : 'Lumio WeChat Official Account')}" width="88" height="88" style="display:block;width:88px;height:88px;border-radius:8px;border:1px solid #e5e7eb;background:#ffffff;">
            </td>
            <td valign="middle">
              <p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#111827;">💬 ${channels?.wechat_mp_title ?? (zh ? 'Lumio 微信公众号' : 'Lumio WeChat Official Account')}</p>
              <p style="margin:0;font-size:13px;line-height:1.6;color:#4b5563;">${channels?.wechat_mp_desc ?? (zh ? '微信扫码或搜一搜关注，获取新博客同步推送与专题合集。' : 'Scan on WeChat for new blog posts and curated developer series.')}</p>
            </td>
          </tr>
        </table>` : ''}
        ${communityLinks.length ? html`<div style="${showWechatMpCard ? 'padding-top:10px;border-top:1px solid #e5e7eb;' : ''}">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#4b5563;">${zh ? '🔔 加入社区 & 更多订阅方式' : '🔔 Join Community & More Ways to Follow'}</p>
          <p style="margin:0;font-size:13px;line-height:1.9;color:#374151;">
            ${communityLinks.map((c, idx) => html`${idx > 0 ? raw(' &nbsp;·&nbsp; ') : ''}${c.href
              ? html`<a href="${c.href}" style="color:#2563eb;text-decoration:none;font-weight:500;">${c.label}</a>`
              : html`<span style="color:#374151;font-weight:500;">${c.label}</span>`}`)}
          </p>
        </div>` : ''}
      </section>`
    : '';

  return String(await html`<!doctype html>
<html lang="${config.site.language ?? 'zh-CN'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;color:#111827;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:14px;border:1px solid #e5e7eb;overflow:hidden;">
    <header style="padding:20px 28px;background:#0f172a;color:#ffffff;">
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.06em;color:#93c5fd;text-transform:uppercase;">${config.site.title} · ${dateLabel}</p>
      <h1 style="margin:0;font-size:20px;line-height:1.35;font-weight:700;color:#ffffff;">${digest.title}</h1>
    </header>
    <main style="padding:24px 28px 8px;">
      ${sectionBlocks}
      ${recsBlock}
      ${communityBlock}
    </main>
    <footer style="padding:16px 28px 24px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;line-height:1.7;color:#6b7280;">
      <p style="margin:0 0 6px;">
        <a href="${siteUrl}/" style="color:#4b5563;text-decoration:underline;">${config.site.title}</a>
        ${wikiUrl ? html` · <a href="${wikiUrl}/" style="color:#4b5563;text-decoration:underline;">Wiki</a>` : ''}
      </p>
      <p style="margin:0;">
        <a href="${unsubscribeHref}" style="color:#6b7280;text-decoration:underline;">取消订阅 · Unsubscribe</a>
      </p>
    </footer>
  </div>
</body>
</html>`);
}

function resolveDigestReplyTo(
  provider: 'smtp' | 'resend',
  fallbackFrom: string,
  env: NodeJS.ProcessEnv = process.env,
): { header: string; address: string } | null {
  const overrideRaw = provider === 'smtp'
    ? (env.SMTP_REPLY_TO?.trim() || env.DIGEST_REPLY_TO?.trim())
    : (env.RESEND_REPLY_TO?.trim() || env.DIGEST_REPLY_TO?.trim());
  const parsed = (overrideRaw ? parseMailbox(overrideRaw) : null) ?? parseMailbox(fallbackFrom);
  if (!parsed) return null;
  return {
    address: parsed.address,
    header: formatFromHeader(parsed.address, parsed.displayName),
  };
}

async function sendEmails(
  deps: DigestDeps,
  digest: Digest,
  recipients: string[],
  fetcher: typeof fetch,
  fullBodies: Map<string, RichEmailBody>,
  recommendations: readonly DigestRecommendation[] = [],
): Promise<EmailDelivery> {
  const smtpCfg = resolveSmtpConfigFromEnv();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom = process.env.RESEND_FROM?.trim();
  const provider: 'smtp' | 'resend' | null = smtpCfg ? 'smtp' : resendApiKey && resendFrom ? 'resend' : null;

  if (!provider) return { skipped: true, reason: 'resend_not_configured' } as const;
  if (!digest.items.length) return { skipped: true, reason: 'no_items' } as const;
  if (!recipients.length) return { skipped: true, reason: 'no_subscribers' } as const;

  const salt = subscriberSalt(deps.db, deps.salt);
  const repo = new SubscribersRepo(deps.db);
  const plainBodyBase = formatForwardCopy(digest);
  const subject = digest.items.length === 1
    ? `${deps.config.site.title}｜${digest.items[0]!.title}`.slice(0, 180)
    : digest.title;
  const smtpSend = deps.smtpSender ?? sendSmtpMail;
  const replyTo = resolveDigestReplyTo(provider, provider === 'smtp' ? smtpCfg!.fromAddress : resendFrom!);

  let sent = 0;
  let failed = 0;
  const errors: EmailDeliveryError[] = [];
  for (const email of recipients) {
    if (repo.getByEmail(email)?.unsubscribed_at !== null) continue;
    if (!isSubscriberEmail(email)) {
      failed++;
      if (errors.length < 5) errors.push({ status: 400, reason: 'invalid_subscriber_email' });
      continue;
    }
    const link = new URL('/api/unsubscribe', deps.config.site.url);
    link.searchParams.set('email', email);
    link.searchParams.set('token', signUnsubscribeToken(email, salt));
    const htmlBody = await renderDigestEmailHtml(digest, deps.config, link.href, fullBodies, recommendations);
    const textBody = `${plainBodyBase}\n\n取消订阅 · Unsubscribe: ${link.href}`;
    const baseHeaders: Record<string, string> = {
      'List-Unsubscribe': '<' + link.href + '>',
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      'Auto-Submitted': 'auto-generated',
    };

    if (provider === 'smtp' && smtpCfg) {
      const headers: Record<string, string> = {
        ...baseHeaders,
        ...(replyTo ? { 'Reply-To': replyTo.header } : {}),
      };
      const idempotencyKey = createHash('sha256')
        .update(JSON.stringify([smtpCfg.fromAddress, email, subject, htmlBody]))
        .digest('hex');
      const result = await smtpSend(smtpCfg, {
        to: email,
        subject,
        text: textBody,
        html: htmlBody,
        headers,
        idempotencyKey,
      });
      if (result.ok) {
        sent++;
      } else {
        failed++;
        if (errors.length < 5) {
          errors.push({ status: result.status, ...(result.error && { reason: result.error }) });
        }
      }
    } else {
      const message = {
        from: resendFrom!,
        to: [email],
        subject,
        text: textBody,
        html: htmlBody,
        ...(replyTo ? { reply_to: replyTo.address } : {}),
        headers: baseHeaders,
      };
      const result = await postJson(fetcher, 'https://api.resend.com/emails', message, {
        Authorization: 'Bearer ' + resendApiKey!,
        'Idempotency-Key': createHash('sha256').update(JSON.stringify(message)).digest('hex'),
      });
      if (result.ok) {
        sent++;
      } else {
        failed++;
        if (errors.length < 5) {
          errors.push({ status: result.status });
        }
      }
    }
  }
  return { sent, failed, provider, ...(errors.length ? { errors } : {}) };
}

export function dispatchDigest(deps: DigestDeps, opts: DispatchOptions & { dryRun: true }): Promise<DigestPreview>;
export function dispatchDigest(deps: DigestDeps, opts?: DispatchOptions & { dryRun?: false }): Promise<DigestDelivery>;
export function dispatchDigest(deps: DigestDeps, opts: DispatchOptions): Promise<DigestPreview | DigestDelivery>;
export async function dispatchDigest(deps: DigestDeps, opts: DispatchOptions = {}): Promise<DigestPreview | DigestDelivery> {
  const { items, fullBodies } = await collectDigestData(deps.db, deps.config, {
    ...opts, vaultDir: opts.vaultDir ?? deps.vaultDir ?? deps.config.paths.vault,
  });
  const digest: Digest = {
    title: deps.config.site.title + ' · Daily Digest · ' + new Date().toISOString().slice(0, 10),
    items,
  };
  const payloads = {
    wecom: formatWecomPayload(digest),
    feishu: formatFeishuPayload(digest, { language: deps.config.site.language }),
    qq: formatQqPayload(digest),
    discord: formatDiscordPayload(digest),
  };
  // The admin list has a display limit. A digest must reach every active address, including legacy mixed-case rows.
  const recipients = deps.db.prepare<[], { email: string }>(`
    SELECT DISTINCT email COLLATE NOCASE AS email FROM subscribers WHERE unsubscribed_at IS NULL ORDER BY email
  `).all().map((s) => s.email);
  const preview: DigestPreview = { items, payloads, subscriberCount: recipients.length };
  if (opts.dryRun) return preview;

  const fetcher = deps.fetchImpl ?? fetch;
  const deliver = async (channel: keyof typeof payloads, url?: string, overridePayload?: unknown): Promise<BotDelivery> => {
    if (!url) return { skipped: true, reason: 'webhook_not_configured' } as const;
    if (!items.length) return { skipped: true, reason: 'no_items' } as const;
    return sendBot(deps.db, fetcher, channel, url, overridePayload ?? payloads[channel]);
  };

  const deliverFeishu = async (): Promise<BotDelivery> => {
    const url = opts.feishuWebhook ?? deps.feishuWebhook ?? (process.env.LUMIO_FEISHU_WEBHOOK || process.env.FEISHU_WEBHOOK_URL);
    if (!url) return { skipped: true, reason: 'webhook_not_configured' } as const;
    if (!items.length) return { skipped: true, reason: 'no_items' } as const;
    const leadCover = items[0]?.coverUrl;
    if (leadCover && process.env.FEISHU_APP_ID?.trim() && process.env.FEISHU_APP_SECRET?.trim()) {
      const imgKey = await resolveFeishuImageKey(deps.db, leadCover, fetcher);
      if (imgKey) {
        payloads.feishu = formatFeishuPayload(digest, {
          language: deps.config.site.language,
          imgKeys: { [leadCover]: imgKey },
        });
      }
    }
    return sendBot(deps.db, fetcher, 'feishu', url, payloads.feishu);
  };

  const deliverQq = async (): Promise<BotDelivery> => {
    const explicitWebhook = opts.qqWebhook ?? deps.qqWebhook;
    if (explicitWebhook) return deliver('qq', explicitWebhook);

    const official = resolveQqOfficialConfig();
    if (official) {
      if (!items.length) return { skipped: true, reason: 'no_items' } as const;
      const groups = listEnabledQqBotGroupIds(deps.db, official.envGroupOpenIds);
      if (!groups.length) return { skipped: true, reason: 'no_qq_groups' } as const;
      return runWithBotLease(
        deps.db,
        'qq-official',
        `${official.appId}:${groups.join(',')}`,
        { message: payloads.qq.message, coverUrl: payloads.qq.coverUrl ?? null },
        () => sendQqOfficialMessage(deps.db, official, payloads.qq.message, fetcher, {
          ...(payloads.qq.coverUrl ? { coverUrl: payloads.qq.coverUrl } : {}),
        }),
      );
    }

    const onebot = resolveQqOneBotConfig();
    if (onebot) {
      if (!items.length) return { skipped: true, reason: 'no_items' } as const;
      return runWithBotLease(
        deps.db,
        'qq-onebot',
        `${onebot.baseUrl}:${onebot.groupIds.join(',')}`,
        payloads.qq.message,
        () => sendQqOneBotMessage(onebot, payloads.qq.message, fetcher),
      );
    }

    return deliver('qq', process.env.LUMIO_QQ_WEBHOOK || process.env.QQ_WEBHOOK_URL);
  };

  const recommendations = items.length
    ? collectRecentRecommendations(deps.db, deps.config, new Set(items.map((i) => i.url)), opts, 3)
    : [];

  const [email, wecom, feishu, qq, discord] = await Promise.all([
    sendEmails(deps, digest, recipients, fetcher, fullBodies, recommendations),
    deliver('wecom', opts.wecomWebhook ?? deps.wecomWebhook ?? (process.env.LUMIO_WECOM_WEBHOOK || process.env.WECOM_WEBHOOK_URL)),
    deliverFeishu(),
    deliverQq(),
    deliver('discord', opts.discordWebhook ?? deps.discordWebhook ?? (process.env.LUMIO_DISCORD_WEBHOOK || process.env.DISCORD_WEBHOOK_URL)),
  ]);
  const bots = { wecom, feishu, qq, discord };
  const ok = ('skipped' in email || email.failed === 0) && Object.values(bots).every((bot) => 'skipped' in bot || bot.ok);
  return { ...preview, email, bots, ok };
}
