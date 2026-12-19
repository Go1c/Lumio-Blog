import { createHash } from 'node:crypto';
import { canonicalBlogPosts, encodedSlug, localePath, type NoteRow, type SiteConfig } from '@opennote/core';
import { translator } from '@opennote/ui/ssg';
import { esc } from './layout.js';
import { tagsForSlug } from '../partials/shared.js';
import { wikiOrigin, wikiSettings } from '../docs-settings.js';

/** cover 可能是站内路径(/static/media/...)或外链;RSS 里一律输出绝对地址,只收 http(s)。 */
function absoluteCover(cover: string | null, siteUrl: string): string | null {
  if (!cover) return null;
  try {
    const u = new URL(cover, `${siteUrl.replace(/\/+$/, '')}/`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
}

function pubMs(n: NoteRow): number {
  const ms = Date.parse(n.published_at ?? n.updated_at ?? '');
  return Number.isFinite(ms) ? ms : 0;
}

/**
 * RSS 2.0。除标题 / 链接 / 时间 / 摘要外,每篇带:
 *  - <category>:文章标签,订阅方(如创作中心「官方动态」)按它筛选
 *  - <media:content medium="image">:封面图(frontmatter cover)
 * 由 server 以 application/rss+xml 返回(见 security-headers.ts)。
 */
export function renderFeed(posts: NoteRow[], config: SiteConfig, byTag: Map<string, NoteRow[]> = new Map()): string {
  const t = translator(config.site.language);
  const labels = (['rssTitle', 'rssDesc', 'readersRss', 'home', 'latest', 'noArticles'] as const)
    .map((key) => '<ui:' + key + '>' + esc(t(key)) + '</ui:' + key + '>').join('');
  const siteUrl = config.site.url.replace(/\/+$/, '') + localePath(config, '');
  // 按发布时间倒序(调用方给的是按 updated_at 排的列表,改个标签不应让旧文章排到最前)
  const items = canonicalBlogPosts(posts, config)
    .sort((a, b) => pubMs(b) - pubMs(a))
    .slice(0, 50)
    .map((p) => {
      const categories = tagsForSlug(byTag, p.slug)
        .map((t) => `<category>${esc(t)}</category>`)
        .join('');
      const cover = absoluteCover(p.cover, siteUrl);
      return `
    <item>
      <title>${esc(p.title)}</title>
      <link>${esc(siteUrl)}/posts/${esc(encodedSlug(p))}.html</link>
      <guid>${esc(siteUrl)}/posts/${esc(encodedSlug(p))}.html</guid>
      <pubDate>${new Date(pubMs(p)).toUTCString()}</pubDate>
      ${p.summary ? `<description>${esc(p.summary)}</description>` : ''}
      ${categories}
      ${cover ? `<media:content url="${esc(cover)}" medium="image" />` : ''}
    </item>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/feed.xsl"?>
<rss version="2.0" xmlns:ui="urn:opennote:feed-ui" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(config.site.title)}</title>
    <link>${esc(siteUrl)}${config.i18n ? '/' : ''}</link>
    <ui:labels>${labels}</ui:labels>
    <atom:link href="${esc(siteUrl)}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(config.site.description ?? '')}</description>
    <language>${esc(config.site.language ?? 'zh-CN')}</language>
    ${items}
  </channel>
</rss>`;
}

export interface WikiFeedUpdateMeta {
  notify?: boolean;
  changelog?: string;
}

function updatedMs(n: NoteRow): number {
  const ms = Date.parse(n.updated_at ?? n.published_at ?? '');
  return Number.isFinite(ms) ? ms : 0;
}

/**
 * 知识库 RSS 2.0（`/docs/feed.xml`，在独立 `wiki.*` 域名下也直接由 `/feed.xml` 响应）。
 * - 常规拼写微调保持稳定 `<guid>`，不会刷屏 RSS 阅读器；
 * - 带有 `notify: true` + `changelog` 的重大更新会在 `<guid>` 追加更新指纹并在摘要置顶更新说明，
 *   让 Folo / RSS 读者第一时间收到提醒。
 */
export function renderWikiFeed(
  docs: NoteRow[],
  config: SiteConfig,
  updates: Map<string, WikiFeedUpdateMeta> = new Map(),
): string {
  const t = translator(config.site.language);
  const labels = (['rssTitle', 'rssDesc', 'readersRss', 'home', 'latest', 'noArticles'] as const)
    .map((key) => '<ui:' + key + '>' + esc(t(key)) + '</ui:' + key + '>').join('');
  const separateOrigin = wikiOrigin(config);
  const baseOrigin = (separateOrigin ?? config.site.url).replace(/\/+$/, '');
  const localeBase = baseOrigin + localePath(config, '');
  const selfHref = separateOrigin ? `${localeBase}/feed.xml` : `${localeBase}/docs/feed.xml`;
  const wikiTitle = wikiSettings(config)?.site_title ?? config.docs?.title ?? `${config.site.title} · Wiki`;
  const wikiDesc = config.docs?.description ?? config.site.description ?? '';

  const items = [...docs]
    .sort((a, b) => updatedMs(b) - updatedMs(a))
    .slice(0, 30)
    .map((d) => {
      const docUrl = `${localeBase}/docs/${encodedSlug(d)}.html`;
      const meta = updates.get(d.slug);
      const changelog = meta?.changelog?.trim();
      const majorUpdate = Boolean(meta?.notify && changelog);
      const guid = majorUpdate
        ? `${docUrl}#update-${createHash('sha256').update(changelog!).digest('hex').slice(0, 8)}`
        : docUrl;
      const desc = majorUpdate
        ? `【更新】${changelog}${d.summary ? `\n\n${d.summary}` : ''}`
        : (changelog || d.summary || '');
      return `
    <item>
      <title>${esc(d.title)}</title>
      <link>${esc(docUrl)}</link>
      <guid isPermaLink="${majorUpdate ? 'false' : 'true'}">${esc(guid)}</guid>
      <pubDate>${new Date(updatedMs(d)).toUTCString()}</pubDate>
      ${desc ? `<description>${esc(desc)}</description>` : ''}
      <category>Wiki</category>
    </item>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/feed.xsl"?>
<rss version="2.0" xmlns:ui="urn:opennote:feed-ui" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(wikiTitle)}</title>
    <link>${esc(localeBase)}/docs/index.html</link>
    <ui:labels>${labels}</ui:labels>
    <atom:link href="${esc(selfHref)}" rel="self" type="application/rss+xml" />
    <description>${esc(wikiDesc)}</description>
    <language>${esc(config.site.language ?? 'zh-CN')}</language>
    ${items}
  </channel>
</rss>`;
}
