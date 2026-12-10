import type { NoteRow, SiteConfig } from '@opennote/core';
import { describe, expect, it } from 'vitest';
import {
  buildDocTree,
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
  it('renders ordered groups, public article links, and ascending CollectionPage JSON-LD', () => {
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
    expect(html).toContain('class="nav__tab is-active" data-nav-tab="wiki" href="/docs/index.html" aria-current="page">📘 知识库</a>');
    expect(html.match(/<nav class="ui-public__nav nav"[\s\S]*?<\/nav>/)?.[0]).not.toContain('nav__links');
    expect(html.indexOf('快速开始')).toBeLessThan(html.indexOf('@lumiogames/sdk 开发参考'));
    expect(html).toContain('href="/docs/lumio-quickstart.html"');
    expect(html).not.toMatch(/<a\b[^>]*href="[^"]*(?:\.md|\/llms\.txt)"/);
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

  it.each([
    ['快速开始', '快速开始 · Vibe Games: All You Need · Lumio Blog'],
    ['🏠 首页 · Vibe Games: All You Need', '首页 · Vibe Games: All You Need · Lumio Blog'],
    ['  VIBE GAMES: ALL YOU NEED overview  ', 'VIBE GAMES: ALL YOU NEED overview · Lumio Blog'],
    ['🏠 首页 · Vibe Games: All You Need · LUMIO BLOG', '首页 · Vibe Games: All You Need · LUMIO BLOG'],
    ['Lumio Blog quickstart', 'Lumio Blog quickstart · Vibe Games: All You Need'],
  ])('strips title emojis and appends only missing space and site names to the page title for "%s"', (title, expected) => {
    const doc = docNote({ title });
    const html = renderDocPage(doc, [doc], { ...config, docs: { title: ' Vibe Games: All You Need ' } });
    expect(html).toContain(`<title>${expected}</title>`);
  });

  it('uses Wiki-specific site title suffix instead of blog site title when docs.site_title or separate wiki origin is configured', () => {
    const homeDoc = docNote({ slug: 'home', url_slug: 'index', title: '🏠 首页 · Vibe Games: All You Need' });
    const zhWikiConfig: SiteConfig = {
      ...config,
      site: { ...config.site, title: 'Lumio 技术博客', language: 'zh-CN' },
      docs: { title: 'Vibe Games: All You Need', url: 'https://wiki.lumiogames.cn' },
    };
    const zhHtml = renderDocPage(homeDoc, [homeDoc], zhWikiConfig);
    expect(zhHtml).toContain('<title>首页 · Vibe Games: All You Need · Lumio Games 文档</title>');
    expect(zhHtml).not.toContain('<title>🏠');
    expect(zhHtml).not.toMatch(/<title>[^<]*Lumio 技术博客/);

    const customSiteTitleHtml = renderDocsIndex([homeDoc], {
      ...zhWikiConfig,
      docs: { ...zhWikiConfig.docs, site_title: 'Lumio Games Docs' },
    });
    expect(customSiteTitleHtml).toContain('<title>Vibe Games: All You Need · Lumio Games Docs</title>');
  });

  it('renders doc nav tree instead of blog hub rail, breadcrumbs, markdown alternate, TOC, and TechArticle JSON-LD', () => {
    const byTag = new Map<string, NoteRow[]>([['开发者文档', [quickstart]]]);
    const html = renderDocPage(quickstart, allDocs, config, { byTag });

    // Breadcrumbs: 首页 / 开发者文档 / <title>
    expect(html).toContain('href="/">首页</a>');
    expect(html).toContain('href="/docs/index.html">开发者文档</a>');
    expect(html).toContain('<span class="crumb__cur">快速开始</span>');
    // Left doc navigation tree replaces blog recommendations / hub rail
    expect(html).toContain('class="wiki-left"');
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

describe('Wiki workspace', () => {
  const leaf = docNote({ slug: 'internal-setup', url_slug: 'setup', title: 'Setup', source_path: 'ja/Doc/Platforms/Accounts/TapTap/2.md' });
  const root = docNote({ slug: 'platforms', title: 'Platforms', source_path: 'ja/Doc/Platforms.md' });
  const accounts = docNote({ slug: 'accounts', title: 'Accounts', source_path: 'ja/Doc/Platforms/Accounts/README.md' });
  const tap = docNote({ slug: 'tap', title: 'TapTap', source_path: 'ja/Doc/Platforms/Accounts/TapTap/index.md' });
  const glossary = docNote({ slug: 'glossary', title: 'Glossary', source_path: 'ja/Doc/Extra/Glossary.md', doc_parent: 'setup', doc_order: 0 });
  const docs = [glossary, leaf, accounts, tap, root];
  const docsConfig = { ...config, docs: { title: 'Studio handbook', url: 'https://wiki.example/', space_badge: 'V' } };

  it('hydrates top-level parent and status scalars, preserving quoted hashes and ignoring nested fields', () => {
    expect(parseDocFrontmatter("---\ndoc_parent: 'setup' # public slug\ndoc_status: \"Needs #2\" # review\nnested:\n  doc_status: official\n---\n"))
      .toEqual({ doc_parent: 'setup', doc_status: 'Needs #2' });
    expect(parseDocFrontmatter('---\ndoc_parent: null\ndoc_status: # no status\n---\n')).toEqual({});
  });

  it('merges all folder overview conventions, rehomes explicit children and sorts siblings naturally', () => {
    const extra = docNote({ slug: 'ten', title: 'Ten', source_path: 'ja/Doc/Platforms/Accounts/TapTap/10.md' });
    const first = docNote({ slug: 'first', source_path: 'ja/Doc/Platforms/Accounts/TapTap/Z.md', doc_order: -1 });
    const tree = buildDocTree([extra, first, ...docs], config);
    expect(tree.map(node => node.title)).toEqual(['Platforms']);
    const taptap = tree[0]!.children[0]!.children[0]!;
    expect(taptap.doc?.slug).toBe('tap');
    expect(taptap.children.map(node => node.doc?.slug)).toEqual(['first', 'internal-setup', 'ten']);
    expect(taptap.children[1]!.children[0]!.doc?.slug).toBe('glossary');
    const malformed = buildDocTree([{ ...root, doc_parent: 'setup' }, ...docs.filter(d => d !== root)], config);
    expect(malformed[0]?.doc?.slug).toBe('platforms');
  });

  it('opens the ancestor branch, keeps the parent title navigable, and renders direct subpages and status', () => {
    const current = { ...leaf, doc_status: 'official',
      body_html: '<p><a class="internal-link" href="/posts/tap.html#section">See TapTap</a></p><div class="fs-subpages-slot" data-wiki-subpages="1"></div>' };
    const html = renderDocPage(current, docs, docsConfig);
    const left = html.split('<aside class="wiki-left"')[1]!.split('</aside>')[0]!;
    expect(left.match(/class="wiki-node is-open"/g)).toHaveLength(4);
    expect(left).toMatch(/data-toggle-node[^>]*aria-expanded="true"/);
    expect(left).toContain('title="Accounts" href="/docs/accounts.html"');
    expect(left).toContain('title="Setup" href="/docs/setup.html" aria-current="page"');
    expect(left).toContain('data-tree-filter');
    expect(left).toContain('data-wiki-resizer');
    expect(left).toContain('class="wiki-edge-toggle"');
    expect(html).toContain('class="fs-subpages"><a class="fs-subcard" href="/docs/glossary.html"');
    expect(html).not.toContain('fs-subpages-slot');
    expect(html).toContain('class="internal-link fs-cite"');
    expect(html).toContain('href="/docs/tap.html#section"');
    expect(html).toContain('data-preview-title="TapTap"');
    expect(html).toContain('data-preview-desc="快速上手 Lumio Games 开发与发布。"');
    expect(html).toContain('data-preview-path="Platforms / Accounts / TapTap"');
    expect(html).toContain('class="fs-cite__icon"');
    expect(html).toContain('class="cite-popover"');
    expect(html).toContain('🟡 官方口径');
    expect(html).toContain('type="text/markdown" href="/docs/setup.md"');
    expect(html).not.toMatch(/<a\b[^>]*href="[^"]*(?:\.md|\/llms\.txt)"/);
    expect(html).toContain('class="doc-pager"');
    expect(html).toContain('<link rel="canonical" href="https://wiki.example/docs/setup.html">');
    expect(html).toContain('"@id":"https://wiki.example/docs/setup.html#tech-article"');
  });

  it('groups the entire outline, including leading h3, duplicate titles and headings without IDs', () => {
    const groups = Array.from({ length: 24 }, (_, i) => `<h2 id="part-${i}">Part ${i}</h2><h3>Install</h3>`).join('');
    const html = renderDocPage({ ...leaf, body_html: '<h3>Intro</h3>' + groups }, docs, config);
    const right = html.split('<aside class="wiki-right"')[1]!.split('</aside>')[0]!;
    expect(right).toContain('class="side-card toc is-smart-fold"');
    expect(right).toContain('<span class="toc__count">49</span>');
    expect(right.match(/class="toc-group__h2"/g)).toHaveLength(25);
    expect(right.match(/class="toc-group__sub-badge">\+1/g)).toHaveLength(24);
    expect(right).toContain('href="#install-23"');
    expect(html).toContain('<h3 id="install-23">Install</h3>');
    expect(right).toContain('data-toggle-toc');
    const short = renderDocPage({ ...leaf, body_html: groups.slice(0, groups.indexOf('<h2 id="part-3"')) }, docs, config);
    expect(short).not.toContain('data-toggle-toc');
  });

  it.each([['verified', '🟢 已实测'], ['pending', '🔵 待复核'], ['QA <check>', 'QA &lt;check&gt;']])('renders the %s badge', (status, text) => {
    expect(renderDocPage({ ...leaf, doc_status: status }, docs, config)).toContain(text);
  });

  it('uses the same streamlined shell for the index and the article, with top-pinned space tree, bottom studio strip, mobile drawer switcher, channels, and ad', () => {
    const custom = { ...docsConfig, docs: { ...docsConfig.docs, channels: { wechat_title: '开发者群', wechat_qr: '/qr.png',
      qq_desc: 'Daily digest', qq_url: 'https://qq.example/join', feishu_url: 'https://feishu.example/join', discord_url: 'https://discord.example/join' },
      promo_ad: { badge: '活动', title: 'Jam', body: 'Build a game', cta_label: 'Enter', cta_href: 'https://jam.example' } } };
    for (const html of [renderDocsIndex(docs, custom), renderDocPage(leaf, docs, custom)]) {
      const left = html.split('<aside class="wiki-left"')[1]!.split('</aside>')[0]!;
      const drawer = html.split('<dialog id="wiki-drawer"')[1]!.split('</dialog>')[0]!;
      expect(html).toContain('class="wiki-grid"');
      expect(left).toContain('class="wiki-space-badge">V');
      expect(left).not.toContain('hub-card');
      expect(left).toContain('class="wiki-studio-bar"');
      expect(left).toContain('1 分钟免费上架游戏');
      expect(left.indexOf('class="wiki-space-head"')).toBeLessThan(left.indexOf('class="wiki-filter"'));
      expect(left.indexOf('class="wiki-tree"')).toBeLessThan(left.indexOf('class="wiki-studio-bar"'));
      expect(drawer).toContain('class="drawer-module-switch"');
      expect(drawer).toContain('data-nav-tab="wiki" href="/docs/index.html"');
      expect(drawer).toContain('data-nav-tab="blog" href="/"');
      expect(drawer.indexOf('data-nav-tab="wiki"')).toBeLessThan(drawer.indexOf('data-nav-tab="blog"'));
      expect(drawer).toContain('class="wiki-studio-bar"');
      expect(drawer).toContain('https://lumiogames.cn/rank?section=live');
      expect(drawer).not.toContain('hub-card');
      expect(html).toContain('class="wiki-ad-card"');
      expect(html).toContain('class="wiki-ad-card__badge">活动');
      expect(html).toContain('href="https://jam.example/"');
      expect(html).toContain('id="lumio-search-modal"');
      expect(html).toContain('data-search-scope="docs"');
      expect(html).toContain('data-search-scope="posts"');
      expect(html).toContain('id="lumio-sub-modal"');
      expect(html).toContain('src="/qr.png"');
      expect(html).toContain('https://qq.example/join');
      expect(html).toContain('https://feishu.example/join');
      expect(html).toContain('https://discord.example/join');
      expect(html).toContain('class="hub-float__bar">\n      <button type="button" class="hub-float__tree-btn" data-open-drawer');
      expect(html).toContain('data-drawer-tab="tree"');
      expect(html).toContain('data-drawer-tab="toc"');
      expect(html).toContain('data-open-subscribe="qq"');
    }
    const fallback = { ...docsConfig, docs: { ...docsConfig.docs, url: 'ftp://bad.example' },
      home: { ads: [{ title: 'Fallback offer', cta_href: 'https://jam.example', enabled: true, variant: 'native' as const }] } };
    expect(renderDocsIndex([], fallback)).toContain('Fallback offer');
    expect(renderDocsIndex([], fallback)).toContain('rel="canonical" href="https://blog.lumiogames.cn/docs/index.html"');
    expect(renderDocsIndex([], { ...fallback, docs: { ...custom.docs, promo_ad: { ...custom.docs.promo_ad, enabled: false } } }))
      .not.toContain('class="wiki-ad-card"');
  });

  it('deduplicates custom Doc/home.md (url_slug: index) in sidebar tree, highlights home entry, auto-opens top folders, and excludes index from pager', () => {
    const homeDoc = docNote({
      slug: 'home',
      url_slug: 'index',
      title: 'Vibe Games: All You Need',
      source_path: 'Doc/home.md',
      doc_order: 0,
      body_html: '<aside class="callout callout--purple" data-callout="purple"><p>先看这里</p></aside><div class="fs-columns" data-cols="2"><div class="fs-col">A</div><div class="fs-col">B</div></div><div class="fs-subpages-slot" data-wiki-subpages="1"></div>',
    });
    const homeChild = docNote({
      slug: 'welcome-note',
      title: '导读',
      source_path: 'Doc/welcome-note.md',
      doc_parent: 'index',
      doc_order: 1,
    });
    const devStart = docNote({ slug: 'quickstart', title: '快速上手', source_path: 'Doc/dev-center/quickstart.md', doc_order: 1 });
    const apiRef = docNote({ slug: 'sdk-api', title: 'SDK 接口', source_path: 'Doc/API/sdk-api.md', doc_order: 2 });
    const lumioOverview = docNote({ slug: 'overview', title: '平台总览', source_path: 'Doc/LumioGames/overview.md', doc_order: 3 });
    const allDocs = [homeDoc, homeChild, devStart, apiRef, lumioOverview];

    const homeHtml = renderDocPage(homeDoc, allDocs, docsConfig);
    const left = homeHtml.split('<aside class="wiki-left"')[1]!.split('</aside>')[0]!;
    const navUl = left.split('<nav class="wiki-tree"')[1]!.split('<ul>').slice(1).join('<ul>');

    // 顶部固定入口高亮，下方 <ul> 中不重复出现 /docs/index.html
    expect(left).toContain('class="wiki-tree__home is-active" href="/docs/index.html" aria-current="page"');
    expect(navUl).not.toContain('href="/docs/index.html"');
    // 首页下挂的子文档被保留并提升到顶层
    expect(navUl).toContain('href="/docs/welcome-note.html"');
    // 一级目录默认全部展开
    for (const folder of ['dev-center', 'API', 'LumioGames']) {
      expect(navUl).toContain(`<li class="wiki-node is-open"><div class="wiki-node__row"><button type="button" class="wiki-node__caret" data-toggle-node aria-label="${folder}" aria-expanded="true">▸</button>`);
    }
    // 手写首页正文富组件与子页卡片不受影响，且首页不出上下篇翻页
    expect(homeHtml).toContain('callout--purple');
    expect(homeHtml).toContain('class="fs-columns"');
    expect(homeHtml).toContain('class="fs-subpages"><a class="fs-subcard" href="/docs/welcome-note.html"');
    expect(homeHtml).not.toContain('class="doc-pager"');

    // 普通文档页：顶部首页不高亮、<ul> 无重复首页节点、docPager 不把首页链作上一篇
    const childHtml = renderDocPage(homeChild, allDocs, docsConfig);
    const childLeft = childHtml.split('<aside class="wiki-left"')[1]!.split('</aside>')[0]!;
    const childUl = childLeft.split('<nav class="wiki-tree"')[1]!.split('<ul>').slice(1).join('<ul>');
    const pager = childHtml.split('<nav class="doc-pager"')[1]!.split('</nav>')[0]!;
    expect(childLeft).toContain('class="wiki-tree__home" href="/docs/index.html"');
    expect(childLeft).not.toContain('class="wiki-tree__home is-active"');
    expect(childUl).not.toContain('href="/docs/index.html"');
    expect(childUl).toContain('href="/docs/welcome-note.html" aria-current="page"');
    expect(pager).not.toContain('/docs/index.html');
    expect(pager).toContain('><span></span><a class="doc-pager__link doc-pager__link--next" href="/docs/sdk-api.html"');
  });

  it('hoists children and highlights home entry when root Doc/index.md is mounted on root.doc', () => {
    const rootIndex = docNote({
      slug: 'index',
      title: '知识库首页',
      source_path: 'Doc/index.md',
      body_html: '<div class="fs-subpages-slot" data-wiki-subpages="1"></div>',
    });
    const devDoc = docNote({ slug: 'dev-guide', title: '开发指南', source_path: 'Doc/dev-center/guide.md' });
    const apiDoc = docNote({ slug: 'api-doc', title: 'API 文档', source_path: 'Doc/API/ref.md' });
    const html = renderDocPage(rootIndex, [rootIndex, devDoc, apiDoc], docsConfig);
    const left = html.split('<aside class="wiki-left"')[1]!.split('</aside>')[0]!;
    const navUl = left.split('<nav class="wiki-tree"')[1]!.split('<ul>').slice(1).join('<ul>');

    expect(left).toContain('class="wiki-tree__home is-active" href="/docs/index.html" aria-current="page"');
    expect(navUl).not.toContain('href="/docs/index.html"');
    expect(navUl).toContain('<li class="wiki-node is-open"><div class="wiki-node__row"><button type="button" class="wiki-node__caret" data-toggle-node aria-label="dev-center" aria-expanded="true">▸</button>');
    expect(navUl).toContain('<li class="wiki-node is-open"><div class="wiki-node__row"><button type="button" class="wiki-node__caret" data-toggle-node aria-label="API" aria-expanded="true">▸</button>');
    expect(html).toContain('class="fs-subcard" href="/docs/dev-guide.html"');
    expect(html).not.toContain('class="doc-pager"');
  });
});
