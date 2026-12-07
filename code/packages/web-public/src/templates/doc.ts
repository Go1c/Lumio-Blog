import { msg, prefix, contentLinks } from '../locale-render.js';
import { publicSlug, encodedSlug, docsFolderOf, type NoteRow, type SiteConfig } from '@opennote/core';
import { readFile } from 'node:fs/promises';
import { join, posix } from 'node:path';
import { layout, esc } from './layout.js';
import { isoDate, tagsForSlug, truncateDescription } from '../partials/shared.js';
import { isMarkdownNote } from '../geo-outputs.js';
import {
  breadcrumbEntity,
  collectionEntities,
  faqPageEntity,
  techArticleEntity,
  type CrumbItem,
  type FaqItem,
} from '../partials/jsonld.js';
import { renderEmptyState, renderPageHead } from './lumio-design.js';



/** 独立文档命名空间(/docs/)里的笔记形态;不改 SQLite 表结构,渲染时从 vault frontmatter 补充排序与分组。 */
export type DocNote = NoteRow & {
  doc_order?: number;
  doc_group?: string;
  /** 可选原始 Markdown(用于测试注入或 body_html 缺少 h3 时的 FAQ 提取兜底) */
  raw_markdown?: string;
};

export interface DocRenderOptions {
  byTag?: Map<string, NoteRow[]>;
}

export interface DocGroup {
  name: string;
  docs: DocNote[];
}

export function docsTitleOf(config: SiteConfig): string {
  return config.docs?.title?.trim() || msg('developerDocs');
}

export function docsDescriptionOf(config: SiteConfig): string {
  return config.docs?.description?.trim() || msg('docsDesc');
}

/**
 * 从 Markdown 文件前导 YAML frontmatter 提取 `doc_order` 与 `doc_group`。
 * 不引入额外 YAML 解析依赖,只识别顶层键,容忍引号、行尾注释、CRLF 与 UTF-8 BOM。
 */
export function parseDocFrontmatter(raw: string): { doc_order?: number; doc_group?: string } {
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(raw);
  if (!match?.[1]) return {};

  const out: { doc_order?: number; doc_group?: string } = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line || /^\s/.test(line) || line.startsWith('#')) continue;
    const orderMatch = /^doc_order\s*:\s*["']?(-?\d+)["']?(?:\s+#.*)?\s*$/.exec(line);
    if (orderMatch?.[1]) {
      const parsed = Number.parseInt(orderMatch[1], 10);
      if (Number.isSafeInteger(parsed)) out.doc_order = parsed;
      continue;
    }
    const groupMatch = /^doc_group\s*:\s*(.+?)\s*$/.exec(line);
    if (groupMatch?.[1]) {
      const cleaned = unquoteYamlScalar(groupMatch[1]);
      if (cleaned) out.doc_group = cleaned;
    }
  }
  return out;
}

function unquoteYamlScalar(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'null' || trimmed === '~') return '';
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed.replace(/\s+#.*$/, '').trim();
}

/** 批量从 vault 读取 Doc/ 笔记的 doc_order / doc_group;文件不可读时安全保留原记录。 */
export async function hydrateDocNotes(notes: NoteRow[], vaultPath: string): Promise<DocNote[]> {
  if (!vaultPath) return notes.map((n) => ({ ...n }));
  return Promise.all(
    notes.map(async (note): Promise<DocNote> => {
      if (!note.source_path || !isMarkdownNote(note)) return { ...note };
      try {
        const raw = await readFile(join(vaultPath, note.source_path), 'utf-8');
        const meta = parseDocFrontmatter(raw);
        return {
          ...note,
          ...(meta.doc_order !== undefined ? { doc_order: meta.doc_order } : {}),
          ...(meta.doc_group ? { doc_group: meta.doc_group } : {}),
        };
      } catch {
        return { ...note };
      }
    }),
  );
}

function filenameOf(sourcePath: string): string {
  const normalized = (sourcePath ?? '').replace(/\\/g, '/');
  return normalized.split('/').pop() ?? normalized;
}

/** 按 `doc_order` 升序(未设置排后),再按文件名数字自然序、source_path、slug 稳定排序。 */
export function sortDocNotes(docs: readonly DocNote[]): DocNote[] {
  return [...docs].sort((a, b) => {
    const aOrder =
      typeof a.doc_order === 'number' && Number.isFinite(a.doc_order)
        ? a.doc_order
        : Number.POSITIVE_INFINITY;
    const bOrder =
      typeof b.doc_order === 'number' && Number.isFinite(b.doc_order)
        ? b.doc_order
        : Number.POSITIVE_INFINITY;
    if (aOrder !== bOrder) return aOrder - bOrder;
    const fileCmp = filenameOf(a.source_path).localeCompare(filenameOf(b.source_path), 'en', {
      numeric: true,
    });
    if (fileCmp !== 0) return fileCmp;
    const pathCmp = a.source_path.localeCompare(b.source_path, 'en', { numeric: true });
    if (pathCmp !== 0) return pathCmp;
    return a.slug.localeCompare(b.slug, 'en');
  });
}

function groupDocs(sortedDocs: readonly DocNote[], config: SiteConfig): DocGroup[] {
  if (!sortedDocs.length) return [];
  const docsFolder = docsFolderOf(config);
  const docsTitle = docsTitleOf(config);
  const hasExplicitGroup = sortedDocs.some((d) => Boolean(d.doc_group?.trim()));

  const subfolderOf = (doc: DocNote): string => {
    const norm = doc.source_path.replace(/\\/g, '/').replace(/^\/+/, '');
    const rest = norm.startsWith(`${docsFolder}/`) ? norm.slice(docsFolder.length + 1) : norm;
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

function stripHeadingAnchors(html: string): string {
  return html.replace(
    /<a\b[^>]*\bclass\s*=\s*(?:"[^"]*\bheading-anchor\b[^"]*"|'[^']*\bheading-anchor\b[^']*')[^>]*>[\s\S]*?<\/a>/gi,
    '',
  );
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function htmlToText(html: string): string {
  const withSpaces = html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|blockquote|pre|tr|dt|dd)>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  return decodeHtmlEntities(withSpaces).replace(/\s+/g, ' ').trim();
}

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
  doc: Pick<DocNote, 'source_path'>,
  allDocs: readonly Pick<DocNote, 'slug' | 'url_slug' | 'source_path'>[],
  config: SiteConfig,
): string {
  if (!html || !allDocs.length) return html;

  const docSlugSet = new Set(allDocs.map(publicSlug));
  const pathToSlug = new Map<string, string>();
  for (const d of allDocs) {
    const norm = d.source_path.replace(/\\/g, '/').replace(/^\/+/, '');
    pathToSlug.set(norm, publicSlug(d));
    pathToSlug.set(norm.toLowerCase(), publicSlug(d));
  }

  const blogHosts = new Set(KNOWN_BLOG_HOSTS);
  try {
    const host = new URL(config.site.url).hostname.toLowerCase();
    if (host) blogHosts.add(host);
  } catch {
    // ignore invalid url
  }

  const docDir = posix.dirname(doc.source_path.replace(/\\/g, '/').replace(/^\/+/, ''));

  const resolveHref = (rawHref: string): string | null => {
    const trimmed = rawHref.trim();
    if (!trimmed || trimmed.startsWith('#') || /^(?:mailto|tel|javascript|data):/i.test(trimmed)) {
      return null;
    }
    const hashIdx = trimmed.indexOf('#');
    const withoutHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
    const hashPart = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';
    const queryIdx = withoutHash.indexOf('?');
    const pathPart = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;

    // 1. /posts/<doc-slug>.html (wikilink)
    const localPostMatch = /^\/posts\/([^/]+)\.html$/i.exec(pathPart);
    if (localPostMatch?.[1]) {
      const slug = safeDecode(localPostMatch[1]);
      if (docSlugSet.has(slug)) {
        return `/docs/${encodeURIComponent(slug)}.html${hashPart}`;
      }
      return null;
    }

    // 2. https://blog.(lumiogames.cn|lumio.games|<current>)/posts/<doc-slug>.html
    if (/^https?:\/\//i.test(pathPart)) {
      try {
        const u = new URL(pathPart);
        if (blogHosts.has(u.hostname.toLowerCase())) {
          const mirrorPost = /^\/posts\/([^/]+)\.html$/i.exec(u.pathname);
          if (mirrorPost?.[1]) {
            const slug = safeDecode(mirrorPost[1]);
            if (docSlugSet.has(slug)) {
              return `/docs/${encodeURIComponent(slug)}.html${hashPart}`;
            }
          }
        }
      } catch {
        return null;
      }
      return null;
    }

    // 3. 相对 .md 链接(例如 02-publishing-guide.md / ./03-sdk-reference.md / ../Sub/a.md)
    if (!pathPart.startsWith('/') && !pathPart.startsWith('//') && /\.md$/i.test(pathPart)) {
      const decodedPath = safeDecode(pathPart);
      const joined = docDir === '.' ? decodedPath : `${docDir}/${decodedPath}`;
      const normalized = posix.normalize(joined).replace(/^\/+/, '');
      const targetSlug = pathToSlug.get(normalized) ?? pathToSlug.get(normalized.toLowerCase());
      if (targetSlug) {
        return `/docs/${encodeURIComponent(targetSlug)}.html${hashPart}`;
      }
    }

    return null;
  };

  return html.replace(
    /(<a\b[^>]*?\bhref=)(?:"([^"]*)"|'([^']*)')([^>]*>)/gi,
    (full, prefix: string, dq: string | undefined, sq: string | undefined, suffix: string) => {
      const quote = dq !== undefined ? '"' : "'";
      const rawHref = dq ?? sq ?? '';
      const rewritten = resolveHref(rawHref);
      if (!rewritten) return full;
      return `${prefix}${quote}${esc(rewritten)}${quote}${suffix}`;
    },
  );
}

/**
 * `/docs/index.html` — 开发者文档总览页。
 * 按 `doc_order` 升序(再按文件名)展示分组卡片清单,输出 `CollectionPage` + `ItemList` JSON-LD。
 */
export function renderDocsIndex(docs: DocNote[], config: SiteConfig): string {
  const sorted = sortDocNotes(docs);
  const groups = groupDocs(sorted, config);
  const docsTitle = docsTitleOf(config);
  const docsDesc = docsDescriptionOf(config);
  const DOCS_INDEX_PATH = '/docs/index.html';

  const jsonLd = collectionEntities({
    config,
    path: DOCS_INDEX_PATH,
    name: `${docsTitle} · ${config.site.title}`,
    description: docsDesc,
    order: 'ascending',
    items: sorted.map((d) => ({ title: d.title, path: `/docs/${encodedSlug(d)}.html` })),
  });

  if (sorted.length === 0) {
    const body = `
    ${renderPageHead('Developer Docs', docsTitle, docsDesc)}
    <main class="page">
      ${renderEmptyState(
        msg('noDocs'),
        `${msg('publishDocs', docsFolderOf(config))}`,
      )}
    </main>`;
    return layout({
      title: `${docsTitle} · ${config.site.title}`,
      description: truncateDescription(docsDesc),
      config,
      body,
      active: 'docs',
      path: DOCS_INDEX_PATH,
      jsonLd,
    });
  }

  let seq = 0;
  const sectionsHtml = groups
    .map((group) => {
      const cards = group.docs
        .map((doc) => {
          seq += 1;
          const num = String(doc.doc_order ?? seq).padStart(2, '0');
          const summary =
            doc.summary?.trim() ||
            doc.body_text.trim().slice(0, 120) ||
            msg('readGuide');
          const date = isoDate(doc);
          const mdBadge = isMarkdownNote(doc)
            ? `<a class="doc-card__md" href="${prefix()}/docs/${esc(encodedSlug(doc))}.md" title="${msg('viewMarkdown')}">.md</a>`
            : '';
          return `
            <article class="doc-card">
              <div class="doc-card__top">
                <span class="doc-card__num">${esc(num)}</span>
                <span class="tag-inline">${esc(group.name)}</span>
                ${mdBadge}
              </div>
              <h3 class="doc-card__title"><a href="${prefix()}/docs/${esc(encodedSlug(doc))}.html">${esc(doc.title)}</a></h3>
              <p class="doc-card__desc">${esc(summary)}</p>
              <div class="doc-card__foot">
                <span class="doc-card__meta">
                  <time datetime="${esc(date)}">${esc(date)}</time>
                  <span aria-hidden="true">·</span>
                  <span>${doc.reading_minutes} ${msg('minutes')}</span>
                </span>
                <a class="doc-card__go" href="${prefix()}/docs/${esc(encodedSlug(doc))}.html">${msg('readDoc')} →</a>
              </div>
            </article>`;
        })
        .join('');
      return `
        <section class="doc-group">
          <h2 class="section-title">${esc(group.name)}</h2>
          <div class="doc-cards">${cards}</div>
        </section>`;
    })
    .join('');

  const body = `
    ${renderPageHead('Developer Docs', docsTitle, docsDesc)}
    <main class="page doc-index">
      <div class="doc-index__bar">
        <span class="doc-index__count">${msg('docCount', `<b>${sorted.length}</b>`)}</span>
        <span class="doc-index__hint">${msg('agentDocs')} <code>.md</code> ${msg('agentIndex')} <a href="${prefix()}/llms.txt">${prefix()}/llms.txt</a></span>
      </div>
      ${sectionsHtml}
    </main>`;

  return layout({
    title: `${docsTitle} · ${config.site.title}`,
    description: truncateDescription(docsDesc),
    config,
    body,
    active: 'docs',
    path: DOCS_INDEX_PATH,
    jsonLd,
  });
}

/**
 * `/docs/<slug>.html` — 单篇开发者文档页。
 * 复用 `.post-prose` / TOC / 代码高亮 / 灯箱样式;
 * 左栏展示「开发者文档目录树」(替代博客推广栏),面包屑为 `首页 / 开发者文档 / <title>`,
 * 输出 `TechArticle` JSON-LD(对 FAQ 页额外输出 `FAQPage`)与 `.md` alternate link。
 */
export function renderDocPage(
  doc: DocNote,
  allDocs: DocNote[],
  config: SiteConfig,
  opts: DocRenderOptions = {},
): string {
  const sortedDocs = sortDocNotes(allDocs);
  const groups = groupDocs(sortedDocs, config);
  const docsTitle = docsTitleOf(config);
  const iso = isoDate(doc);
  const tags = opts.byTag ? tagsForSlug(opts.byTag, doc.slug) : [];
  const path = `/docs/${encodedSlug(doc)}.html`;

  const rewrittenBody = contentLinks(rewriteDocLinks(doc.body_html, doc, sortedDocs, config));
  const outline = extractOutline(rewrittenBody);
  const outlineHtml = outline.length
    ? outline
        .map(
          (h) =>
            `<a class="toc__link${h.level === 3 ? ' toc__link--sub' : ''}" href="#${esc(h.id)}">${esc(h.text)}</a>`,
        )
        .join('')
    : '';

  const navTreeHtml = groups
    .map((group) => {
      const links = group.docs
        .map((item) => {
          const isCurrent = item.slug === doc.slug;
          return `<li><a class="doc-nav__link${isCurrent ? ' is-active' : ''}" href="${prefix()}/docs/${esc(encodedSlug(item))}.html"${isCurrent ? ' aria-current="page"' : ''}>${esc(item.title)}</a></li>`;
        })
        .join('');
      return `
        <div class="doc-nav__group">
          <div class="doc-nav__group-title">${esc(group.name)}</div>
          <ul class="doc-nav__list">${links}</ul>
        </div>`;
    })
    .join('');

  const curIdx = sortedDocs.findIndex((d) => d.slug === doc.slug);
  const prevDoc = curIdx > 0 ? sortedDocs[curIdx - 1] : undefined;
  const nextDoc = curIdx >= 0 && curIdx < sortedDocs.length - 1 ? sortedDocs[curIdx + 1] : undefined;
  const pagerHtml =
    prevDoc || nextDoc
      ? `<nav class="doc-pager" aria-label="${msg('pager')}">
          ${
            prevDoc
              ? `<a class="doc-pager__link doc-pager__link--prev" href="${prefix()}/docs/${esc(encodedSlug(prevDoc))}.html">
                  <span class="doc-pager__label">← ${msg('previous')}</span>
                  <span class="doc-pager__title">${esc(prevDoc.title)}</span>
                </a>`
              : '<span></span>'
          }
          ${
            nextDoc
              ? `<a class="doc-pager__link doc-pager__link--next" href="${prefix()}/docs/${esc(encodedSlug(nextDoc))}.html">
                  <span class="doc-pager__label">${msg('next')} →</span>
                  <span class="doc-pager__title">${esc(nextDoc.title)}</span>
                </a>`
              : ''
          }
        </nav>`
      : '';

  const markdownHref = `/docs/${encodedSlug(doc)}.md`;
  const markdownLinkHtml = isMarkdownNote(doc)
    ? `<a class="doc-meta__md" href="${prefix()}${esc(markdownHref)}" title="${msg('downloadMarkdown')}">${msg('rawMarkdown')}</a>`
    : '';

  const docBody = renderDocBody(doc, rewrittenBody);

  const body = `
    <div class="wsa-post lumio-post lumio-doc">
      <div class="wsa-progress lumio-post__progress" role="progressbar" aria-label="${msg('progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="wsa-progress__bar" id="wsa-progress-bar" aria-hidden="true"></div>
      </div>

      <main class="page post-page doc-page">
        <nav class="crumb" aria-label="${msg('breadcrumbs')}">
          <a href="${prefix()}/">${msg('home')}</a>
          <span class="crumb__sep">/</span>
          <a href="${prefix()}/docs/index.html">${esc(docsTitle)}</a>
          <span class="crumb__sep">/</span>
          <span class="crumb__cur">${esc(doc.title)}</span>
        </nav>

        <div class="layout layout--post layout--docs">
          <aside class="doc-nav" aria-label="${msg('docNav')}">
            <div class="side-card doc-nav__card">
              <div class="side-card__title"><a class="doc-nav__home" href="${prefix()}/docs/index.html">${esc(docsTitle)}</a></div>
              <nav class="doc-nav__tree" aria-label="${msg('tree')}">${navTreeHtml}</nav>
            </div>
          </aside>

          <article class="post-article doc-article">
            ${doc.doc_group ? `<div class="post-tags"><span class="tag-inline">${esc(doc.doc_group)}</span></div>` : ''}
            <h1 class="post-title">${esc(doc.title)}</h1>
            <div class="post-meta">
              <span class="m">${calendarIcon()}<time datetime="${esc(iso)}">${esc(iso)}</time></span>
              <span class="m">${clockIcon()}${doc.reading_minutes} ${msg('minutes')}</span>
              ${markdownLinkHtml}
            </div>

            ${docBody}
            ${pagerHtml}
          </article>

          <aside class="post-rail doc-rail" aria-label="${msg('pageInfo')}">
            ${
              outlineHtml
                ? `<section class="side-card toc">
                    <div class="side-card__title">${msg('onThisPage')}</div>
                    <nav class="toc__list" id="toc">${outlineHtml}</nav>
                  </section>`
                : ''
            }
          </aside>
        </div>
      </main>
    </div>
    <script>
      (function(){
        var bar = document.getElementById('wsa-progress-bar');
        if (!bar) return;
        function update(){
          var d = document.documentElement;
          var h = d.scrollHeight - d.clientHeight;
          if (h <= 0) { bar.style.width = '0%'; return; }
          var p = Math.max(0, Math.min(100, (window.scrollY / h) * 100));
          bar.style.width = p.toFixed(2) + '%';
          bar.parentElement && bar.parentElement.setAttribute('aria-valuenow', String(Math.round(p)));
        }
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
      })();
    </script>
    <script>
      (function(){
        var links = Array.prototype.slice.call(document.querySelectorAll('.toc__link'));
        if (!links.length) return;
        var heads = links.map(function(link){ return document.querySelector(link.getAttribute('href') || ''); });
        function spy(){
          var active = 0;
          heads.forEach(function(head, i){
            if (head && head.getBoundingClientRect().top < 120) active = i;
          });
          links.forEach(function(link, i){ link.classList.toggle('is-active', i === active); });
        }
        links.forEach(function(link){
          link.addEventListener('click', function(event){
            var target = document.querySelector(link.getAttribute('href') || '');
            if (!target) return;
            event.preventDefault();
            window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 24, behavior: 'smooth' });
          });
        });
        window.addEventListener('scroll', spy, { passive: true });
        spy();
      })();
    </script>
    <script>
      (function(){
        var prose = document.querySelector('.post-prose');
        if (!prose) return;
        var overlay = null, picture = null, closer = null, lastFocus = null;
        function ensure(){
          if (overlay) return;
          overlay = document.createElement('div');
          overlay.className = 'img-lightbox';
          overlay.setAttribute('role', 'dialog');
          overlay.setAttribute('aria-modal', 'true');
          overlay.setAttribute('aria-label', '${msg('zoomImage')}');
          overlay.innerHTML =
            '<button type="button" class="img-lightbox__close" aria-label="${msg('dismiss')}"></button>' +
            '<img class="img-lightbox__img" alt="">';
          picture = overlay.querySelector('.img-lightbox__img');
          picture.draggable = false;
          closer = overlay.querySelector('.img-lightbox__close');
          overlay.addEventListener('click', function(ev){
            if (ev.target === overlay || ev.target === picture || ev.target === closer) close();
          });
          document.body.appendChild(overlay);
        }
        function open(src, alt){
          ensure();
          lastFocus = document.activeElement;
          picture.src = src;
          picture.alt = alt || '${msg('docImage')}';
          overlay.classList.add('is-open');
          document.body.classList.add('img-lightbox-open');
          closer.focus();
        }
        function close(){
          if (!overlay || !overlay.classList.contains('is-open')) return;
          overlay.classList.remove('is-open');
          document.body.classList.remove('img-lightbox-open');
          picture.removeAttribute('src');
          if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
        }
        prose.addEventListener('click', function(ev){
          var node = ev.target;
          if (!node || node.tagName !== 'IMG') return;
          var src = node.currentSrc || node.getAttribute('src');
          if (!src) return;
          ev.preventDefault();
          ev.stopPropagation();
          open(src, node.getAttribute('alt') || '');
        }, true);
        document.addEventListener('keydown', function(ev){
          if (ev.key === 'Escape') close();
        });
      })();
    </script>`;

  const noindex = doc.visibility !== 'public' || (doc.seo_indexable ?? 1) === 0;
  const image = doc.cover ? String(doc.cover) : config.site.default_og_image ?? (config.i18n ? '/og-default.png' : `/og/${doc.slug}.png`);
  const datePublished = isoDateTime(doc.published_at ?? doc.created_at ?? doc.updated_at);
  const dateModified = isoDateTime(doc.updated_at ?? datePublished);

  const crumbs: CrumbItem[] = [
    { name: msg('home'), path: '/' },
    { name: docsTitle, path: '/docs/index.html' },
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

  return layout({
    title: `${doc.title} · ${docsTitle} · ${config.site.title}`,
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
    extraHead: markdownAlternate,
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

function calendarIcon(): string {
  return '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2.5" y="3.5" width="11" height="10" rx="1.5"></rect><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" stroke-linecap="round"></path></svg>';
}

function clockIcon(): string {
  return '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="5.5"></circle><path d="M8 5v3l2 1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
}

interface OutlineEntry {
  level: 2 | 3;
  id: string;
  text: string;
}

function extractOutline(html: string): OutlineEntry[] {
  const out: OutlineEntry[] = [];
  const re = /<h([23])(?:\s+[^>]*?id=(?:"([^"]*)"|'([^']*)'))?[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const level = (m[1] === '3' ? 3 : 2) as 2 | 3;
    const id = (m[2] ?? m[3] ?? '').trim();
    const text = htmlToText(stripHeadingAnchors(m[4] ?? ''));
    if (!id || !text) continue;
    out.push({ level, id, text });
  }
  return out.slice(0, 20);
}

/** 开发者文档索引页与详情页专用样式,复用 Lumio token 与 .post-prose / .toc 体系。 */
export const DOC_CSS = `
/* ====================================================================== */
/* Developer Docs (/docs/)                                                 */
/* ====================================================================== */
.doc-index__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
  padding: 12px 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm, 10px);
  background: var(--card);
  font-size: 13px;
  color: var(--muted);
}
.doc-index__count b { color: var(--ink); font-family: var(--mono); }
.doc-index__hint code {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 12px;
  padding: 1px 6px;
  border-radius: 5px;
  background: #EEF1FB;
  color: var(--primary-d);
}
.doc-index__hint a { color: var(--primary-d); font-weight: 600; text-decoration: none; }
.doc-index__hint a:hover { text-decoration: underline; }

.doc-group { margin-bottom: 28px; }
.doc-group:last-child { margin-bottom: 0; }
.doc-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.doc-card {
  display: flex;
  flex-direction: column;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--card);
  transition: transform .16s, box-shadow .16s, border-color .16s;
}
.doc-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-pop);
  border-color: #D4DCF5;
}
.doc-card__top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.doc-card__num {
  font-family: var(--mono);
  font-size: 11.5px;
  font-weight: 800;
  color: var(--primary-d);
  background: var(--accent-soft);
  padding: 2px 8px;
  border-radius: 7px;
}
.doc-card__md {
  margin-left: auto;
  font-family: var(--mono);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
  text-decoration: none;
  padding: 2px 8px;
  border-radius: 7px;
  border: 1px solid var(--line);
}
.doc-card__md:hover { color: var(--primary-d); border-color: #C9D3F5; text-decoration: none; }
.doc-card__title {
  font-family: var(--font-zh);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.35;
  margin: 0 0 8px;
}
.doc-card__title a { color: var(--ink); text-decoration: none; }
.doc-card__title a:hover { color: var(--primary-d); }
.doc-card__desc {
  font-family: var(--font-zh);
  font-size: 13.5px;
  color: var(--muted);
  line-height: 1.65;
  margin: 0 0 16px;
  flex: 1;
}
.doc-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  font-size: 12.5px;
}
.doc-card__meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--faint);
  font-family: var(--font);
}
.doc-card__go {
  font-family: var(--font-zh);
  font-weight: 700;
  color: var(--primary-d);
  text-decoration: none;
  white-space: nowrap;
}
.doc-card__go:hover { text-decoration: underline; }

/* —— 文档详情页三栏:左目录树 / 中正文 / 右本页 TOC —— */
.shell:has(.layout--docs) { max-width: 1400px; }
.layout.layout--docs {
  grid-template-columns: 244px minmax(0, 1fr) 240px;
  gap: 32px;
  align-items: start;
}
.layout--docs .doc-article { min-width: 0; max-width: 780px; margin: 0 auto; width: 100%; }
.doc-nav { position: sticky; top: 22px; min-width: 0; }
.doc-nav__card { padding: 18px 14px 14px; }
.doc-nav__home { color: inherit; text-decoration: none; }
.doc-nav__home:hover { color: var(--primary-d); }
.doc-nav__tree { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; }
.doc-nav__group-title {
  font-family: var(--font-zh);
  font-size: 11.5px;
  font-weight: 700;
  color: var(--faint);
  letter-spacing: .04em;
  padding: 0 8px;
  margin-bottom: 4px;
}
.doc-nav__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.doc-nav__link {
  display: block;
  padding: 7px 10px;
  border-radius: 8px;
  border-left: 2px solid transparent;
  font-family: var(--font-zh);
  font-size: 13px;
  line-height: 1.45;
  color: var(--muted);
  text-decoration: none;
  transition: .15s;
}
.doc-nav__link:hover { color: var(--primary-d); background: #F4F6FE; text-decoration: none; }
.doc-nav__link.is-active {
  color: var(--primary-d);
  font-weight: 700;
  background: #EEF1FE;
  border-left-color: var(--primary);
}
.doc-meta__md {
  margin-left: auto;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--primary-d);
  text-decoration: none;
  padding: 3px 10px;
  border-radius: 8px;
  border: 1px solid #C9D3F5;
  background: #F3F6FF;
}
.doc-meta__md:hover { background: var(--primary); color: #fff; border-color: transparent; text-decoration: none; }

.doc-pager {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 32px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}
.doc-pager__link {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm, 10px);
  background: var(--card);
  text-decoration: none;
  transition: border-color .15s, transform .15s;
}
.doc-pager__link:hover { border-color: #C9D3F5; transform: translateY(-2px); text-decoration: none; }
.doc-pager__link--next { text-align: right; }
.doc-pager__label { font-size: 12px; font-weight: 600; color: var(--faint); }
.doc-pager__title { font-family: var(--font-zh); font-size: 14px; font-weight: 700; color: var(--ink); }
.doc-pager__link:hover .doc-pager__title { color: var(--primary-d); }

@media (max-width: 1179.98px) {
  .layout.layout--docs { grid-template-columns: 224px minmax(0, 1fr); gap: 28px; }
  .layout--docs > .doc-rail { display: none; }
}
@media (max-width: 900px) {
  .layout.layout--docs { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .doc-nav { position: static; }
  .doc-cards { grid-template-columns: 1fr; }
  .doc-pager { grid-template-columns: 1fr; }
  .doc-pager__link--next { text-align: left; }
}
`;
