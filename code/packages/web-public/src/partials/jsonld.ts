import { translator } from '@opennote/ui/ssg';
import { wikiOrigin } from '../docs-settings.js';
import { encodedSlug, localePath, platformLinks, GLOBAL_PLATFORM, type NoteRow, type SiteConfig } from '@opennote/core';

/**
 * schema.org 实体构造器。
 *
 * 所有节点用稳定 `@id` 串联(`<site>/#person`、`<site>/posts/<slug>.html#article`),
 * 跨页面指向同一实体。被引用的节点都在本页内联完整定义,不留悬空 `@id`。
 */

const CONTEXT = 'https://schema.org';
/** 站点根 URL,去掉尾部斜杠 */
export function siteBase(config: SiteConfig): string {
  return (config.site.url ?? '').trim().replace(/\/+$/, '') + localePath(config, '');
}

/** 站内路径 → 绝对 URL */
export function absoluteUrl(config: SiteConfig, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = path.startsWith('/docs/') ? wikiOrigin(config) : undefined;
  const base = origin ? origin + localePath(config, '') : siteBase(config);
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function personId(config: SiteConfig): string {
  return `${siteBase(config)}/#person`;
}

export function organizationId(config?: SiteConfig): string {
  return `${platformLinks(config).platform}/#organization`;
}

export function websiteId(config: SiteConfig): string {
  return `${siteBase(config)}/#website`;
}

/** 作者 Person 节点。带 @id,可被 BlogPosting.author 直接内联复用。 */
export function personNode(config: SiteConfig): Record<string, unknown> {
  const node: Record<string, unknown> = {
    '@type': 'Person',
    '@id': personId(config),
    name: config.author.name,
    url: absoluteUrl(config, '/about.html'),
  };
  const bio = config.author.bio ?? config.author.bio_md;
  if (bio) node.description = bio;
  if (config.author.avatar) node.image = new URL(config.author.avatar, config.site.url).href;
  const sameAs = (config.author.social ?? []).map((s) => s.url).filter(Boolean);
  if (sameAs.length) node.sameAs = sameAs;
  return node;
}

/** 站点 Organization 节点,与主站共用同一个 @id。 */
export function organizationNode(config: SiteConfig): Record<string, unknown> {
  const node: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': organizationId(config),
    name: 'Lumio Games',
    alternateName: translator(config.site.language)('brandAlias'),
    url: `${platformLinks(config).platform}/`,
    description: translator(config.site.language)('platformDescription'),
    sameAs: [...(config.i18n ? [platformLinks(config).community].filter(Boolean) : [GLOBAL_PLATFORM + '/']),
      'https://github.com/LumioGames', 'https://space.bilibili.com/354315184'],
    inLanguage: config.site.language ?? 'zh-CN',
  };
  if (config.author.avatar) {
    node.logo = { '@type': 'ImageObject', url: new URL(config.author.avatar, config.site.url).href };
  }
  return node;
}

/** 首页 Organization 顶层实体(带 @context,与主站为同一个实体) */
export function organizationEntity(config: SiteConfig): Record<string, unknown> {
  return { '@context': CONTEXT, ...organizationNode(config) };
}

/** WebSite 节点(精简版,供 isPartOf 引用) */
export function websiteRefNode(config: SiteConfig): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': websiteId(config),
    name: config.site.title,
    url: `${siteBase(config)}/`,
  };
}

/** 首页 WebSite,带站内搜索的 SearchAction */
export function websiteNode(config: SiteConfig): Record<string, unknown> {
  const base = siteBase(config);
  const node: Record<string, unknown> = {
    '@context': CONTEXT,
    '@type': 'WebSite',
    '@id': websiteId(config),
    url: `${base}/`,
    name: config.site.title,
    inLanguage: config.site.language ?? 'zh-CN',
    publisher: { '@id': organizationId(config) },
  };
  if (config.site.description) node.description = config.site.description;
  node.potentialAction = {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${base}/search/index.html?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  };
  return node;
}

/** 首页作者 Person(顶层实体,带 @context) */
export function authorEntity(config: SiteConfig): Record<string, unknown> {
  return { '@context': CONTEXT, ...personNode(config) };
}

export interface BlogPostingInput {
  note: NoteRow;
  config: SiteConfig;
  tags: string[];
  /** 已解析好的分享图(相对路径或绝对 URL) */
  image?: string | null;
  /** ISO 8601 发布时间 */
  datePublished: string;
  /** ISO 8601 更新时间 */
  dateModified: string;
}

export function blogPostingEntity(input: BlogPostingInput): Record<string, unknown> {
  const { note, config, tags } = input;
  const pageUrl = absoluteUrl(config, `/posts/${encodedSlug(note)}.html`);
  const node: Record<string, unknown> = {
    '@context': CONTEXT,
    '@type': 'BlogPosting',
    '@id': `${pageUrl}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    headline: note.title,
    url: pageUrl,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: personNode(config),
    publisher: organizationNode(config),
    inLanguage: config.site.language ?? 'zh-CN',
    isPartOf: websiteRefNode(config),
  };
  if (note.summary) node.description = note.summary;
  if (input.image) node.image = [new URL(input.image, config.site.url).href];
  if (tags.length) node.keywords = tags;
  if (note.word_count > 0) node.wordCount = note.word_count;
  return node;
}

export interface TechArticleInput {
  note: NoteRow;
  config: SiteConfig;
  tags: string[];
  /** 页面路径,默认 /docs/<slug>.html */
  path?: string;
  /** 已解析好的分享图(相对路径或绝对 URL) */
  image?: string | null;
  /** ISO 8601 发布时间 */
  datePublished: string;
  /** ISO 8601 更新时间 */
  dateModified: string;
  /** 可选文档分组/章节名 */
  section?: string;
}

/** 技术文档实体(schema.org TechArticle),复用共享的 Lumio Games Organization 与 WebSite 引用。 */
export function techArticleEntity(input: TechArticleInput): Record<string, unknown> {
  const { note, config, tags } = input;
  const pagePath = input.path ?? `/docs/${encodedSlug(note)}.html`;
  const pageUrl = absoluteUrl(config, pagePath);
  const node: Record<string, unknown> = {
    '@context': CONTEXT,
    '@type': 'TechArticle',
    '@id': `${pageUrl}#tech-article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    headline: note.title,
    url: pageUrl,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: personNode(config),
    publisher: organizationNode(config),
    inLanguage: config.site.language ?? 'zh-CN',
    isPartOf: websiteRefNode(config),
  };
  if (note.summary) node.description = note.summary;
  if (input.image) node.image = [new URL(input.image, config.site.url).href];
  if (tags.length) node.keywords = tags;
  if (input.section) node.articleSection = input.section;
  if (note.word_count > 0) node.wordCount = note.word_count;
  return node;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqPageInput {
  config: SiteConfig;
  /** 页面路径,例如 /docs/lumio-faq.html */
  path: string;
  items: FaqItem[];
}

/** FAQPage 实体(schema.org FAQPage);没有有效问答对时返回 null,避免输出空 mainEntity。 */
export function faqPageEntity(input: FaqPageInput): Record<string, unknown> | null {
  const valid = input.items
    .map((item) => ({
      question: item.question.trim(),
      answer: item.answer.trim(),
    }))
    .filter((item) => item.question.length > 0 && item.answer.length > 0);
  if (!valid.length) return null;

  const pageUrl = absoluteUrl(input.config, input.path);
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    url: pageUrl,
    inLanguage: input.config.site.language ?? 'zh-CN',
    mainEntity: valid.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export interface CrumbItem {
  name: string;
  /** 末级(当前页)不带 path */
  path?: string;
}

/**
 * BreadcrumbList。必须与页面上可见的 `<nav class="crumb">` 层级逐级一致。
 * 末级按 Google 建议只给 name,不给 item。
 */
export function breadcrumbEntity(
  config: SiteConfig,
  pagePath: string,
  crumbs: CrumbItem[],
): Record<string, unknown> {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    inLanguage: config.site.language ?? 'zh-CN',
    '@id': `${absoluteUrl(config, pagePath)}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => {
      const item: Record<string, unknown> = {
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
      };
      if (crumb.path) item.item = absoluteUrl(config, crumb.path);
      return item;
    }),
  };
}

export interface CollectionInput {
  config: SiteConfig;
  /** 页面路径,例如 /articles/index.html */
  path: string;
  name: string;
  description: string;
  items: Array<{ title: string; path: string }>;
  /** 列表排序方向,默认 descending(按时间倒序);有序文档索引传 ascending */
  order?: 'ascending' | 'descending';
}

/** CollectionPage + ItemList 一对,ItemList 由 CollectionPage.mainEntity 指过去 */
export function collectionEntities(input: CollectionInput): Record<string, unknown>[] {
  const { config } = input;
  const pageUrl = absoluteUrl(config, input.path);
  const listId = `${pageUrl}#list`;
  const listOrder =
    input.order === 'ascending'
      ? 'https://schema.org/ItemListOrderAscending'
      : 'https://schema.org/ItemListOrderDescending';
  const list: Record<string, unknown> = {
    '@context': CONTEXT,
    '@type': 'ItemList',
    '@id': listId,
    name: input.name,
    numberOfItems: input.items.length,
    itemListOrder: listOrder,
    itemListElement: input.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.title,
      url: absoluteUrl(config, item.path),
    })),
  };
  const page: Record<string, unknown> = {
    '@context': CONTEXT,
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#collection`,
    url: pageUrl,
    name: input.name,
    description: input.description,
    inLanguage: config.site.language ?? 'zh-CN',
    isPartOf: websiteRefNode(config),
    mainEntity: { '@id': listId },
  };
  return [page, list];
}
