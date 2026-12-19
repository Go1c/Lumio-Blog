import { escHtml, legacyGeoHeader, translator } from '@opennote/ui/ssg';
import { markdownLinks } from './locale-render.js';
import { wikiOrigin } from './docs-settings.js';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { canonicalBlogPosts, localePath, encodedSlug, localeSourcePath, platformLinks, docsFolderOf, isDocSourcePath, type NoteRow, type SiteConfig } from '@opennote/core';

/**
 * 面向生成式引擎 / Agent 的静态产物:
 * llms.txt、llms-full.txt、posts/<slug>.md、robots.txt、sitemap.xml。
 *
 * 这些文件是给机器读的,不进 HTML 管线,所以不做 HTML 转义,只做 markdown 结构。
 */

/** 标签页进入 sitemap 且允许收录的最小公开文章数（D5）。 */
export const MIN_INDEXABLE_TAG_POSTS = 2;

/** 对所有 UA 都关闭的路径 */
const DISALLOWED_PATHS = ['/admin/', '/api/', '/n/'] as const;

function siteBase(config: SiteConfig): string {
  return (config.site.url ?? '').trim().replace(/\/+$/, '');
}

export function hasSeparateWikiOrigin(config: SiteConfig): boolean {
  const wiki = wikiOrigin(config);
  const site = siteBase(config);
  return Boolean(wiki && site && wiki !== site);
}

function abs(config: SiteConfig, path: string): string {
  const origin = (path.startsWith('/docs/') ? wikiOrigin(config) : undefined) ?? siteBase(config);
  return `${origin}${localePath(config, '')}${path.startsWith('/') ? path : `/${path}`}`;
}

function wikiAbs(config: SiteConfig, path: string): string {
  const origin = wikiOrigin(config) ?? siteBase(config);
  return `${origin}${localePath(config, '')}${path.startsWith('/') ? path : `/${path}`}`;
}

function wikiSiteTitleOf(config: SiteConfig): string {
  const t = translator(config.site.language);
  return config.docs?.site_title?.trim() || t('wikiSiteTitle');
}

/** 只有 markdown 笔记有可读原文;canvas / html 没有,跳过而不是导出乱码。 */
export function isMarkdownNote(note: Pick<NoteRow, 'kind'>): boolean {
  return (note.kind ?? 'markdown') === 'markdown';
}

/** YYYY-MM-DD */
function dateOnly(raw: string | null | undefined): string {
  return (raw ?? '').slice(0, 10);
}

/** sitemap / lastmod 用的 W3C datetime */
export function w3cDate(raw: string | null | undefined): string {
  if (!raw) return '';
  const ms = Date.parse(raw);
  if (!Number.isFinite(ms)) return '';
  return new Date(ms).toISOString();
}

function newestTimestamp(notes: NoteRow[]): string {
  let best = 0;
  for (const n of notes) {
    const ms = Date.parse(n.updated_at || n.published_at || n.created_at || '');
    if (Number.isFinite(ms) && ms > best) best = ms;
  }
  return best ? new Date(best).toISOString() : '';
}

/** 顶层 vault 文件夹,用作 llms.txt 的分区名 */
function folderOf(note: NoteRow, config: SiteConfig): string {
  const path = localeSourcePath(note.source_path, config);
  return path.includes('/') ? path.split('/')[0]! : '';
}

export function tagsOf(byTag: Map<string, NoteRow[]>, slug: string): string[] {
  const out: string[] = [];
  for (const [tag, notes] of byTag) {
    if (notes.some((n) => n.slug === slug)) out.push(tag);
  }
  return out;
}

// ---------------------------------------------------------------- llms.txt

function renderLumioGeoHeader(config: SiteConfig): string[] {
  if (!config.i18n && (config.site.language ?? 'zh-CN').startsWith('zh')) return legacyGeoHeader(config);
  const t = translator(config.site.language);
  const { platform, studio, community } = platformLinks(config);
  return [
    '## ' + t('aboutLumio'), '', t('platformDescription'), '',
    '- [Lumio Games](' + platform + '/)',
    '- [' + t('studio') + '](' + studio + ')',
    '- [' + t('developerDocs') + '](' + abs(config, '/docs/index.html') + ')',
    ...(community ? ['- [' + (/discord/i.test(community) ? 'Discord' : t('community')) + '](' + community + ')'] : []),
    '- [GitHub](https://github.com/LumioGames)', '', t('licenses'), '',
  ];
}

/**
 * llms.txt — 按 llmstxt.org 约定:H1 站名 + blockquote 摘要 + 品牌与 FAQ 头部 + 置顶开发者文档分区 + H2 博客分区链接清单。
 * 博客分区按 vault 顶层文件夹划分,与站点 /folders/ 导航一致。
 */
export function renderLlmsTxt(
  notes: NoteRow[],
  config: SiteConfig,
  docs: NoteRow[] = [],
): string {
  const t = translator(config.site.language);
  const lines: string[] = [];
  lines.push(`# ${config.site.title}`);
  lines.push('');
  if (config.site.description) {
    lines.push(`> ${config.site.description}`);
    lines.push('');
  }
  lines.push(
    t('geoIntro', config.author.name),
  );
  lines.push('');
  lines.push(...renderLumioGeoHeader(config));

  if (docs.length > 0) {
    const docsTitle = config.docs?.title?.trim() || t('developerDocs');
    lines.push(`## ${docsTitle}`);
    lines.push('');
    lines.push(
      t('geoDocs', abs(config, '/docs/index.html')),
    );
    lines.push('');
    for (const doc of docs) {
      const url = abs(config, `/docs/${encodedSlug(doc)}.html`);
      const summary = (doc.summary ?? '').replace(/\s+/g, ' ').trim();
      lines.push(`- [${doc.title}](${url})${summary ? `: ${summary}` : ''}`);
    }
    lines.push('');
  }

  const docSlugSet = new Set(docs.map((d) => d.slug));
  const groups = new Map<string, NoteRow[]>();
  for (const note of notes) {
    if (docSlugSet.has(note.slug)) continue;
    const key = folderOf(note, config) || t('articles');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(note);
  }
  const sections = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);

  for (const [name, items] of sections) {
    lines.push(`## ${name}`);
    lines.push('');
    for (const note of items) {
      const url = abs(config, `/posts/${encodedSlug(note)}.html`);
      const summary = (note.summary ?? '').replace(/\s+/g, ' ').trim();
      lines.push(`- [${note.title}](${url})${summary ? `: ${summary}` : ''}`);
    }
    lines.push('');
  }

  lines.push('## ' + t('optional'));
  lines.push('');
  lines.push(`- [LUMIO · LIGHTING](${abs(config, '/lighting/')}): Interactive Three.js lighting reference (10 moods, A/B comparison, live tuning, JSON presets & AI prompts)`);
  lines.push(`- [${t('fullText')}](${abs(config, '/llms-full.txt')}): ${t('fullDescription')}`);
  lines.push(`- [RSS](${abs(config, '/feed.xml')}): ${t('feedUpdates')}`);
  lines.push(`- [Sitemap](${siteBase(config) + '/sitemap.xml'}): ${t('indexableUrls')}`);
  if (hasSeparateWikiOrigin(config)) {
    const docsTitle = config.docs?.title?.trim() || t('developerDocs');
    lines.push(`- [Wiki llms.txt](${wikiAbs(config, '/llms.txt')}): ${docsTitle}`);
    lines.push(`- [Wiki Sitemap](${wikiOrigin(config) + '/sitemap.xml'}): ${docsTitle}`);
  }
  lines.push('');
  return lines.join('\n');
}

/**
 * 知识库专属 llms.txt（独立 Wiki 域如 wiki.lumiogames.cn / wiki.lumio.games 使用），
 * 独立于技术博客的站点名称与导语，聚焦知识库文档目录与 .md 直读入口。
 */
export function renderWikiLlmsTxt(docs: NoteRow[], config: SiteConfig): string {
  const t = translator(config.site.language);
  const { platform, studio, community } = platformLinks(config);
  const siteTitle = wikiSiteTitleOf(config);
  const docsTitle = config.docs?.title?.trim() || t('developerDocs');
  const heading = docsTitle && !docsTitle.toLowerCase().includes(siteTitle.toLowerCase())
    ? `${siteTitle} · ${docsTitle}`
    : siteTitle;
  const description = config.docs?.description?.trim() || t('docsDesc');
  const wikiBase = wikiOrigin(config) ?? siteBase(config);

  const lines: string[] = [];
  lines.push(`# ${heading}`);
  lines.push('');
  if (description) {
    lines.push(`> ${description}`);
    lines.push('');
  }
  lines.push(t('wikiGeoIntro'));
  lines.push('');
  lines.push(`## ${t('aboutLumio')}`);
  lines.push('');
  lines.push(t('platformDescription'));
  lines.push('');
  lines.push(`- [Lumio Games](${platform}/)`);
  lines.push(`- [${t('studio')}](${studio})`);
  lines.push(`- [${docsTitle}](${wikiAbs(config, '/docs/index.html')})`);
  if (community) lines.push(`- [${/discord/i.test(community) ? 'Discord' : t('community')}](${community})`);
  lines.push('- [GitHub](https://github.com/LumioGames)');
  lines.push('');
  lines.push(t('licenses'));
  lines.push('');

  if (docs.length > 0) {
    lines.push(`## ${docsTitle}`);
    lines.push('');
    lines.push(t('geoDocs', wikiAbs(config, '/docs/index.html')));
    lines.push('');
    for (const doc of docs) {
      const url = wikiAbs(config, `/docs/${encodedSlug(doc)}.html`);
      const summary = (doc.summary ?? '').replace(/\s+/g, ' ').trim();
      lines.push(`- [${doc.title}](${url})${summary ? `: ${summary}` : ''}`);
    }
    lines.push('');
  }

  lines.push('## ' + t('optional'));
  lines.push('');
  lines.push(`- [${t('fullText')}](${wikiAbs(config, '/llms-full.txt')}): ${t('wikiFullDescription')}`);
  lines.push(`- [Sitemap](${wikiBase}/sitemap.xml): ${t('indexableUrls')}`);
  lines.push('');
  return lines.join('\n');
}

/** 知识库专属 llms-full.txt — 全部公开知识库文档的单文件 Markdown 合集 */
export function renderWikiLlmsFullTxt(config: SiteConfig, docDocuments: string[]): string {
  const t = translator(config.site.language);
  const { platform, studio, community } = platformLinks(config);
  const siteTitle = wikiSiteTitleOf(config);
  const docsTitle = config.docs?.title?.trim() || t('developerDocs');
  const description = config.docs?.description?.trim() || t('docsDesc');
  const head = [`# ${siteTitle} — ${t('fullText')}`, ''];
  if (description) head.push(`> ${description}`, '');
  head.push(
    t('wikiGeoFull', docDocuments.length, wikiAbs(config, '/docs/'), wikiAbs(config, '/llms.txt')),
    '',
    `## ${t('aboutLumio')}`,
    '',
    t('platformDescription'),
    '',
    `- [Lumio Games](${platform}/)`,
    `- [${t('studio')}](${studio})`,
    `- [${docsTitle}](${wikiAbs(config, '/docs/index.html')})`,
    ...(community ? [`- [${/discord/i.test(community) ? 'Discord' : t('community')}](${community})`] : []),
    '- [GitHub](https://github.com/LumioGames)',
    '',
    t('licenses'),
    '',
  );
  return [head.join('\n'), ...docDocuments].join('\n---\n\n');
}

// ----------------------------------------------------------- posts/<slug>.md

/** 剥掉 YAML frontmatter */
export function stripFrontmatter(raw: string): string {
  return raw.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/, '').trimStart();
}

/**
 * 取原始 markdown 正文:优先读 vault 里的源文件,读不到回退 body_text。
 * 回退是必需的 —— 容器里 vault 挂载路径可能与 source_path 不一致。
 */
export async function readNoteMarkdown(note: NoteRow, vaultPath: string): Promise<string> {
  if (vaultPath && note.source_path) {
    try {
      const raw = await readFile(join(vaultPath, note.source_path), 'utf-8');
      const body = stripFrontmatter(raw).trim();
      if (body) return body;
    } catch {
      // 落到 body_text
    }
  }
  return (note.body_text ?? '').trim();
}

/** 人读的头部块 + 正文。给 Agent 直接消费的单篇产物。 */
export function renderPostMarkdown(
  note: NoteRow,
  config: SiteConfig,
  markdown: string,
  tags: string[],
  urlPrefix: '/posts' | '/docs' = '/posts',
  resolveLink?: (url: string) => string,
): string {
  const t = translator(config.site.language);
  const lines: string[] = [];
  lines.push(`# ${note.title}`);
  lines.push('');
  if (note.summary) {
    lines.push(`> ${note.summary.replace(/\s+/g, ' ').trim()}`);
    lines.push('');
  }
  lines.push(`- ${t('source')}: ${abs(config, `${urlPrefix}/${encodedSlug(note)}.html`)}`);
  lines.push(`- ${t('author')}: ${config.author.name}`);
  const published = dateOnly(note.published_at ?? note.created_at);
  if (published) lines.push(`- ${t('published')}: ${published}`);
  const updated = dateOnly(note.updated_at);
  if (updated) lines.push(`- ${t('updated')}: ${updated}`);
  if (tags.length) lines.push(`- ${t('tags')}: ${tags.join(', ')}`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(markdownLinks(markdown, localePath(config, ''), resolveLink));
  lines.push('');
  return lines.join('\n');
}

/** 知识库总览页自动生成的 Markdown 目录(/docs/index.md),当 Vault 未手写 Doc/index.md 时兜底输出。 */
export function renderDocsIndexMarkdown(docs: NoteRow[], config: SiteConfig): string {
  const t = translator(config.site.language);
  const title = config.docs?.title?.trim() || t('developerDocs');
  const description = config.docs?.description?.trim() || t('docsDesc');
  const lines: string[] = [`# ${title}`, ''];
  if (description) lines.push(`> ${description}`, '');
  lines.push(`- ${t('source')}: ${abs(config, '/docs/index.html')}`);
  lines.push(`- ${t('author')}: ${config.author.name}`);
  lines.push('', '---', '');
  for (const doc of docs) {
    const url = abs(config, `/docs/${encodedSlug(doc)}.html`);
    const mdUrl = `${localePath(config, '')}/docs/${encodedSlug(doc)}.md`;
    const summary = (doc.summary ?? '').replace(/\s+/g, ' ').trim();
    lines.push(`- [${doc.title}](${url}) ([Markdown](${mdUrl}))${summary ? `: ${summary}` : ''}`);
  }
  lines.push('');
  return lines.join('\n');
}

/** llms-full.txt — 全部文档与文章的单篇产物按分隔线拼接 */
export function renderLlmsFullTxt(config: SiteConfig, documents: string[]): string {
  const t = translator(config.site.language);
  const head = [`# ${config.site.title} — ${t('fullText')}`, ''];
  if (config.site.description) head.push(`> ${config.site.description}`, '');
  head.push(
    t('geoFull', documents.length, abs(config, '/docs/'), abs(config, '/posts/'), abs(config, '/llms.txt')),
    '',
    ...renderLumioGeoHeader(config),
  );
  return [head.join('\n'), ...documents].join('\n---\n\n');
}

// ---------------------------------------------------------------- robots.txt

/**
 * robots.txt。config.seo.robots 有值时整体覆盖(后台设置直通),
 * 否则生成单一 `User-agent: *` 规则组（避免逐个点名放行导致规则分裂）+ Sitemap。
 */
export function renderRobotsTxt(
  config: SiteConfig,
  opts: { sitemap: boolean; target?: 'blog' | 'wiki' },
): string {
  const target = opts.target ?? 'blog';
  if (target === 'blog') {
    const override = config.seo?.robots?.trim();
    if (override) return override.endsWith('\n') ? override : `${override}\n`;
  }

  const base = target === 'wiki' ? (wikiOrigin(config) ?? siteBase(config)) : siteBase(config);
  const title = target === 'wiki' ? (config.docs?.title?.trim() || config.site.title) : config.site.title;
  const disallow = DISALLOWED_PATHS.map((p) => `Disallow: ${p}`).join('\n');
  const blocks: string[] = [];
  blocks.push(
    `# ${title}\n# llms.txt: ${base}/llms.txt\n# llms-full.txt: ${base}/llms-full.txt`,
  );
  for (const locale of Object.values(config.i18n?.locales ?? {})) {
    if (!locale.external_origin && locale.path_prefix) {
      blocks.push(`# llms.txt: ${base}${locale.path_prefix}/llms.txt`);
    }
  }
  blocks.push(`User-agent: *\nAllow: /\n${disallow}`);
  if (opts.sitemap) blocks.push(`Sitemap: ${base}/sitemap.xml`);
  return `${blocks.join('\n\n')}\n`;
}

// --------------------------------------------------------------- sitemap.xml

export interface SitemapEntry {
  path: string;
  lastmod?: string;
}

export type SitemapScope = 'all' | 'blog' | 'wiki';

export function sitemapItems(
  posts: NoteRow[],
  byTag: Map<string, NoteRow[]>,
  config: SiteConfig,
  docs: NoteRow[] = [],
  folders: string[] = [],
  scope: SitemapScope = 'all',
): string {
  const docsFolder = docsFolderOf(config);
  const docSlugSet = new Set(docs.map((d) => d.slug));
  const blogPosts = canonicalBlogPosts(posts, config).filter(
    (p) => !docSlugSet.has(p.slug) && !isDocSourcePath(p.source_path, docsFolder),
  );
  const siteLastmod = newestTimestamp(scope === 'blog' ? blogPosts : [...blogPosts, ...docs]);
  const docsLastmod = newestTimestamp(docs) || siteLastmod;
  const blogFixedEntries: SitemapEntry[] = [
    { path: '/', lastmod: siteLastmod },
    { path: '/articles/index.html', lastmod: siteLastmod },
    { path: '/columns/index.html', lastmod: siteLastmod },
    { path: '/lighting/', lastmod: siteLastmod },
    { path: '/about.html', lastmod: siteLastmod },
    { path: '/tags/index.html', lastmod: siteLastmod },
    { path: '/folders/index.html', lastmod: siteLastmod },
    { path: config.i18n ? '/feed/index.html' : '/feed/', lastmod: siteLastmod },
    ...(config.i18n ? [
      '/cli/index.html', '/search/index.html',
      ...(config.features?.graph === false ? [] : ['/graph/index.html']),
      ...(config.features?.newsletter === false ? [] : ['/newsletter/index.html']),
      ...folders.map((folder) => '/folders/' + encodeURIComponent(folder) + '.html'),
    ].map((path) => ({ path, lastmod: siteLastmod })) : []),
  ];
  const blogContentEntries: SitemapEntry[] = [
    ...blogPosts.map((p) => ({
      path: `/posts/${encodedSlug(p)}.html`,
      lastmod: w3cDate(p.updated_at ?? p.published_at),
    })),
    ...[...byTag.entries()]
      .filter(([, notes]) => notes.length >= MIN_INDEXABLE_TAG_POSTS)
      .map(([tag, notes]) => ({
        path: `/tags/${encodeURIComponent(tag)}.html`,
        lastmod: newestTimestamp(notes),
      })),
  ];
  const wikiEntries: SitemapEntry[] = [
    { path: '/docs/index.html', lastmod: docsLastmod },
    ...docs.map((d) => ({
      path: `/docs/${encodedSlug(d)}.html`,
      lastmod: w3cDate(d.updated_at ?? d.published_at),
    })),
  ];
  const entries: SitemapEntry[] =
    scope === 'blog'
      ? [...blogFixedEntries, ...blogContentEntries]
      : scope === 'wiki'
        ? wikiEntries
        : [
            blogFixedEntries[0]!,
            blogFixedEntries[1]!,
            wikiEntries[0]!,
            ...blogFixedEntries.slice(2),
            ...wikiEntries.slice(1),
            ...blogContentEntries,
          ];

  const seen = new Set<string>();
  const uniqueEntries = entries.filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });

  const items = uniqueEntries
    .map(({ path, lastmod }) => {
      const loc = `<loc>${escHtml(abs(config, path))}</loc>`;
      return `<url>${loc}${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
    })
    .join('');
  return items;
}

export function sitemapDocument(items: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</urlset>`;
}

export function renderSitemap(...args: Parameters<typeof sitemapItems>): string {
  return sitemapDocument(sitemapItems(...args));
}
