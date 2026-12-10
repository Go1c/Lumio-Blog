import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import type { Database } from 'better-sqlite3';
import { parse as parseYaml } from 'yaml';
import { html } from 'hono/html';
import {
  docsFolderOf, encodedSlug, forLocale, isDocSourcePath, localePath, publicSlug,
  type NoteRow, type SiteConfig,
} from '@opennote/core';
import { SubscribersRepo } from '@opennote/db';
import { resolveSmtpConfigFromEnv, sendSmtpMail, type SmtpSendFn } from './smtp-client.js';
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
}

export interface Digest {
  title: string;
  items: readonly DigestItem[];
}

export interface DigestOptions {
  since?: string;
  vaultDir?: string;
  includeAllWikiUpdates?: boolean;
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

type DigestRow = Pick<NoteRow, 'slug' | 'url_slug' | 'lang' | 'title' | 'source_path' | 'published_at' | 'created_at' | 'updated_at'>;

async function readDigestFrontmatter(vault: string, source: string): Promise<{ notify?: boolean; changelog?: string }> {
  const path = resolve(vault, source);
  const rel = relative(vault, path);
  if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) return { notify: false };
  try {
    const raw = await readFile(path, 'utf8');
    const yaml = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(raw)?.[1];
    if (!yaml) return {};
    const fm = parseYaml(yaml) as { notify?: unknown; changelog?: unknown } | null;
    const changelog = typeof fm?.changelog === 'string' ? fm.changelog.trim().replace(/\s+/g, ' ') : '';
    return { ...(typeof fm?.notify === 'boolean' && { notify: fm.notify }), ...(changelog && { changelog }) };
  } catch (error) {
    // A missing vault file has no metadata. Never send a file whose notification preference could not be parsed.
    return (error as NodeJS.ErrnoException).code === 'ENOENT' ? {} : { notify: false };
  }
}

export async function collectDigestItems(db: Database, config: SiteConfig, opts: DigestOptions = {}): Promise<DigestItem[]> {
  const until = Date.now();
  const since = new Date(opts.since ?? until - 86_400_000);
  const rows = db.prepare<{ since: string }, DigestRow>(`
    SELECT slug, url_slug, lang, title, source_path, published_at, created_at, updated_at FROM notes
    WHERE visibility = 'public' AND (julianday(COALESCE(published_at, created_at)) > julianday(@since)
                                   OR julianday(updated_at) > julianday(@since))
  `).all({ since: since.toISOString() });
  const locales = new Map(Object.entries(config.i18n?.locales ?? {})
    .filter(([, locale]) => !locale.external_origin)
    .map(([key, locale]) => [locale.content_lang, forLocale(config, key)]));
  const vault = opts.vaultDir ?? config.paths.vault;
  const items: DigestItem[] = [];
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
    const base = section === 'docs' && wikiUrl ? wikiUrl : local.site.url;
    const url = base.replace(/\/+$/, '') + localePath(local, '/' + section + '/' + encodedSlug(row) + '.html');
    items.push({ section, slug: publicSlug(row), title: row.title, url, timestamp: new Date(time).toISOString(),
      ...(fm.changelog && { changelog: fm.changelog }) });
  }
  return items.sort((a, b) => b.timestamp.localeCompare(a.timestamp) || a.url.localeCompare(b.url));
}

const sectionNames = { posts: '📝 技术博客 · Blog posts', docs: '📘 知识库 · Wiki updates' } as const;

function sections(digest: Digest) {
  return (['posts', 'docs'] as const)
    .map((section) => ({ title: sectionNames[section], items: digest.items.filter((item) => item.section === section) }))
    .filter((group) => group.items.length);
}

function markdownText(text: string): string {
  return text.replace(/\s+/g, ' ').replace(/[\\`*_\[\]<>]/g, '\\$&');
}

// Keep complete links and report overflow. Byte budgets also bound UTF-8 CJK and emoji on WeCom.
function markdownList(items: readonly DigestItem[], byteBudget: number): string {
  const lines: string[] = [];
  let bytes = 0;
  for (const item of items) {
    const url = item.url.replace(/\(/g, '%28').replace(/\)/g, '%29');
    const link = '- [' + markdownText(item.title) + '](' + url + ')';
    const full = link + (item.changelog ? ' — ' + markdownText(item.changelog) : '');
    const line = bytes + Buffer.byteLength(full) + 1 <= byteBudget - 32 ? full : link;
    bytes += Buffer.byteLength(line) + 1;
    if (bytes > byteBudget - 32) break;
    lines.push(line);
  }
  if (lines.length < items.length) lines.push('… (+' + (items.length - lines.length) + ')');
  return lines.join('\n');
}

export function formatWecomPayload(digest: Digest) {
  const groups = sections(digest);
  const title = '**' + markdownText(digest.title.slice(0, 200)) + '**';
  const budget = Math.floor((4000 - Buffer.byteLength(title)) / Math.max(groups.length, 1));
  const content = [title, ...groups.map((g) => '**' + g.title + '**\n' + markdownList(g.items, budget))].join('\n\n');
  return { msgtype: 'markdown' as const, markdown: { content } };
}

export function formatFeishuPayload(digest: Digest) {
  return { msg_type: 'interactive' as const, card: {
    header: { template: 'blue', title: { tag: 'plain_text' as const, content: digest.title.slice(0, 200) } },
    elements: sections(digest).map((g) => ({
      tag: 'div' as const, text: { tag: 'lark_md' as const, content: '**' + g.title + '**\n' + markdownList(g.items, 7000) },
    })),
  } };
}

export function formatQqPayload(digest: Digest) {
  const blocks = sections(digest).map((g) => [g.title, ...g.items.map((item) =>
    item.title + (item.changelog ? ' — ' + item.changelog : '') + '\n' + item.url)].join('\n'));
  return { message: [digest.title, ...blocks].join('\n\n'), title: digest.title, items: digest.items };
}

export function formatDiscordPayload(digest: Digest) {
  return {
    content: digest.title.slice(0, 2000),
    embeds: sections(digest).map((g) => ({ title: g.title, description: markdownList(g.items, 2900) })),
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
type EmailDelivery =
  | { sent: number; failed: number; provider?: 'smtp' | 'resend' }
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
  feishu: { configured: boolean };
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
    feishu: { configured: Boolean(env.LUMIO_FEISHU_WEBHOOK?.trim() || env.FEISHU_WEBHOOK_URL?.trim()) },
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

async function sendEmails(deps: DigestDeps, digest: Digest, recipients: string[], fetcher: typeof fetch): Promise<EmailDelivery> {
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
  const content = await html`<h1>${digest.title}</h1>${sections(digest).map((g) =>
    html`<h2>${g.title}</h2><ul>${g.items.map((item) =>
      html`<li><a href="${item.url}">${item.title}</a>${item.changelog && ' — ' + item.changelog}</li>`)}
    </ul>`)}`;
  const smtpSend = deps.smtpSender ?? sendSmtpMail;

  let sent = 0;
  let failed = 0;
  for (const email of recipients) {
    if (repo.getByEmail(email)?.unsubscribed_at !== null) continue;
    if (!isSubscriberEmail(email)) { failed++; continue; }
    const link = new URL('/api/unsubscribe', deps.config.site.url);
    link.searchParams.set('email', email);
    link.searchParams.set('token', signUnsubscribeToken(email, salt));
    const htmlBody = String(await html`<!doctype html><html><body>${content}
        <p><a href="${link.href}">取消订阅 · Unsubscribe</a></p></body></html>`);
    const headers = {
      'List-Unsubscribe': '<' + link.href + '>',
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    };

    if (provider === 'smtp' && smtpCfg) {
      const textBody = `${plainBodyBase}\n\n取消订阅 · Unsubscribe: ${link.href}`;
      const idempotencyKey = createHash('sha256')
        .update(JSON.stringify([smtpCfg.fromAddress, email, digest.title, htmlBody]))
        .digest('hex');
      const result = await smtpSend(smtpCfg, {
        to: email,
        subject: digest.title,
        text: textBody,
        html: htmlBody,
        headers,
        idempotencyKey,
      });
      if (result.ok) sent++;
      else failed++;
    } else {
      const message = {
        from: resendFrom!,
        to: [email],
        subject: digest.title,
        html: htmlBody,
        headers,
      };
      const result = await postJson(fetcher, 'https://api.resend.com/emails', message, {
        Authorization: 'Bearer ' + resendApiKey!,
        'Idempotency-Key': createHash('sha256').update(JSON.stringify(message)).digest('hex'),
      });
      if (result.ok) sent++;
      else failed++;
    }
  }
  return { sent, failed, provider };
}

export function dispatchDigest(deps: DigestDeps, opts: DispatchOptions & { dryRun: true }): Promise<DigestPreview>;
export function dispatchDigest(deps: DigestDeps, opts?: DispatchOptions & { dryRun?: false }): Promise<DigestDelivery>;
export function dispatchDigest(deps: DigestDeps, opts: DispatchOptions): Promise<DigestPreview | DigestDelivery>;
export async function dispatchDigest(deps: DigestDeps, opts: DispatchOptions = {}): Promise<DigestPreview | DigestDelivery> {
  const items = await collectDigestItems(deps.db, deps.config, {
    ...opts, vaultDir: opts.vaultDir ?? deps.vaultDir ?? deps.config.paths.vault,
  });
  const digest = { title: deps.config.site.title + ' · Daily Digest · ' + new Date().toISOString().slice(0, 10), items };
  const payloads = {
    wecom: formatWecomPayload(digest), feishu: formatFeishuPayload(digest),
    qq: formatQqPayload(digest), discord: formatDiscordPayload(digest),
  };
  // The admin list has a display limit. A digest must reach every active address, including legacy mixed-case rows.
  const recipients = deps.db.prepare<[], { email: string }>(`
    SELECT DISTINCT email COLLATE NOCASE AS email FROM subscribers WHERE unsubscribed_at IS NULL ORDER BY email
  `).all().map((s) => s.email);
  const preview = { items, payloads, subscriberCount: recipients.length };
  if (opts.dryRun) return preview;

  const fetcher = deps.fetchImpl ?? fetch;
  const deliver = async (channel: keyof typeof payloads, url?: string): Promise<BotDelivery> => {
    if (!url) return { skipped: true, reason: 'webhook_not_configured' } as const;
    if (!items.length) return { skipped: true, reason: 'no_items' } as const;
    return sendBot(deps.db, fetcher, channel, url, payloads[channel]);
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
        payloads.qq.message,
        () => sendQqOfficialMessage(deps.db, official, payloads.qq.message, fetcher),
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

  const [email, wecom, feishu, qq, discord] = await Promise.all([
    sendEmails(deps, digest, recipients, fetcher),
    deliver('wecom', opts.wecomWebhook ?? deps.wecomWebhook ?? (process.env.LUMIO_WECOM_WEBHOOK || process.env.WECOM_WEBHOOK_URL)),
    deliver('feishu', opts.feishuWebhook ?? deps.feishuWebhook ?? (process.env.LUMIO_FEISHU_WEBHOOK || process.env.FEISHU_WEBHOOK_URL)),
    deliverQq(),
    deliver('discord', opts.discordWebhook ?? deps.discordWebhook ?? (process.env.LUMIO_DISCORD_WEBHOOK || process.env.DISCORD_WEBHOOK_URL)),
  ]);
  const bots = { wecom, feishu, qq, discord };
  const ok = ('skipped' in email || email.failed === 0) && Object.values(bots).every((bot) => 'skipped' in bot || bot.ok);
  return { ...preview, email, bots, ok };
}
