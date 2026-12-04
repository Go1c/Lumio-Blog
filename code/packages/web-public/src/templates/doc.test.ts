import type { NoteRow, SiteConfig } from '@opennote/core';
import { describe, expect, it } from 'vitest';
import {
  extractFaqItems,
  isFaqDoc,
  parseDocFrontmatter,
  renderDocPage,
  renderDocsIndex,
  rewriteDocLinks,
  sortDocNotes,
  type DocNote,
} from './doc.js';

const config: SiteConfig = {
  site: {
    title: 'Lumio Blog',
    url: 'https://blog.lumiogames.cn',
    description: 'Lumio notes',
    language: 'zh-CN',
  },
  author: {
    name: 'Lumio',
    bio: 'Games, tools, engineering notes.',
  },
  seo: {
    hreflang: {
      'zh-CN': 'https://blog.lumiogames.cn',
      zh: 'https://blog.lumio.games',
      'x-default': 'https://blog.lumio.games',
    },
  },
  paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
};

function docNote(overrides: Partial<DocNote> = {}): DocNote {
  const now = '2026-12-04T00:00:00.000Z';
  return {
    slug: 'lumio-quickstart',
    title: '快速开始',
    summary: '快速上手 Lumio Games 开发与发布。',
    body_html:
      '<h2 id="setup">环境准备<a class="heading-anchor" aria-hidden="true" tabindex="-1" href="#setup">#</a></h2><p>安装 Node 26。</p>',
    body_text: '安装 Node 26。',
    visibility: 'public',
    searchable: 1,
    seo_indexable: 1,
    rss_includable: 0,
    featured_on_home: 0,
    short_id: null,
    source_path: 'Doc/LumioGames/01-quickstart.md',
    created_at: now,
    updated_at: now,
    published_at: now,
    scheduled_at: null,
    word_count: 800,
    reading_minutes: 3,
    cover: null,
    hash: 'hash',
    kind: 'markdown',
    ...overrides,
  };
}

function extractJsonLd(html: string): Record<string, unknown>[] {
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  const out: Record<string, unknown>[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    out.push(JSON.parse(m[1]!) as Record<string, unknown>);
  }
  return out;
}

describe('parseDocFrontmatter', () => {
  it('extracts integer doc_order and quoted/unquoted doc_group from YAML frontmatter', () => {
    const raw = `\uFEFF---\r\ntitle: "Quickstart"\r\ndoc_group: 入门指南 # comment\r\ndoc_order: 1\r\n---\r\n# Body`;
    expect(parseDocFrontmatter(raw)).toEqual({ doc_order: 1, doc_group: '入门指南' });

    expect(parseDocFrontmatter('---\ndoc_group: "SDK 参考"\ndoc_order: "3"\n---\n')).toEqual({
      doc_order: 3,
      doc_group: 'SDK 参考',
    });

    expect(parseDocFrontmatter('# No frontmatter')).toEqual({});
  });
});

describe('sortDocNotes', () => {
  it('sorts by doc_order asc first, then filename natural order', () => {
    const docs = [
      docNote({ slug: 'unordered-10', source_path: 'Doc/10-z.md' }),
      docNote({ slug: 'unordered-2', source_path: 'Doc/02-b.md' }),
      docNote({ slug: 'order-3', source_path: 'Doc/99-c.md', doc_order: 3 }),
      docNote({ slug: 'order-1', source_path: 'Doc/05-a.md', doc_order: 1 }),
    ];

    expect(sortDocNotes(docs).map((d) => d.slug)).toEqual([
      'order-1',
      'order-3',
      'unordered-2',
      'unordered-10',
    ]);
  });
});

describe('renderDocsIndex', () => {
  it('renders ordered groups, /docs/<slug>.html|.md links, and ascending CollectionPage JSON-LD', () => {
    const docs = [
      docNote({
        slug: 'lumio-sdk-reference',
        title: '@lumiogames/sdk 开发参考',
        source_path: 'Doc/LumioGames/03-sdk-reference.md',
        doc_group: 'SDK 参考',
        doc_order: 3,
      }),
      docNote({
        slug: 'lumio-quickstart',
        title: '快速开始',
        source_path: 'Doc/LumioGames/01-quickstart.md',
        doc_group: '入门指南',
        doc_order: 1,
      }),
    ];

    const html = renderDocsIndex(docs, config);

    expect((html.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    expect(html).toContain('<link rel="canonical" href="https://blog.lumiogames.cn/docs/index.html">');
    expect(html).toContain('aria-current="page">文档</a>');
    expect(html.indexOf('快速开始')).toBeLessThan(html.indexOf('@lumiogames/sdk 开发参考'));
    expect(html).toContain('href="/docs/lumio-quickstart.html"');
    expect(html).toContain('href="/docs/lumio-quickstart.md"');
    expect(html).toContain('href="/docs/lumio-sdk-reference.html"');

    const entities = extractJsonLd(html);
    expect(entities.map((e) => e['@type'])).toEqual(['CollectionPage', 'ItemList']);
    const list = entities[1]!;
    expect(list.itemListOrder).toBe('https://schema.org/ItemListOrderAscending');
    expect((list.itemListElement as Array<{ url: string }>).map((i) => i.url)).toEqual([
      'https://blog.lumiogames.cn/docs/lumio-quickstart.html',
      'https://blog.lumiogames.cn/docs/lumio-sdk-reference.html',
    ]);
  });

  it('renders a clean empty state when there are no docs', () => {
    const html = renderDocsIndex([], config);
    expect(html).toContain('暂无公开文档');
    expect(html).toContain('class="home-empty"');
    expect((html.match(/<h1[\s>]/g) ?? []).length).toBe(1);
  });
});

describe('renderDocPage', () => {
  const quickstart = docNote({
    slug: 'lumio-quickstart',
    title: '快速开始',
    source_path: 'Doc/LumioGames/01-quickstart.md',
    doc_group: '入门指南',
    doc_order: 1,
  });
  const guide = docNote({
    slug: 'lumio-publishing-guide',
    title: '发布与托管指南',
    source_path: 'Doc/LumioGames/02-publishing-guide.md',
    doc_group: '发布与托管',
    doc_order: 2,
  });
  const faq = docNote({
    slug: 'lumio-faq',
    title: 'Lumio Games 官方常见问题（FAQ）',
    source_path: 'Doc/LumioGames/05-faq.md',
    doc_group: '常见问题',
    doc_order: 5,
    body_html: `
      <h2 id="core">一、核心常见问题<a class="heading-anchor" href="#core">#</a></h2>
      <h3 id="q1">1. Lumio Games 是什么？<a class="heading-anchor" href="#q1">#</a></h3>
      <p>Lumio Games 是面向高质量 AI 游戏研发的 AI Native 游戏平台。</p>
      <h3 id="q2">2. 发布托管收费吗？<a class="heading-anchor" href="#q2">#</a></h3>
      <p><strong>免费。</strong>开发者无需自备服务器。</p>
      <hr>
      <h2 id="links">相关文档</h2>
      <ul><li><a href="https://blog.lumiogames.cn/posts/lumio-quickstart.html">快速开始</a></li></ul>
    `,
  });
  const allDocs = [guide, faq, quickstart];

  it('renders doc nav tree instead of blog hub rail, breadcrumbs, markdown alternate, TOC, and TechArticle JSON-LD', () => {
    const byTag = new Map<string, NoteRow[]>([['开发者文档', [quickstart]]]);
    const html = renderDocPage(quickstart, allDocs, config, { byTag });

    // Breadcrumbs: 首页 / 开发者文档 / <title>
    expect(html).toContain('href="/">首页</a>');
    expect(html).toContain('href="/docs/index.html">开发者文档</a>');
    expect(html).toContain('<span class="crumb__cur">快速开始</span>');
    // Left doc navigation tree replaces blog recommendations / hub rail
    expect(html).toContain('class="doc-nav"');
    expect(html).not.toContain('class="hub-rail"');
    expect(html).not.toContain('开发者新作，点开就玩');
    // Prose + TOC (with heading anchor '#' stripped)
    expect(html).toContain('class="wsa-prose post-prose prose hf-prose"');
    expect(html).toContain('<a class="toc__link" href="#setup">环境准备</a>');
    // Markdown alternate & prev/next pager
    expect(html).toContain(
      '<link rel="alternate" type="text/markdown" href="/docs/lumio-quickstart.md"',
    );
    expect(html).toContain('href="/docs/lumio-publishing-guide.html"');

    const entities = extractJsonLd(html);
    expect(entities.map((e) => e['@type'])).toEqual(['TechArticle', 'BreadcrumbList']);
    const tech = entities[0]!;
    expect(tech['@id']).toBe('https://blog.lumiogames.cn/docs/lumio-quickstart.html#tech-article');
    expect(tech.articleSection).toBe('入门指南');
    expect(tech.keywords).toEqual(['开发者文档']);
    expect((tech.publisher as Record<string, unknown>)['@id']).toBe(
      'https://lumiogames.cn/#organization',
    );
    const crumbItems = entities[1]!.itemListElement as Array<{ name: string; item?: string }>;
    expect(crumbItems.map((i) => i.name)).toEqual(['首页', '开发者文档', '快速开始']);
    expect(crumbItems[1]!.item).toBe('https://blog.lumiogames.cn/docs/index.html');
    expect(crumbItems[2]!.item).toBeUndefined();
  });

  it('emits FAQPage JSON-LD alongside TechArticle for FAQ pages and strips heading anchors', () => {
    expect(isFaqDoc(faq)).toBe(true);
    expect(isFaqDoc(quickstart)).toBe(false);
    expect(isFaqDoc({ slug: 'custom-qa', doc_group: '常见问题' })).toBe(true);

    const html = renderDocPage(faq, allDocs, config);
    const entities = extractJsonLd(html);

    expect(entities.map((e) => e['@type'])).toEqual(['TechArticle', 'BreadcrumbList', 'FAQPage']);
    const faqEntity = entities[2]!;
    expect(faqEntity['@id']).toBe('https://blog.lumiogames.cn/docs/lumio-faq.html#faq');
    const questions = faqEntity.mainEntity as Array<{
      '@type': string;
      name: string;
      acceptedAnswer: { '@type': string; text: string };
    }>;
    expect(questions).toHaveLength(2);
    expect(questions[0]).toEqual({
      '@type': 'Question',
      name: '1. Lumio Games 是什么？',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Lumio Games 是面向高质量 AI 游戏研发的 AI Native 游戏平台。',
      },
    });
    expect(questions[1]!.name).toBe('2. 发布托管收费吗？');
    expect(questions[1]!.acceptedAnswer.text).toBe('免费。开发者无需自备服务器。');
    // Stage-1 link inside FAQ body is rewritten to same-origin /docs/ path
    expect(html).toContain('href="/docs/lumio-quickstart.html"');
  });

  it('extracts FAQ items from markdown fallback when body_html lacks h3 elements', () => {
    const items = extractFaqItems({
      body_html: '<p>plain</p>',
      raw_markdown: '### Q1?\n\nAnswer **one**.\n\n### Q2?\n\nAnswer [two](https://example.com).\n---\n## Footer',
    });
    expect(items).toEqual([
      { question: 'Q1?', answer: 'Answer one.' },
      { question: 'Q2?', answer: 'Answer two.' },
    ]);
  });

  it('omits JSON-LD when a doc is noindex or unlisted', () => {
    const html = renderDocPage(docNote({ visibility: 'unlisted' }), allDocs, config);
    expect(extractJsonLd(html)).toEqual([]);
    expect(html).toContain('content="noindex,nofollow"');
  });
});

describe('rewriteDocLinks', () => {
  const docs = [
    docNote({ slug: 'lumio-quickstart', source_path: 'Doc/LumioGames/01-quickstart.md' }),
    docNote({ slug: 'lumio-publishing-guide', source_path: 'Doc/LumioGames/02-publishing-guide.md' }),
    docNote({ slug: 'lumio-sdk-reference', source_path: 'Doc/LumioGames/03-sdk-reference.md' }),
    docNote({ slug: 'other-guide', source_path: 'Doc/Other/guide.md' }),
  ];

  it('rewrites relative .md links, wikilinks, and Stage-1 mirror doc links to /docs/<slug>.html while leaving external and blog links intact', () => {
    const html = [
      '<p><a href="02-publishing-guide.md">发布指南</a></p>',
      '<p><a href="./03-sdk-reference.md#save">云存档</a></p>',
      '<p><a href="../Other/guide.md">其他指南</a></p>',
      '<p><a class="internal-link" href="/posts/lumio-sdk-reference.html#auth">SDK</a></p>',
      '<p><a href="https://blog.lumiogames.cn/posts/lumio-publishing-guide.html">Stage1 CN</a></p>',
      '<p><a href="https://blog.lumio.games/posts/lumio-sdk-reference.html">Stage1 Global</a></p>',
      '<p><a href="/posts/regular-blog-post.html">Blog</a></p>',
      '<p><a href="https://github.com/LumioGames/LumioSDK/blob/main/README.md">GitHub</a></p>',
      '<p><a href="missing.md">Missing</a></p>',
      '<p><a href="#local-anchor">Anchor</a></p>',
    ].join('\n');

    const out = rewriteDocLinks(html, docs[0]!, docs, config);

    expect(out).toContain('href="/docs/lumio-publishing-guide.html">发布指南</a>');
    expect(out).toContain('href="/docs/lumio-sdk-reference.html#save">云存档</a>');
    expect(out).toContain('href="/docs/other-guide.html">其他指南</a>');
    expect(out).toContain('href="/docs/lumio-sdk-reference.html#auth">SDK</a>');
    expect(out).toContain('href="/docs/lumio-publishing-guide.html">Stage1 CN</a>');
    expect(out).toContain('href="/docs/lumio-sdk-reference.html">Stage1 Global</a>');
    // Untouched links
    expect(out).toContain('href="/posts/regular-blog-post.html">Blog</a>');
    expect(out).toContain('href="https://github.com/LumioGames/LumioSDK/blob/main/README.md">GitHub</a>');
    expect(out).toContain('href="missing.md">Missing</a>');
    expect(out).toContain('href="#local-anchor">Anchor</a>');
  });
});
