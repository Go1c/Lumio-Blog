import { describe, expect, it } from 'vitest';
import { publicLayout } from './public-layout.js';

const config = {
  site: {
    title: 'Lumio Blog',
    url: 'https://blog.lumio.games',
    description: 'Lumio notes',
    language: 'zh-CN',
  },
  author: { name: 'Lumio' },
  paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
} as const;

describe('publicLayout SEO metadata', () => {
  it.each([
    ['en', 'Tech Blog', 'Wiki', 'Search Wiki &amp; Blog…'],
    ['zh-CN', '技术博客', '知识库', '搜索知识库与博客…'],
    ['ja', '技術ブログ', 'ナレッジベース', 'Wiki・ブログを検索…'],
    ['ko', '기술 블로그', '위키', '위키 및 블로그 검색…'],
  ])('renders the localized Wiki header, tab destinations and search fallback in %s', (lang, blog, wiki, hint) => {
    const html = publicLayout({ title: 'Wiki', description: '', body: '', active: 'docs', path: '/docs/index.html',
      canonicalOrigin: 'https://wiki.example', config: { ...config, site: { ...config.site, language: lang },
        activeLocale: lang, i18n: { default_locale: 'default', locales: {
          default: { label: 'Default', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en' },
          [lang]: { label: 'Language name', html_lang: lang, og_locale: lang, path_prefix: '/localized', content_lang: lang },
        } } } });
    expect(html).toContain('<link rel="canonical" href="https://wiki.example/localized/docs/index.html">');
    expect(html).toContain('class="nav__tab" href="/localized/" role="tab" aria-selected="false">📝 ' + blog);
    expect(html).toContain('class="nav__tab is-active" href="/localized/docs/index.html" role="tab" aria-selected="true">📘 ' + wiki);
    expect(html).toContain('class="search search-trigger" action="/localized/search/index.html"');
    expect(html).toContain('placeholder="' + hint + '"');
    expect(html).toContain('<kbd class="search-trigger__kbd" aria-hidden="true">⌘K</kbd>');
    const summary = html.match(/<summary ([^>]+)>(.*?)<\/summary>/s);
    expect(summary?.[1]).toMatch(/aria-label="[^"]*Language name".*title="[^"]*Language name"/);
    expect(summary?.[2]).toMatch(/^<svg class="language-menu__globe"[^>]*>.*<\/svg>$/);
    expect(summary?.[2]).not.toMatch(/<span|caret/);
    expect(html).toContain('data-language="' + lang + '"');
    expect(html).toContain('class="language-menu__check"');
  });

  it('emits social-card image tags with dimensions when an image is provided', () => {
    const html = publicLayout({
      title: 'Hello · Lumio Blog',
      description: 'Summary',
      config,
      body: '<p>Hello</p>',
      path: '/posts/hello.html',
      image: '/og/hello.png',
    });

    expect(html).toContain(
      '<meta property="og:image" content="https://blog.lumio.games/og/hello.png">',
    );
    expect(html).toContain('<meta property="og:image:width" content="1200">');
    expect(html).toContain('<meta property="og:image:height" content="630">');
    expect(html).toContain(
      '<meta name="twitter:image" content="https://blog.lumio.games/og/hello.png">',
    );
    expect(html).toContain(
      '<meta itemprop="image" content="https://blog.lumio.games/og/hello.png">',
    );
  });

  it('emits canonical and Open Graph metadata for index pages', () => {
    const html = publicLayout({
      title: 'Lumio Blog',
      description: 'Lumio notes',
      config,
      body: '<p>Hello</p>',
      path: '/',
    });

    expect(html).toContain('<link rel="canonical" href="https://blog.lumio.games/">');
    expect(html).toContain('<meta property="og:title" content="Lumio Blog">');
    expect(html).toContain('<meta property="og:url" content="https://blog.lumio.games/">');
    expect(html).toContain('<meta property="og:locale" content="zh_CN">');
    expect(html).toContain(
      '<link rel="alternate" hreflang="zh-CN" href="https://blog.lumio.games/">',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://blog.lumio.games/">',
    );
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
  });

  it('emits search engine ownership verification in the public document head', () => {
    const html = publicLayout({
      title: 'Lumio Blog',
      description: 'Lumio notes',
      config,
      body: '<p>Hello</p>',
      path: '/',
    });

    const head = html.slice(0, html.indexOf('</head>'));
    expect(head).toContain(
      '<meta name="msvalidate.01" content="48232FF4A9EAB80D49C7A5AE2D009539">',
    );
    expect(head).toContain(
      '<meta name="baidu-site-verification" content="codeva-qKoHKbt10r">',
    );
    expect(head).toContain(
      '<meta name="google-site-verification" content="YlFC2R5DY626I5yH2cA24zxqOOmciWqMHQcuJAw2El8">',
    );
    expect(head).toContain(
      '<meta name="sogou_site_verification" content="zRSOrPjKvt">',
    );
  });

  it('embeds the official Umami tracker in the public document head', () => {
    const html = publicLayout({
      title: 'Lumio Blog',
      description: 'Lumio notes',
      config,
      body: '<p>Hello</p>',
      path: '/',
    });

    const umami = '<script defer src="https://data.lumio.games/script.js" data-website-id="2643aa10-6823-4702-8c18-26c3b4a8b4d3"></script>';
    const head = html.slice(0, html.indexOf('</head>'));
    expect(head).toContain(umami);
    expect(html.indexOf(umami)).toBeLessThan(html.indexOf('</head>'));
  });

  it('emits the same dual-domain hreflang set on both blog mirrors when seo.hreflang is configured (PR-2b)', () => {
    const hreflang = {
      'zh-CN': 'https://blog.lumiogames.cn',
      zh: 'https://blog.lumio.games',
      'x-default': 'https://blog.lumio.games',
    };
    const render = (url: string) =>
      publicLayout({
        title: 'Hello',
        description: 'Summary',
        config: { ...config, site: { ...config.site, url }, seo: { hreflang } },
        body: '<p>Hello</p>',
        path: '/posts/hello.html',
      });
    const games = render('https://blog.lumio.games');
    const cn = render('https://blog.lumiogames.cn');

    expect(games).toContain('<link rel="canonical" href="https://blog.lumio.games/posts/hello.html">');
    expect(cn).toContain('<link rel="canonical" href="https://blog.lumiogames.cn/posts/hello.html">');
    expect(cn).toContain('<meta property="og:url" content="https://blog.lumiogames.cn/posts/hello.html">');
    for (const html of [games, cn]) {
      expect(html).toContain('<link rel="alternate" hreflang="zh-CN" href="https://blog.lumiogames.cn/posts/hello.html">');
      expect(html).toContain('<link rel="alternate" hreflang="zh" href="https://blog.lumio.games/posts/hello.html">');
      expect(html).toContain('<link rel="alternate" hreflang="x-default" href="https://blog.lumio.games/posts/hello.html">');
    }
  });

  it('keeps noindex pages out of robots while still canonicalizing them', () => {
    const html = publicLayout({
      title: 'Draft',
      description: '',
      config,
      body: '<p>Draft</p>',
      path: '/posts/draft.html',
      noindex: true,
    });

    expect(html).toContain('<meta name="robots" content="noindex,nofollow">');
    expect(html).toContain('<link rel="canonical" href="https://blog.lumio.games/posts/draft.html">');
  });

  it('supports explicit robots directives such as noindex, follow and omits JSON-LD when noindex', () => {
    const html = publicLayout({
      title: '#ThinTag · Lumio Blog',
      description: 'Thin tag page',
      config,
      body: '<p>Tag</p>',
      path: '/tags/ThinTag.html',
      robots: 'noindex, follow',
      jsonLd: [{ '@context': 'https://schema.org', '@type': 'CollectionPage' }],
    });

    expect(html).toContain('<meta name="robots" content="noindex, follow">');
    expect(html).toContain('<link rel="canonical" href="https://blog.lumio.games/tags/ThinTag.html">');
    expect(html).not.toContain('application/ld+json');
  });

  it('uses site-owned footer copy instead of scaffold branding', () => {
    const html = publicLayout({
      title: 'Lumio Blog',
      description: 'Lumio notes',
      config,
      body: '<p>Hello</p>',
      path: '/',
    });

    expect(html).toContain('Lumio · Lumio Blog');
    expect(html).not.toContain('powered by opennote');
  });

  it('links generated utility pages that are inside the current public scope', () => {
    const html = publicLayout({
      title: 'Lumio Blog',
      description: 'Lumio notes',
      config,
      body: '<p>Hello</p>',
      path: '/',
    });

    expect(html).toContain('href="/graph/index.html"');
    // 订阅入口已下线:只收邮箱、从不发邮件
    expect(html).not.toContain('href="/newsletter/index.html"');
    expect(html).toContain('href="/folders/index.html"');
    expect(html).toContain('href="/feed/"');
    expect(html).not.toContain('href="/cli/index.html"');
  });

  it('does not link optional utility pages when the feature is disabled', () => {
    const html = publicLayout({
      title: 'Lumio Blog',
      description: 'Lumio notes',
      config: {
        ...config,
        features: {
          graph: false,
          newsletter: false,
        },
      },
      body: '<p>Hello</p>',
      path: '/',
    });

    expect(html).not.toContain('href="/graph/index.html"');
    expect(html).not.toContain('href="/newsletter/index.html"');
    expect(html).toContain('href="/folders/index.html"');
    expect(html).toContain('href="/feed/"');
    expect(html).not.toContain('href="/cli/index.html"');
  });

  it('includes the developer docs entry in top navigation and marks it active when active=docs', () => {
    const html = publicLayout({
      title: '开发者文档 · Lumio Blog',
      description: 'Docs',
      config,
      body: '<p>Docs</p>',
      path: '/docs/index.html',
      active: 'docs',
    });

    expect(html).toContain('href="/docs/index.html"');
    expect(html).toContain('class="ui-public__nav-link nav__link is-active" href="/docs/index.html" aria-current="page">文档</a>');
  });
});
