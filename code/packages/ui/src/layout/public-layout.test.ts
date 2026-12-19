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
    ['en', 'Tech Blog', 'Wiki', 'Search Wiki &amp; Blog…', 'https://lumio.games', 'Games Home', 'Live Lobby', 'Leaderboard'],
    ['zh-CN', '技术博客', '知识库', '搜索知识库与博客…', 'https://lumiogames.cn', '游戏首页', '联机大厅', '排行榜'],
    ['ja', '技術ブログ', 'ナレッジベース', 'Wiki・ブログを検索…', 'https://lumio.games', 'ゲームホーム', 'オンラインロビー', 'ランキング'],
    ['ko', '기술 블로그', '위키', '위키 및 블로그 검색…', 'https://lumio.games', '게임 홈', '멀티플레이 로비', '리더보드'],
  ])('renders the three-column Wiki header, tab order, official dropdown, and search fallback in %s', (lang, blog, wiki, hint, platform, gamesHome, liveLobby, leaderboard) => {
    const html = publicLayout({ title: 'Wiki', description: '', body: '', active: 'docs', path: '/docs/index.html',
      canonicalOrigin: 'https://wiki.example', config: { ...config, site: { ...config.site, language: lang },
        activeLocale: lang, i18n: { default_locale: 'default', locales: {
          default: { label: 'Default', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en' },
          [lang]: { label: 'Language name', html_lang: lang, og_locale: lang, path_prefix: '/localized', content_lang: lang },
        } } } });
    const nav = html.match(/<nav class="ui-public__nav nav"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(html).toContain('<link rel="canonical" href="https://wiki.example/localized/docs/index.html">');
    expect(nav).toContain(`href="${platform}/" class="ui-public__brand brand"`);
    expect(nav).toContain('<span class="nav__sep" aria-hidden="true">/</span>');
    const wikiTab = 'class="nav__tab is-active" data-nav-tab="wiki" href="/localized/docs/index.html" aria-current="page">📘 ' + wiki;
    const blogTab = 'class="nav__tab" data-nav-tab="blog" href="/localized/">📝 ' + blog;
    expect(nav).toContain(wikiTab);
    expect(nav).toContain(blogTab);
    expect(nav.indexOf(wikiTab)).toBeLessThan(nav.indexOf(blogTab));
    expect(nav).not.toContain('nav__links');
    expect(nav).toContain('class="search search-trigger" action="/localized/search/index.html"');
    expect(nav).toContain('placeholder="' + hint + '"');
    expect(nav).toContain('<kbd class="search-trigger__kbd" aria-hidden="true">⌘K</kbd>');
    expect(nav).toContain(`href="${platform}/" target="_blank" rel="noopener"`);
    expect(nav).toContain(`href="${platform}/rank?section=live" target="_blank" rel="noopener"><span aria-hidden="true">⚡</span><span>${liveLobby}</span>`);
    expect(nav).toContain(`href="${platform}/rank" target="_blank" rel="noopener"><span aria-hidden="true">🏆</span><span>${leaderboard}</span>`);
    expect(nav).toContain(`<span>${gamesHome}</span>`);
    expect(nav).toContain(`href="${platform}/studio/"`);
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

    const umami = '<script defer src="https://data.lumio.games/script.js" data-website-id="2643aa10-6823-4702-8c18-26c3b4a8b4d3" data-domains="blog.lumiogames.cn,blog.lumio.games,wiki.lumiogames.cn,wiki.lumio.games"></script>';
    const head = html.slice(0, html.indexOf('</head>'));
    expect(head).toContain(umami);
    expect(html.match(/data-website-id=/g)).toHaveLength(1);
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

  it('marks the Wiki tab active when active=docs and omits blog category links from the global topbar', () => {
    const html = publicLayout({
      title: '开发者文档 · Lumio Blog',
      description: 'Docs',
      config,
      body: '<p>Docs</p>',
      path: '/docs/index.html',
      active: 'docs',
    });

    const nav = html.match(/<nav class="ui-public__nav nav"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav).toContain('class="nav__tab is-active" data-nav-tab="wiki" href="/docs/index.html" aria-current="page">📘 知识库</a>');
    expect(nav).toContain('class="nav__tab" data-nav-tab="blog" href="/">📝 技术博客</a>');
    expect(nav).not.toContain('nav__links');
    expect(nav).not.toContain('/columns/index.html');
    expect(nav).not.toContain('/tags/index.html');
    expect(nav).not.toContain('/about.html');
  });
});
