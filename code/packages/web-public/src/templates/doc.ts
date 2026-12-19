import { msg, prefix } from '../locale-render.js';
import { publicSlug, encodedSlug, docsFolderOf, type NoteRow, type SiteConfig } from '@opennote/core';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { layout, esc, engagementScript } from './layout.js';
import { isoDate, tagsForSlug, truncateDescription } from '../partials/shared.js';
import { hasSeparateWikiOrigin, isMarkdownNote } from '../geo-outputs.js';
import {
  breadcrumbEntity,
  collectionEntities,
  faqPageEntity,
  techArticleEntity,
  type CrumbItem,
  type FaqItem,
} from '../partials/jsonld.js';
import { renderEmptyState } from './lumio-design.js';
import { wikiOrigin } from '../docs-settings.js';
import { buildDocTree, docHref, relativeDocPath, sortDocNotes, subpageCards, treeBranch, type DocNote, type DocTreeNode } from '../partials/doc-tree.js';
import { renderRelatedBridge, wikiProse } from '../partials/doc-links.js';
import { wikiShell } from '../partials/wiki-shell.js';
import { htmlToText, pageOutline, stripHeadingAnchors } from '../partials/wiki-toc.js';
import { renderInlineSubscribeCard } from '../partials/subscribe.js';

export { buildDocTree, sortDocNotes, type DocNote } from '../partials/doc-tree.js';
export { rewriteDocLinks } from '../partials/doc-links.js';
export { DOC_CSS } from './wiki-design.js';

export interface DocRenderOptions {
  byTag?: Map<string, NoteRow[]>;
  blogNotes?: readonly NoteRow[];
  tree?: DocTreeNode[];
  linkedSlugs?: ReadonlySet<string>;
}

export interface DocGroup {
  name: string;
  docs: DocNote[];
}

export function docsTitleOf(config: SiteConfig): string {
  return config.docs?.title?.trim() || msg('developerDocs');
}

export function docsSiteTitleOf(config: SiteConfig): string {
  return config.docs?.site_title?.trim()
    || (hasSeparateWikiOrigin(config) ? msg('wikiSiteTitle') : config.site.title.trim());
}

/** 清理 HTML <title> 中的装饰性 Emoji（如 🏠），保持搜索引擎结果标题干净。 */
export function stripTitleEmoji(raw: string): string {
  const cleaned = raw
    .replace(/(?:\p{Extended_Pictographic}|\uFE0E|\uFE0F|\u200D|\u20E3)/gu, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s·|—–-]+/, '')
    .trim();
  return cleaned || raw.trim();
}

export function docsDescriptionOf(config: SiteConfig): string {
  return config.docs?.description?.trim() || msg('docsDesc');
}

/**
 * 从 Markdown 文件前导 YAML frontmatter 提取排序、分组、父级和验证状态。
 * 不引入额外 YAML 解析依赖,只识别顶层键,容忍引号、行尾注释、CRLF 与 UTF-8 BOM。
 */
type DocMetadata = Pick<DocNote, 'doc_order' | 'doc_group' | 'doc_parent' | 'doc_status' | 'notify' | 'changelog'>;

export function parseDocFrontmatter(raw: string): DocMetadata {
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(raw);
  if (!match?.[1]) return {};

  const out: DocMetadata = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line || /^\s/.test(line) || line.startsWith('#')) continue;
    const orderMatch = /^doc_order\s*:\s*["']?(-?\d+)["']?(?:\s+#.*)?\s*$/.exec(line);
    if (orderMatch?.[1]) {
      const parsed = Number.parseInt(orderMatch[1], 10);
      if (Number.isSafeInteger(parsed)) out.doc_order = parsed;
      continue;
    }
    const notifyMatch = /^notify\s*:\s*(true|false)(?:\s+#.*)?\s*$/i.exec(line);
    if (notifyMatch?.[1]) {
      out.notify = notifyMatch[1].toLowerCase() === 'true';
      continue;
    }
    const field = /^(doc_group|doc_parent|doc_status|changelog)\s*:\s*(.+?)\s*$/.exec(line);
    if (field) {
      const value = unquoteYamlScalar(field[2]!);
      if (value) out[field[1] as 'doc_group' | 'doc_parent' | 'doc_status' | 'changelog'] = value;
    }
  }
  return out;
}

function unquoteYamlScalar(raw: string): string {
  const scalar = /^("(?:\\.|[^"\\])*"|'(?:''|[^'])*')(?:\s+#.*)?$/.exec(raw.trim());
  if (scalar) {
    const quoted = scalar[1]!;
    if (quoted.startsWith("'")) return quoted.slice(1, -1).replaceAll("''", "'").trim();
    try { return (JSON.parse(quoted) as string).trim(); } catch { return quoted.slice(1, -1).trim(); }
  }
  const value = raw.replace(/\s+#.*$/, '').trim();
  return /^(?:null|~|#.*)$/i.test(value) ? '' : value;
}

/** 从 vault 补全目录元数据，文件不可读时保留原记录。 */
export async function hydrateDocNotes(notes: NoteRow[], vaultPath: string): Promise<DocNote[]> {
  if (!vaultPath) return notes.map((n) => ({ ...n }));
  return Promise.all(
    notes.map(async (note): Promise<DocNote> => {
      if (!note.source_path || !isMarkdownNote(note)) return { ...note };
      try {
        const raw = await readFile(join(vaultPath, note.source_path), 'utf-8');
        return { ...note, ...parseDocFrontmatter(raw) };
      } catch {
        return { ...note };
      }
    }),
  );
}

function groupDocs(sortedDocs: readonly DocNote[], config: SiteConfig): DocGroup[] {
  if (!sortedDocs.length) return [];
  const docsTitle = docsTitleOf(config);
  const hasExplicitGroup = sortedDocs.some((d) => Boolean(d.doc_group?.trim()));

  const subfolderOf = (doc: DocNote): string => {
    const rest = relativeDocPath(doc.source_path, config);
    const slash = rest.indexOf('/');
    return slash > 0 ? rest.slice(0, slash).trim() : '';
  };

  const distinctSubfolders = new Set(sortedDocs.map(subfolderOf).filter(Boolean));
  const useSubfolders = !hasExplicitGroup && distinctSubfolders.size > 1;

  const groups = new Map<string, DocNote[]>();
  for (const doc of sortedDocs) {
    const explicit = doc.doc_group?.trim();
    const key = explicit || (useSubfolders ? subfolderOf(doc) || msg('otherDocs') : hasExplicitGroup ? msg('otherDocs') : docsTitle);
    const bucket = groups.get(key);
    if (bucket) bucket.push(doc);
    else groups.set(key, [doc]);
  }
  return [...groups.entries()].map(([name, docs]) => ({ name, docs }));
}

/** 判定一篇文档是否属于 FAQ 页(支持 slug='lumio-faq' / '*-faq' 或 doc_group='常见问题')。 */
export function isFaqDoc(doc: Pick<DocNote, 'slug' | 'url_slug' | 'doc_group'>): boolean {
  const slug = publicSlug(doc).trim().toLowerCase();
  if (slug === 'lumio-faq' || slug === 'faq' || slug.endsWith('-faq')) return true;
  const group = doc.doc_group?.trim().toLowerCase() ?? '';
  return group === msg('faq') || group === 'faq';
}

/**
 * 从 FAQ 文档提取问答对供 FAQPage JSON-LD 使用:
 * 优先解析 body_html 中的 `<h3>问题</h3>` + 紧随答案(直到下一个 h1-h6 / hr / 文末),
 * 剥离 rehype-autolink-headings 追加的 `.heading-anchor` 锚点符号 `#`。
 */
export function extractFaqItems(doc: Pick<DocNote, 'body_html' | 'raw_markdown'>): FaqItem[] {
  const html = doc.body_html ?? '';
  const fromHtml = extractFaqItemsFromHtml(html);
  if (fromHtml.length > 0) return fromHtml;
  if (doc.raw_markdown) return extractFaqItemsFromMarkdown(doc.raw_markdown);
  return [];
}

function extractFaqItemsFromHtml(html: string): FaqItem[] {
  const headingRe = /<h3\b[^>]*>([\s\S]*?)<\/h3>/gi;
  const headings: Array<{ start: number; end: number; inner: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = headingRe.exec(html)) !== null) {
    headings.push({ start: m.index, end: m.index + m[0].length, inner: m[1] ?? '' });
  }
  if (!headings.length) return [];

  const items: FaqItem[] = [];
  const boundaryRe = /<(?:h[1-6]|hr)\b/i;
  for (const h of headings) {
    const question = htmlToText(stripHeadingAnchors(h.inner));
    if (!question) continue;
    const tail = html.slice(h.end);
    const stop = boundaryRe.exec(tail);
    const answerHtml = stop ? tail.slice(0, stop.index) : tail;
    const answer = htmlToText(answerHtml);
    if (!answer) continue;
    items.push({ question, answer });
  }
  return items;
}

function extractFaqItemsFromMarkdown(md: string): FaqItem[] {
  const items: FaqItem[] = [];
  let inFence = false;
  let currentQ = '';
  let answerLines: string[] = [];

  const flush = (): void => {
    if (!currentQ) return;
    const answer = answerLines
      .join(' ')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[`*_~>#]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (answer) items.push({ question: currentQ, answer });
    currentQ = '';
    answerLines = [];
  };

  for (const line of md.split(/\r?\n/)) {
    if (/^\s*(?:```|~~~)/.test(line)) {
      inFence = !inFence;
      if (currentQ) answerLines.push(line);
      continue;
    }
    if (!inFence) {
      const h3 = /^###\s+(.+?)\s*$/.exec(line);
      if (h3?.[1]) {
        flush();
        currentQ = h3[1]
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/[`*_~]/g, '')
          .trim();
        continue;
      }
      if (/^#{1,6}\s+/.test(line) || /^\s*---+\s*$/.test(line)) {
        flush();
        continue;
      }
    }
    if (currentQ) answerLines.push(line);
  }
  flush();
  return items;
}

function canonicalOptions(config: SiteConfig) {
  const origin = wikiOrigin(config);
  return origin ? { canonicalOrigin: origin } : {};
}

function statusBadge(status?: string): string {
  if (!status) return '';
  const known = { verified: 'statusVerified', official: 'statusOfficial', pending: 'statusPending' } as const;
  const type = Object.hasOwn(known, status) ? status as keyof typeof known : undefined;
  return `<span class="status-pill status-pill--${type ?? 'custom'}">${esc(type ? msg(known[type]) : status)}</span>`;
}

export function renderDocsIndex(docs: DocNote[], config: SiteConfig, tree = buildDocTree(docs, config)): string {
  const sorted = sortDocNotes(docs);
  const title = docsTitleOf(config);
  const description = docsDescriptionOf(config);
  const path = '/docs/index.html';
  const groups = groupDocs(sorted, config);
  const latestIso = sorted
    .map(d => isoDate(d))
    .filter(Boolean)
    .sort()
    .at(-1) ?? '';
  const sparseGroups = sorted.length > 0 && groups.length > 1 && groups.every(g => g.docs.length === 1);
  const renderCard = (doc: DocNote, groupBadge?: string) => `<a class="fs-subcard" href="${docHref(doc)}">
      ${groupBadge ? `<span class="fs-subcard__cat">${esc(groupBadge)}</span>` : ''}
      <strong>📄 ${esc(doc.title)}</strong><span>${esc(doc.summary || doc.body_text.slice(0, 120))}</span>
      <small>${statusBadge(doc.doc_status)} <time>${esc(isoDate(doc))}</time></small></a>`;
  const firstDoc = sorted[0];
  const spotlight = firstDoc
    ? `<aside class="callout callout--purple callout--untitled wiki-home-spotlight" data-callout="purple">
        <span class="callout__icon callout__icon--emoji" aria-hidden="true">💡</span>
        <div class="callout__body">
          <p><strong>${esc(firstDoc.title)}</strong></p>
          ${firstDoc.summary ? `<p>${esc(firstDoc.summary)}</p>` : ''}
          <p><a class="internal-link fs-cite" href="${docHref(firstDoc)}"><span class="fs-cite__icon" aria-hidden="true">📄</span>${esc(firstDoc.title)} →</a></p>
        </div>
      </aside>`
    : '';
  const sections = sparseGroups
    ? `<section class="doc-group">
        <h2 class="sec-title" id="section-1">${esc(title)}</h2>
        <div class="fs-subpages">${groups.map(g => renderCard(g.docs[0]!, g.name)).join('')}</div>
      </section>`
    : groups.map((group, i) => `<section class="doc-group">
        <h2 class="sec-title" id="section-${i + 1}">${esc(group.name)}</h2>
        <div class="fs-subpages">${group.docs.map(doc => renderCard(doc)).join('')}</div></section>`).join('');
  const { headings } = pageOutline(sections);
  const metaRow = sorted.length
    ? `<div class="wiki-meta-row">${statusBadge('verified')}${latestIso ? `<span>${msg('updated')}：${esc(latestIso)}</span><span>·</span>` : ''}<span>${msg('docCount', sorted.length)}</span></div>`
    : '';
  const article = `<nav class="crumb" aria-label="${msg('breadcrumbs')}"><a href="${prefix()}/">${msg('home')}</a> / <span>${msg('wikiTab')}</span></nav>
    <h1 class="wiki-doc-title">${esc(title)}</h1><p class="wiki-doc-lead">${esc(description)}</p>
    ${sorted.length ? `${metaRow}<div class="wsa-prose post-prose prose hf-prose">${spotlight}</div>${sections}` :
      renderEmptyState(msg('noDocs'), msg('publishDocs', docsFolderOf(config)))}
    ${renderInlineSubscribeCard(config, 'wiki-index')}`;
  const markdownAlternate = `<link rel="alternate" type="text/markdown" href="${prefix()}/docs/index.md" title="${esc(title)} (Markdown)">`;
  const siteTitle = docsSiteTitleOf(config);
  const indexHtmlTitle = stripTitleEmoji(title);
  const finalTitle = siteTitle && !indexHtmlTitle.toLowerCase().includes(siteTitle.toLowerCase())
    ? `${indexHtmlTitle} · ${siteTitle}`
    : indexHtmlTitle;
  return layout({ title: finalTitle, description: truncateDescription(description),
    config, path, active: 'docs', extraHead: markdownAlternate, ...canonicalOptions(config), body: wikiShell(config, title, tree, [], article, headings, true),
    jsonLd: collectionEntities({ config, path, name: title, description, order: 'ascending',
      items: sorted.map(d => ({ title: d.title, path: '/docs/' + encodedSlug(d) + '.html' })) }) });
}

function docPager(tree: DocTreeNode[], currentSlug: string): string {
  const docs: DocNote[] = [];
  function visit(node: DocTreeNode) {
    if (node.doc && publicSlug(node.doc) !== 'index') docs.push(node.doc);
    node.children.forEach(visit);
  }
  tree.forEach(visit);
  const i = docs.findIndex(doc => doc.slug === currentSlug);
  if (i < 0 || docs.length < 2) return '';
  const link = (doc: DocNote | undefined, next: boolean) => doc
    ? `<a class="doc-pager__link doc-pager__link--${next ? 'next' : 'prev'}" href="${docHref(doc)}">
        <small>${next ? msg('next') + ' →' : '← ' + msg('previous')}</small><strong>${esc(doc.title)}</strong></a>` : '<span></span>';
  return `<nav class="doc-pager" aria-label="${msg('pager')}">${link(docs[i - 1], false)}${link(docs[i + 1], true)}</nav>`;
}

export function renderDocPage(doc: DocNote, allDocs: DocNote[], config: SiteConfig, opts: DocRenderOptions = {}): string {
  const tree = opts.tree ?? buildDocTree(allDocs, config);
  const branch = treeBranch(tree, doc.slug);
  const isIndex = publicSlug(doc) === 'index';
  const docsTitle = docsTitleOf(config);
  const iso = isoDate(doc);
  const tags = opts.byTag ? tagsForSlug(opts.byTag, doc.slug) : [];
  const path = `/docs/${encodedSlug(doc)}.html`;
  const markdownHref = `/docs/${encodedSlug(doc)}.md`;
  const prose = wikiProse(doc.body_html, doc, allDocs, config);
  const outline = pageOutline(prose);
  const docBody = outline.html.replace(/<div\b[^>]*\sdata-wiki-subpages=["']1["'][^>]*>\s*<\/div>/gi,
    () => subpageCards(branch.at(-1)?.children ?? []));
  const ancestors = branch.slice(0, -1).filter(node => node.doc && publicSlug(node.doc) !== 'index');
  const breadcrumbs = ancestors.map(node => `<a href="${docHref(node.doc!)}">${esc(node.title)}</a> / `).join('');
  const indexLink = path === '/docs/index.html' ? '' : `<a href="${prefix()}/docs/index.html">${esc(docsTitle)}</a> / `;
  const article = `<nav class="crumb" aria-label="${msg('breadcrumbs')}"><a href="${prefix()}/">${msg('home')}</a> /
    ${indexLink}${breadcrumbs}<span class="crumb__cur">${esc(doc.title)}</span></nav>
    <h1 class="wiki-doc-title">${esc(doc.title)}</h1>
    ${doc.summary ? `<p class="wiki-doc-lead">${esc(doc.summary)}</p>` : ''}
    <div class="wiki-meta-row">${statusBadge(doc.doc_status)}${doc.doc_group ? `<span class="tag-inline">${esc(doc.doc_group)}</span>` : ''}
      <time datetime="${esc(iso)}">${esc(iso)}</time><span>${doc.reading_minutes} ${msg('minutes')}</span></div>
    ${renderDocBody(doc, docBody)}
    ${renderRelatedBridge(doc, opts.blogNotes ?? [], 'posts', opts.byTag, opts.linkedSlugs)}
    ${renderInlineSubscribeCard(config, 'wiki')}${docPager(tree, doc.slug)}`;
  const body = `<div class="wiki-progress" role="progressbar" aria-label="${msg('progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
    ${wikiShell(config, docsTitle, tree, branch, article, outline.headings, isIndex)}
    <dialog class="lumio-dialog wiki-lightbox" aria-label="${msg('zoomImage')}"><button type="button" class="icon-btn" data-close-dialog aria-label="${msg('dismiss')}">×</button><img alt=""></dialog>`;

  const noindex = doc.visibility !== 'public' || (doc.seo_indexable ?? 1) === 0;
  const image = doc.cover ? String(doc.cover) : config.site.default_og_image ?? (config.i18n ? '/og-default.png' : `/og/${doc.slug}.png`);
  const datePublished = isoDateTime(doc.published_at ?? doc.created_at ?? doc.updated_at);
  const dateModified = isoDateTime(doc.updated_at ?? datePublished);

  const crumbs: CrumbItem[] = [
    { name: msg('home'), path: '/' },
    ...(indexLink ? [{ name: docsTitle, path: '/docs/index.html' }] : []),
    ...ancestors.map(node => ({ name: node.title, path: '/docs/' + encodedSlug(node.doc!) + '.html' })),
    { name: doc.title },
  ];

  const jsonLd: Record<string, unknown>[] = [];
  if (!noindex) {
    jsonLd.push(
      techArticleEntity({
        note: doc,
        config,
        tags,
        path,
        image,
        datePublished,
        dateModified,
        ...(doc.doc_group ? { section: doc.doc_group } : {}),
      }),
      breadcrumbEntity(config, path, crumbs),
    );
    if (isFaqDoc(doc)) {
      const faqItems = extractFaqItems(doc);
      const faqEntity = faqPageEntity({ config, path, items: faqItems });
      if (faqEntity) jsonLd.push(faqEntity);
    }
  }

  const markdownAlternate = isMarkdownNote(doc)
    ? `<link rel="alternate" type="text/markdown" href="${prefix()}${esc(markdownHref)}" title="${esc(doc.title)} (Markdown)">`
    : '';

  let title = stripTitleEmoji(doc.title);
  const siteTitle = docsSiteTitleOf(config);
  for (const suffix of [stripTitleEmoji(docsTitle), siteTitle]) {
    if (suffix && !title.toLowerCase().includes(suffix.toLowerCase())) {
      title += ` · ${suffix}`;
    }
  }

  return layout({
    title,
    description: truncateDescription(doc.summary ?? ''),
    config,
    noindex,
    body,
    active: 'docs',
    path,
    image,
    jsonLd,
    article: {
      publishedTime: datePublished,
      modifiedTime: dateModified,
      tags,
      author: config.author.name,
    },
    extraHead: markdownAlternate + engagementScript('wiki', doc),
    ...canonicalOptions(config),
  });
}

function renderDocBody(doc: DocNote, html: string): string {
  if (doc.kind === 'canvas') return `<div class="wsa-prose post-prose ob-canvas-host">${html}</div>`;
  if (doc.kind === 'html') return `<div class="wsa-prose post-prose ob-html-host">${html}</div>`;
  return `<div class="wsa-prose post-prose prose hf-prose">${html}</div>`;
}

function isoDateTime(raw: string | null | undefined): string {
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return `${raw}T00:00:00.000Z`;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : raw;
}
