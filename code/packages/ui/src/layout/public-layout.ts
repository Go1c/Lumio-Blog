import { translator } from '../i18n.js';
import { languageNavigation } from './language-nav.js';
import { activeLocale, localePath, platformLinks } from '@opennote/core/locales';
import type { SiteConfig } from '@opennote/core';
import { THEME_BOOT_SCRIPT } from '../theme-boot.js';

// 填入 360 站长平台为 blog.lumio.games 下发的 content 值；留空时不输出验证标签。
const QIHOO_SITE_VERIFICATION: string = '';

// Shared by the public layout and standalone pages. Restrict automatic pageviews
// and custom events to the canonical production hosts, even in local previews.
export const UMAMI_SCRIPT = '<script defer src="https://data.lumio.games/script.js" data-website-id="2643aa10-6823-4702-8c18-26c3b4a8b4d3" data-domains="blog.lumiogames.cn,blog.lumio.games,wiki.lumiogames.cn,wiki.lumio.games"></script>';

export function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Open Graph `article:*` meta，仅文章页使用。 */
export interface ArticleMeta {
  /** ISO 8601 timestamp */
  publishedTime?: string;
  /** ISO 8601 timestamp */
  modifiedTime?: string;
  tags?: string[];
  author?: string;
}

export interface PublicLayoutOpts {
  verifiedUrls?: Record<string, string>;
  title: string;
  description: string;
  config: SiteConfig;
  /** main 内容,纯 HTML */
  body: string;
  /** 当前页面路径,用于 canonical / Open Graph URL */
  path?: string;
  canonicalOrigin?: string;
  /** 分享图路径或绝对 URL */
  image?: string;
  /** 当前导航项,匹配 nav item id(home / posts / notes / docs / tags / about) */
  active?: string;
  /** noindex meta */
  noindex?: boolean;
  /** 自定义 robots 指令(例如 'noindex, follow');优先于 noindex 布尔值 */
  robots?: string;
  /** schema.org 实体,序列化成 application/ld+json。noindex 页面应传空。 */
  jsonLd?: unknown[];
  /** 文章页的 article:* Open Graph meta */
  article?: ArticleMeta;
  /** 额外的 head HTML(例如 og:image) */
  extraHead?: string;
  /** 额外的 footer JS,可放 mermaid 等动态 */
  extraScripts?: string;
  /** styles.css 路径,默认 '/styles.css' */
  stylesHref?: string;
  dictionaryHref?: string;
  /** 放在 .shell 之后的 HTML(例如手机底部悬浮条),不受 .shell 的 overflow 裁切 */
  afterShell?: string;
}

/** 与官网一致的 Lumio 标志 */
const BRAND_MARK_SVG = '<svg class="lumio-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="44" height="44" aria-hidden="true" focusable="false"><defs><linearGradient id="lumio-g-nav" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6659db"/><stop offset="1" stop-color="#9aa6ff"/></linearGradient></defs><rect width="100" height="100" rx="29" fill="url(#lumio-g-nav)"/><rect x="25" y="22" width="16" height="16" rx="4" fill="#fff"/><rect x="25" y="42" width="16" height="16" rx="4" fill="#fff"/><rect x="25" y="62" width="16" height="16" rx="4" fill="#fff"/><rect x="45" y="62" width="16" height="16" rx="4" fill="#fff" fill-opacity=".6"/><rect x="65" y="62" width="16" height="16" rx="4" fill="#5de2c6"/><path d="M70 19C71.56 28.1 73.9 30.44 83 32C73.9 33.56 71.56 35.9 70 45C68.44 35.9 66.1 33.56 57 32C66.1 30.44 68.44 28.1 70 19Z" fill="#fff"/></svg>';

interface NavItem {
  id: string;
  label: string;
  href: string;
}

const navItems = (msg: ReturnType<typeof translator>): NavItem[] => [
  { id: 'articles', label: msg('articles'), href: '/articles/index.html' },
  { id: 'docs', label: msg('docs'), href: '/docs/index.html' },
  { id: 'columns', label: msg('columns'), href: '/columns/index.html' },
  { id: 'tags', label: msg('tags'), href: '/tags/index.html' },
  { id: 'about', label: msg('about'), href: '/about.html' },
];

function normalizePath(path?: string): string {
  if (!path) return '/';
  if (/^https?:\/\//i.test(path)) return path;
  return path.startsWith('/') ? path : `/${path}`;
}

function absoluteUrl(base: string, path?: string): string {
  const siteUrl = base.trim().replace(/\/+$/, '') || 'http://localhost';
  const target = normalizePath(path);
  try {
    return new URL(target, `${siteUrl}/`).toString();
  } catch {
    return `${siteUrl}${target.startsWith('/') ? target : `/${target}`}`;
  }
}

/**
 * hreflang：配置了 `seo.hreflang` 双域镜像时，按语言输出同一路径在各镜像站的地址（两站输出同一组）；
 * 否则保持自指（过渡期）。
 */
function hreflangLinks(config: PublicLayoutOpts['config'], lang: string, canonicalUrl: string, path?: string): string {
  const mirrors = config.seo?.hreflang;
  const entries = mirrors ? Object.entries(mirrors) : [];
  if (!entries.length || /^https?:\/\//i.test(path ?? '')) {
    return [
      `<link rel="alternate" hreflang="${escHtml(lang)}" href="${escHtml(canonicalUrl)}">`,
      `<link rel="alternate" hreflang="x-default" href="${escHtml(canonicalUrl)}">`,
    ].join('\n  ');
  }
  return entries
    .map(([code, origin]) => `<link rel="alternate" hreflang="${escHtml(code)}" href="${escHtml(absoluteUrl(origin, path))}">`)
    .join('\n  ');
}

/**
 * 序列化 JSON-LD。`<` / `>` / `&` 转成 unicode 转义,防止正文里的字符串提前闭合 </script>。
 */
export function jsonLdScript(entities: unknown[]): string {
  const items = entities.filter((e) => e !== null && e !== undefined);
  if (!items.length) return '';
  return items
    .map((entity) => {
      const json = JSON.stringify(entity)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026');
      return `<script type="application/ld+json">${json}</script>`;
    })
    .join('\n  ');
}

function articleMetaTags(article: ArticleMeta | undefined): string {
  if (!article) return '';
  const tags: string[] = [];
  if (article.publishedTime) {
    tags.push(`<meta property="article:published_time" content="${escHtml(article.publishedTime)}">`);
  }
  if (article.modifiedTime) {
    tags.push(`<meta property="article:modified_time" content="${escHtml(article.modifiedTime)}">`);
  }
  if (article.author) {
    tags.push(`<meta property="article:author" content="${escHtml(article.author)}">`);
    tags.push(`<meta name="author" content="${escHtml(article.author)}">`);
  }
  for (const tag of article.tags ?? []) {
    tags.push(`<meta property="article:tag" content="${escHtml(tag)}">`);
  }
  return tags.join('\n  ');
}

/**
 * SSG-safe 公共布局,返回完整 HTML 字符串。
 *
 * - <html lang> 跟随 config.site.language(默认 zh-CN)
 * - 含 skip-link / 主导航 / RSS / 主题切换按钮
 * - 主题切换内联脚本,刷新不闪烁
 * - 使用 styles-hifi token 体系(由 web-public 把 ALL_CSS 写到 styles.css)
 */
export function publicLayout(o: PublicLayoutOpts): string {
  const lang = o.config.site.language ?? 'zh-CN';
  const msg = translator(lang);
  const links = platformLinks(o.config);
  const prefix = localePath(o.config, '');
  const stylesHref = o.stylesHref ?? '/styles.css';
  const cjk = ({ zh: 'SC', ja: 'JP', ko: 'KR' } as Record<string, string>)[lang.split('-')[0]!.toLowerCase()];
  const fontUrl = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800'
    + (cjk ? '&family=Noto+Sans+' + cjk + ':wght@400;500;700;900' : '')
    + '&family=JetBrains+Mono:wght@400;500;600;700&display=swap';
  const description = o.description || o.config.site.description || '';
  const canonicalUrl = absoluteUrl(o.canonicalOrigin ?? o.config.site.url, prefix + normalizePath(o.path));
  const imageUrl = absoluteUrl(o.config.site.url, o.image || o.config.site.default_og_image || '/og-default.png');
  const navigation = languageNavigation(o.config, o.verifiedUrls ?? {}, canonicalUrl);
  const ogType = normalizePath(o.path) === '/' ? 'website' : 'article';
  const ogLocale = activeLocale(o.config)?.og_locale ?? (lang.toLowerCase().startsWith('zh') ? 'zh_CN' : lang.replaceAll('-', '_'));
  const twitterCard = o.config.seo?.twitter_card || 'summary_large_image';
  const robots = o.robots?.trim() || (o.noindex ? 'noindex,nofollow' : '');
  const isNoindex = Boolean(o.noindex) || /\bnoindex\b/i.test(robots);
  // noindex 页面不该被引擎收录,也就没必要喂结构化数据。
  const jsonLd = isNoindex ? '' : jsonLdScript(o.jsonLd ?? []);
  const articleTags = articleMetaTags(o.article);
  const wiki = o.active === 'docs';
  const footerLinks = [
    ...navItems(msg).filter((link) => link.id !== 'docs'),
    { href: links.platform + '/', label: msg('gamesSite') },
    ...(links.community ? [{ href: links.community, label: 'Discord' }] : []),
    ...(o.config.features?.graph === false ? [] : [{ href: '/graph/index.html', label: msg('graph') }]),
    { href: '/folders/index.html', label: msg('folders') },
    { href: '/feed/', label: 'RSS' },
  ];

  return `<!doctype html>
<html lang="${escHtml(lang)}"${o.config.i18n ? ` data-locale="${escHtml(o.config.activeLocale ?? o.config.i18n.default_locale)}" data-prefix="${escHtml(prefix)}"` : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escHtml(o.title)}</title>
  <meta name="description" content="${escHtml(description)}">
  <meta name="msvalidate.01" content="48232FF4A9EAB80D49C7A5AE2D009539">
  <meta name="baidu-site-verification" content="codeva-qKoHKbt10r">
  <meta name="google-site-verification" content="YlFC2R5DY626I5yH2cA24zxqOOmciWqMHQcuJAw2El8">
  <meta name="sogou_site_verification" content="zRSOrPjKvt">
  ${QIHOO_SITE_VERIFICATION.trim() && canonicalUrl.startsWith('https://blog.lumio.games/') ? `<meta name="360-site-verification" content="${escHtml(QIHOO_SITE_VERIFICATION.trim())}">` : ''}
  ${robots ? `<meta name="robots" content="${escHtml(robots)}">` : ''}
  <link rel="canonical" href="${escHtml(canonicalUrl)}">
  ${o.config.i18n ? navigation.alternates : hreflangLinks(o.config, lang, canonicalUrl, o.path)}
  ${o.config.i18n ? `<script>(function(){
    var url=new URL(location.href), selected=url.searchParams.get('lumio_blog_lang');
    if(selected && selected===document.documentElement.dataset.locale){
      try { localStorage.setItem('lumio_blog_lang',selected); } catch(e) {}
      url.searchParams.delete('lumio_blog_lang'); history.replaceState(null,'',url.href);
    }
  })();</script>` : ''}
  ${navigation.head}
  <meta property="og:title" content="${escHtml(o.title)}">
  <meta property="og:description" content="${escHtml(description)}">
  <meta property="og:type" content="${escHtml(ogType)}">
  <meta property="og:url" content="${escHtml(canonicalUrl)}">
  <meta property="og:site_name" content="${escHtml(o.config.site.title)}">
  <meta property="og:locale" content="${escHtml(ogLocale)}">
  <meta name="twitter:card" content="${escHtml(twitterCard)}">
  <meta name="twitter:title" content="${escHtml(o.title)}">
  <meta name="twitter:description" content="${escHtml(description)}">
  ${imageUrl ? `<meta property="og:image" content="${escHtml(imageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:image" content="${escHtml(imageUrl)}">
  <meta itemprop="image" content="${escHtml(imageUrl)}">` : ''}
  ${articleTags}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${fontUrl}">
  <link rel="alternate" type="application/rss+xml" href="${prefix}${wiki ? '/docs/feed.xml' : '/feed.xml'}" title="${escHtml(wiki ? ((o.config.docs as { site_title?: string } | undefined)?.site_title ?? o.config.docs?.title ?? o.config.site.title) : o.config.site.title)}">
  <link rel="stylesheet" href="${escHtml(stylesHref)}">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous">
  <script defer src="${escHtml(o.dictionaryHref ?? '/i18n.js')}"></script>
  <script>${THEME_BOOT_SCRIPT}</script>
  ${jsonLd}
  ${o.extraHead ?? ''}
  ${UMAMI_SCRIPT}
</head>
<body class="ui-public lumio-public">
  <a class="skip-link" href="#main-content">${msg('skip')}</a>
  ${navigation.banner}
  <div class="shell">
    <nav class="ui-public__nav nav" aria-label="${msg('mainNav')}" data-module="${wiki ? 'docs' : 'blog'}">
      <div class="nav__left">
        <a href="${escHtml(links.platform)}/" class="ui-public__brand brand" aria-label="${escHtml(msg('gamesSite'))}">
          ${BRAND_MARK_SVG}
          <span class="lumio-word">Lumio<small>GAMES</small></span>
        </a>
        <span class="nav__sep" aria-hidden="true">/</span>
        <div class="nav__module-tabs">
          <a class="nav__tab${wiki ? ' is-active' : ''}" data-nav-tab="wiki" href="${prefix}/docs/index.html"${wiki ? ' aria-current="page"' : ''}>📘 ${msg('wikiTab')}</a>
          <a class="nav__tab${wiki ? '' : ' is-active'}" data-nav-tab="blog" href="${prefix}/"${!wiki ? ' aria-current="page"' : ''}>📝 ${msg('techBlog')}</a>
        </div>
      </div>
      <div class="nav__center">
        <form class="search search-trigger" action="${prefix}/search/index.html" role="search">
          <button type="submit" class="search-trigger__open" aria-label="${escHtml(msg('searchBothHint'))}">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"></circle><path d="m10.5 10.5 3 3"></path></svg>
          </button>
          <input type="search" name="q" placeholder="${escHtml(msg('searchBothHint'))}" aria-label="${escHtml(msg('searchBothHint'))}">
          <kbd class="search-trigger__kbd" aria-hidden="true">⌘K</kbd>
        </form>
      </div>
      <div class="nav__right">
        <div class="nav__official" data-official-menu>
          <a class="nav__official-link" href="${escHtml(links.platform)}/" target="_blank" rel="noopener">${msg('official')}</a>
          <button type="button" class="nav__official-toggle" data-official-toggle aria-label="${escHtml(msg('officialMenu'))}" aria-haspopup="menu" aria-expanded="false">
            <svg class="nav__caret" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5"/></svg>
          </button>
          <div class="nav__official-panel" role="menu">
            <a class="nav__official-item" role="menuitem" href="${escHtml(links.platform)}/" target="_blank" rel="noopener"><span aria-hidden="true">🎮</span><span>${msg('gamesHome')}</span></a>
            <a class="nav__official-item" role="menuitem" href="${escHtml(links.platform)}/rank?section=live" target="_blank" rel="noopener"><span aria-hidden="true">⚡</span><span>${msg('liveLobby')}</span></a>
            <a class="nav__official-item" role="menuitem" href="${escHtml(links.platform)}/rank" target="_blank" rel="noopener"><span aria-hidden="true">🏆</span><span>${msg('leaderboard')}</span></a>
          </div>
        </div>
        <a class="nav__studio" href="${escHtml(links.studio)}" target="_blank" rel="noopener">${msg('studio')}<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>
        ${navigation.switcher}
        <button type="button" class="icon-btn" id="ui-theme-toggle" aria-label="${msg('toggleTheme')}">
          <svg class="theme-icon theme-icon--moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>
          <svg class="theme-icon theme-icon--sun" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="3"></circle><path d="M8 1.5V3M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"></path></svg>
        </button>
      </div>
    </nav>
    <main id="main-content" class="ui-public__main" role="main">${o.body}</main>
    <footer class="ui-public__footer" role="contentinfo">
      <p>${escHtml(o.config.author.name)} · ${escHtml(o.config.site.title)}</p>
      <nav aria-label="${msg('siteTools')}">
        ${footerLinks.map((link) => `<a href="${escHtml(link.href.startsWith('/') ? prefix + link.href : link.href)}">${link.label}</a>`).join('\n        ')}
      </nav>
    </footer>
  </div>
  ${o.afterShell ?? ''}
  <script>
    (function(){
      function closeOfficial(){
        var openOfficial = document.querySelector && document.querySelector('[data-official-menu].is-open');
        if (!openOfficial) return;
        openOfficial.classList.remove('is-open');
        var toggle = openOfficial.querySelector && openOfficial.querySelector('[data-official-toggle]');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }
      document.addEventListener('click', function(event){
        var openMenu = document.querySelector && document.querySelector('details.language-menu[open]');
        if (openMenu && (!event.target || !event.target.closest || !event.target.closest('details.language-menu'))) {
          openMenu.removeAttribute('open');
        }
        var openOfficial = document.querySelector && document.querySelector('[data-official-menu].is-open');
        if (openOfficial && (!event.target || !event.target.closest || !event.target.closest('[data-official-menu]'))) {
          closeOfficial();
        }
        var officialBtn = event.target && event.target.closest && event.target.closest('[data-official-toggle]');
        if (officialBtn && officialBtn.hasAttribute && officialBtn.hasAttribute('data-official-toggle')) {
          var box = officialBtn.closest('[data-official-menu]');
          if (box) {
            var nextOpen = !box.classList.contains('is-open');
            box.classList.toggle('is-open', nextOpen);
            officialBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
          }
          return;
        }
        var a = event.target && event.target.closest && event.target.closest('a[data-language]');
        if (!a) return;
        try { localStorage.setItem('lumio_blog_lang', a.dataset.language); } catch(e) {}
        if (a.origin !== location.origin) {
          var url = new URL(a.href);
          url.searchParams.set('lumio_blog_lang', a.dataset.language);
          a.href = url.href;
        }
      });
      document.addEventListener('keydown', function(event){
        if (event.key !== 'Escape') return;
        var openMenu = document.querySelector && document.querySelector('details.language-menu[open]');
        if (openMenu) openMenu.removeAttribute('open');
        closeOfficial();
      });
      var btn=document.getElementById('ui-theme-toggle');
      if(!btn) return;
      function effective(){
        var t=document.documentElement.getAttribute('data-theme');
        return t==='dark'?'dark':'light';
      }
      function syncBtn(){
        btn.setAttribute('aria-pressed', effective()==='dark' ? 'true' : 'false');
      }
      syncBtn();
      btn.addEventListener('click',function(){
        var next=effective()==='dark'?'light':'dark';
        document.documentElement.setAttribute('data-theme',next);
        syncBtn();
        try{localStorage.setItem('theme',next);}catch(e){}
      });
    })();
  </script>
  ${o.extraScripts ?? ''}
</body>
</html>`;
}
