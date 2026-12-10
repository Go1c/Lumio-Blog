import { posix } from 'node:path';
import { encodedSlug, publicSlug, type NoteRow, type SiteConfig } from '@opennote/core';
import { escHtml as esc } from '@opennote/ui/ssg';
import { contentLinks, msg, prefix } from '../locale-render.js';
import { wikiOrigin } from '../docs-settings.js';
import { relativeDocPath } from './doc-tree.js';
import { tagsForSlug } from './shared.js';

const KNOWN_BLOG_HOSTS = new Set(['blog.lumiogames.cn', 'blog.lumio.games']);

function safeDecode(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * 改写文档 HTML 正文中的站内文档互链,避免落到旧 `/posts/` 或 404 的相对 `.md` 路径:
 * 1. 相对 `.md` 链接(如 `[指南](02-publishing-guide.md)`、`./03-sdk-reference.md#save`)→ `/docs/<slug>.html#...`
 * 2. 指向文档的 `/posts/<doc-slug>.html`([[wikilink]])或阶段一双域链接 `https://blog.(lumiogames.cn|lumio.games)/posts/<doc-slug>.html` → `/docs/<doc-slug>.html`
 * 只处理 `<a ... href="...">` 属性,不碰正文外链、博客文章链接与代码块文本。
 */
export function rewriteDocLinks(
  html: string,
  doc: Pick<NoteRow, 'source_path'>,
  allDocs: readonly Pick<NoteRow, 'slug' | 'url_slug' | 'source_path'>[],
  config: SiteConfig,
): string {
  if (!html || !allDocs.length) return html;

  const docSlugs = new Map(allDocs.flatMap(d => [[publicSlug(d), publicSlug(d)], [d.slug, publicSlug(d)]]));
  const pathToSlug = new Map<string, string>();
  for (const d of allDocs) {
    const norm = d.source_path.replace(/\\/g, '/').replace(/^\/+/, '');
    pathToSlug.set(norm, publicSlug(d));
    pathToSlug.set(norm.toLowerCase(), publicSlug(d));
  }

  const blogHosts = new Set(KNOWN_BLOG_HOSTS);
  const origin = wikiOrigin(config);
  if (origin) blogHosts.add(new URL(origin).hostname.toLowerCase());
  try {
    const host = new URL(config.site.url).hostname.toLowerCase();
    if (host) blogHosts.add(host);
  } catch {
    // ignore invalid url
  }

  const docDir = posix.dirname(doc.source_path.replace(/\\/g, '/').replace(/^\/+/, ''));

  function resolveHref(raw: string): string | undefined {
    const trimmed = raw.trim();
    const split = trimmed.search(/[?#]/);
    let path = split < 0 ? trimmed : trimmed.slice(0, split);
    const suffix = split < 0 ? '' : trimmed.slice(split);
    if (/^https?:\/\//i.test(path)) {
      let url: URL;
      try { url = new URL(path); } catch { return; }
      if (!blogHosts.has(url.hostname.toLowerCase())) return;
      path = url.pathname;
    }
    const base = prefix();
    if (base && path.startsWith(base + '/')) path = path.slice(base.length);
    const local = /^\/(?:posts|docs)\/([^/]+)\.html$/i.exec(path);
    let slug: string | undefined;
    if (local) slug = docSlugs.get(safeDecode(local[1]!));
    else if (!/^(?:\/|[\w+.-]+:)/.test(path) && /\.md$/i.test(path)) {
      const relative = posix.join(docDir, safeDecode(path));
      slug = pathToSlug.get(relative) ?? pathToSlug.get(relative.toLowerCase());
    }
    return slug ? '/docs/' + encodeURIComponent(slug) + '.html' + suffix : undefined;
  }

  return html.replace(
    /(<a\b[^>]*?\shref\s*=\s*)(["'])(.*?)\2/gi,
    (full, attr: string, _quote: string, raw: string) => {
      const rewritten = resolveHref(raw.replaceAll('&amp;', '&'));
      return rewritten ? `${attr}"${esc(rewritten)}"` : full;
    },
  );
}

const PAGE_ICON = '<svg class="fs-cite__icon" aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="2" width="10" height="12" rx="1.8"/><path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3"/></svg>';

export function wikiProse(html: string, source: NoteRow, docs: readonly NoteRow[], config: SiteConfig): string {
  const rewritten = rewriteDocLinks(html, source, docs, config);
  const targets = new Map(docs.map(d => [publicSlug(d), d]));
  const annotated = rewritten.replace(/<a\b([^>]*?)>/gi, (tag: string, attrs: string) => {
    const href = /\shref\s*=\s*(["'])(.*?)\1/i.exec(attrs)?.[2] ?? '';
    const path = prefix() && href.startsWith(prefix() + '/') ? href.slice(prefix().length) : href;
    const slug = /^\/docs\/([^/?#]+)\.html(?:[?#]|$)/i.exec(path)?.[1];
    if (!slug) return tag;
    const doc = targets.get(safeDecode(slug));
    if (!doc && slug !== 'index') return tag;
    const classAttr = /\sclass\s*=\s*(["'])(.*?)\1/i;
    const classes = classAttr.exec(attrs)?.[2]?.split(/\s+/) ?? [];
    if (classes.some(c => c === 'fs-cite' || c.startsWith('fs-gamecard__'))) return tag;
    // Explicit action buttons keep their author-selected appearance.
    const withClass = classAttr.test(attrs)
      ? attrs.replace(classAttr, (_full, quote: string, value: string) => ' class=' + quote + value + ' fs-cite' + quote)
      : attrs + ' class="fs-cite"';
    const space = config.docs?.title || msg('wikiTab');
    const directory = doc ? posix.dirname(relativeDocPath(doc.source_path, config)) : '.';
    const pathLabel = directory === '.' ? space : directory.split('/').join(' / ');
    const text = doc ? doc.summary || doc.body_text : config.docs?.description || msg('docsDesc');
    const summary = text.replace(/\s+/g, ' ').trim().slice(0, 180);
    return `<a${withClass} data-preview-title="${esc(doc?.title || space)}" data-preview-desc="${esc(summary)}" data-preview-path="${esc(pathLabel)}">${PAGE_ICON}`;
  });
  return contentLinks(annotated);
}

// HTML links also cover authored Markdown links which need not appear in the DB backlink index.
const linkCache = new WeakMap<NoteRow, Set<string>>();
function targetsOf(note: NoteRow): Set<string> {
  const cached = linkCache.get(note);
  if (cached) return cached;
  const targets = new Set<string>();
  for (const match of note.body_html.matchAll(/<a\b[^>]*?\shref\s*=\s*["']([^"']+)["']/gi)) {
    const path = match[1]!.split(/[?#]/)[0]!;
    const slug = /^\/(?:posts|docs)\/([^/]+)\.html$/.exec(path)?.[1];
    if (slug) targets.add(safeDecode(slug));
    else if (!/^(?:\/|[\w+.-]+:)/.test(path) && /\.md$/i.test(path)) {
      targets.add(posix.join(posix.dirname(note.source_path.replaceAll('\\', '/')), safeDecode(path)));
    }
  }
  linkCache.set(note, targets);
  return targets;
}

function cites(source: NoteRow, target: NoteRow): boolean {
  const targets = targetsOf(source);
  return targets.has(publicSlug(target)) || targets.has(target.slug) || targets.has(target.source_path.replaceAll('\\', '/'));
}

export function renderRelatedBridge(
  note: NoteRow, candidates: readonly NoteRow[], section: 'posts' | 'docs',
  byTag?: Map<string, NoteRow[]>, linkedSlugs?: ReadonlySet<string>,
): string {
  const shared = new Map<string, number>();
  for (const tag of byTag ? tagsForSlug(byTag, note.slug) : []) {
    for (const peer of byTag!.get(tag)!) shared.set(peer.slug, (shared.get(peer.slug) ?? 0) + 1);
  }
  const ranked = candidates.filter(peer => peer.visibility === 'public' && peer.slug !== note.slug)
    .map(peer => ({ peer, linked: Number(linkedSlugs?.has(peer.slug) || cites(note, peer) || cites(peer, note)), tags: shared.get(peer.slug) ?? 0 }))
    .sort((a, b) => b.linked - a.linked || b.tags - a.tags ||
      b.peer.updated_at.localeCompare(a.peer.updated_at) || a.peer.slug.localeCompare(b.peer.slug));
  const matched = ranked.filter(item => item.linked || item.tags);
  const featured = (matched.length || section === 'docs' ? matched : ranked).slice(0, 2);
  if (!featured.length) return '';
  return `<section class="wiki-blog-bridge"><h2>🔗 ${msg(section === 'posts' ? 'relatedBlogPosts' : 'relatedWikiDocs')}</h2>
    <div class="wiki-blog-bridge__grid">${featured.map(({ peer }) => `<a class="bridge-card" href="${prefix()}/${section}/${encodedSlug(peer)}.html">
      <strong>${esc(peer.title)}</strong><span>${esc(peer.summary || peer.body_text.slice(0, 120))}</span></a>`).join('')}</div>
  </section>`;
}
