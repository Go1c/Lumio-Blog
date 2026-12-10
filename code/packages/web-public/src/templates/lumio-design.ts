import { msg, prefix, renderContext } from '../locale-render.js';
import { encodedSlug, docsFolderOf, isDocSourcePath, type HfAdSettings, type NoteRow, type SiteConfig } from '@opennote/core';
import { isoDate, tagsForSlug } from '../partials/shared.js';
import { esc } from './layout.js';

export interface LumioArticle {
  title: string;
  description: string;
  category: string;
  tone: string;
  date: string;
  minutes: number;
  views: string;
  href: string;
  art: string;
  /** 文章封面(frontmatter cover);有就在列表卡片上显示,没有显示默认方块动画 */
  cover?: string | null;
}

/** cover 只收站内路径或 http(s) 地址 */
function safeCover(cover: string | null | undefined): string | null {
  const v = cover?.trim();
  if (!v) return null;
  if (v.startsWith('/') && !v.startsWith('//')) return v;
  return /^https?:\/\//i.test(v) ? v : null;
}

/** 卡片缩略图内容:有封面显示封面图,没有显示默认的网格 + 方块动画 */
function thumbInner(article: LumioArticle, art: string, tag: 'div' | 'span' = 'div'): string {
  if (article.cover) {
    return `<img class="thumb__img" src="${esc(article.cover)}" alt="" loading="lazy" decoding="async">`;
  }
  return `<${tag} class="thumb__grid" aria-hidden="true"></${tag}>
          <${tag} class="thumb__art" aria-hidden="true">${art}</${tag}>`;
}

export interface LumioRowOptions {
  author?: string;
  kind?: string;
  highlight?: boolean;
}

const categoryOrder = () => [msg('rendering'), msg('performance'), msg('graphics'), msg('architecture'), msg('network'), msg('tools')];

const categoryTones = () => new Map<string, string>([
  [msg('rendering'), 't-blue'],
  [msg('performance'), 't-mint'],
  [msg('graphics'), 't-amber'],
  [msg('architecture'), 't-violet'],
  [msg('network'), 't-sky'],
  [msg('tools'), 't-rose'],
]);

export interface TagPill {
  name: string;
  count: number;
  size?: 'is-big' | 'is-mid';
  tone?: string;
}

export function buildLumioArticles(
  posts: NoteRow[],
  byTag: Map<string, NoteRow[]>,
  config?: SiteConfig,
): LumioArticle[] {
  const docsFolder = docsFolderOf(config ?? renderContext()?.config);
  return posts.map((post, index) => {
    const tags = tagsForSlug(byTag, post.slug);
    const category = pickCategory(tags);
    const tone = categoryTones().get(category) ?? toneByIndex(index);
    const bodyExcerpt = post.body_text.trim().slice(0, 96);
    const urlPrefix = isDocSourcePath(post.source_path, docsFolder) ? '/docs' : '/posts';
    return {
      title: post.title,
      description: post.summary?.trim() || bodyExcerpt || msg('articleFallback'),
      category,
      tone,
      date: isoDate(post),
      minutes: post.reading_minutes || Math.max(1, Math.round((post.word_count || 400) / 400)),
      views: `${Math.max(1.2, (post.word_count || 1200) / 780).toFixed(1)}k`,
      href: `${urlPrefix}/${encodedSlug(post)}.html`,
      art: artForTone(tone, index),
      cover: safeCover(post.cover),
    };
  });
}

export function categoryCounts(articles: LumioArticle[]): Array<{ name: string; count: number }> {
  const counts = new Map<string, number>();
  for (const article of articles) counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
  const ordered = categoryOrder().filter((name) => counts.has(name));
  const extras = [...counts.keys()].filter((name) => !categoryOrder().includes(name)).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'));
  return [...ordered, ...extras].map((name) => ({ name, count: counts.get(name) ?? 0 }));
}

export type BlogSection = 'home' | 'articles' | 'columns' | 'tags' | 'about';

export function renderBlogSubnav(active?: BlogSection): string {
  const items: Array<{ id: Exclude<BlogSection, 'home'>; label: string; href: string }> = [
    { id: 'articles', label: msg('allArticles'), href: '/articles/index.html' },
    { id: 'columns', label: msg('columns'), href: '/columns/index.html' },
    { id: 'tags', label: msg('tags'), href: '/tags/index.html' },
    { id: 'about', label: msg('about'), href: '/about.html' },
  ];
  const links = items
    .map((item) => {
      const isCurrent = active === item.id;
      return `<a class="blog-subnav__item${isCurrent ? ' is-active' : ''}" href="${prefix()}${item.href}"${isCurrent ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`;
    })
    .join('');
  return `<nav class="blog-subnav" aria-label="${msg('blogSections')}">${links}</nav>`;
}

export function renderPageHead(
  eyebrow: string,
  title: string,
  sub: string,
  activeSection?: BlogSection,
): string {
  return `
    <header class="page-head">
      <div class="page-head__grid" aria-hidden="true"></div>
      <div class="page-head__inner">
        <div class="page-head__eyebrow">${esc(eyebrow)}</div>
        <h1 class="page-head__title">${esc(title)}</h1>
        <p class="page-head__sub">${esc(sub)}</p>
        ${activeSection ? renderBlogSubnav(activeSection) : ''}
      </div>
    </header>`;
}

export function renderEmptyState(
  title = msg('noArticles'),
  body = msg('publishEmpty'),
): string {
  return `
        <section class="home-empty" aria-label="${msg('emptyState')}">
          <h2>${esc(title)}</h2>
          <p>${esc(body)}</p>
        </section>`;
}

export function renderArticleCard(article: LumioArticle, attrs = '', opts: { pinned?: boolean } = {}): string {
  const data = attrs ? ` ${attrs}` : '';
  const pin = opts.pinned ? `<span class="badge badge--pin">${msg('pinned')}</span>` : '';
  return `
    <article class="card"${data}>
      <a class="card__link" href="${prefix()}${esc(article.href)}">
        <div class="thumb ${esc(article.tone)}">
          ${thumbInner(article, article.art)}
          <span class="badge">${esc(article.category)}</span>
          ${pin}
        </div>
        <div class="card__body">
          <h3 class="card__title">${esc(article.title)}</h3>
          <p class="card__dek">${esc(article.description)}</p>
          ${renderMeta(article)}
        </div>
      </a>
    </article>`;
}

export function renderArticleRow(article: LumioArticle, opts: LumioRowOptions = {}): string {
  const tagTone = tagToneForArticle(article);
  const author = opts.author ?? 'Lumio';
  const kind = opts.kind ?? msg('articles');
  const title = opts.highlight ? highlightArticleText(article.title) : esc(article.title);
  const description = opts.highlight ? highlightArticleText(article.description) : esc(article.description);
  return `
    <a class="arow" href="${prefix()}${esc(article.href)}" data-cat="${esc(article.category)}" data-date="${esc(article.date)}" data-views="${esc(article.views)}" data-kind="${esc(kind)}">
      <span class="arow__thumb thumb ${esc(article.tone)}">
        ${thumbInner(article, article.art, 'span')}
      </span>
      <span class="arow__body">
        <span class="arow__head">
          <span class="arow__title">${title}</span>
          <span class="tag-inline${tagTone}">${esc(article.category)}</span>
        </span>
        <span class="arow__dek">${description}</span>
        <span class="arow__meta">
          <span class="arow__author">${userIcon()}${esc(author)}</span>
          <span>${calendarIcon()}${esc(article.date)}</span>
          ${article.minutes > 0 ? `<span>${clockIcon()}${article.minutes} ${msg('minutes')}</span>` : ''}
        </span>
      </span>
    </a>`;
}

export function renderFeatureArticle(article: LumioArticle): string {
  return `
    <article class="feature">
      <a class="feature__link" href="${prefix()}${esc(article.href)}">
        <div class="feature__art thumb ${esc(article.tone)}">
          ${thumbInner(article, `${article.art}
            <div class="cube c-amber float" style="--s:28px; left:30%; top:58%; animation-delay:-2.2s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>`)}
          <span class="badge">${msg('pinned')}</span>
        </div>
        <div class="feature__body">
          <span class="chip is-active">${esc(article.category)}</span>
          <h2 class="feature__title">${esc(article.title)}</h2>
          <p class="feature__dek">${esc(article.description)}</p>
          ${renderMeta(article)}
        </div>
      </a>
    </article>`;
}

export function renderHotTags(
  tags: Array<{ name: string; count: number }>,
  limit = 8,
  fallback: 'design' | 'empty' = 'design',
): string {
  if (!tags.length && fallback === 'empty') {
    return `<p class="rank__empty">${msg('noTags')}</p>`;
  }
  const source = tags;
  return source.slice(0, limit).map((tag, index) => `
    <a class="rank__item" href="${prefix()}/tags/${esc(encodeURIComponent(tag.name))}.html">
      <span class="rank__idx">${index + 1}</span>
      <span class="rank__name">${esc(tag.name)}</span>
      <span class="rank__n">${tag.count}</span>
    </a>`).join('');
}

export function renderRecentArticles(articles: LumioArticle[], limit = 4): string {
  if (!articles.length) return `<p class="rank__empty">${msg('noArticles')}</p>`;
  return articles.slice(0, limit).map((article) => `
    <a class="recent__item" href="${prefix()}${esc(article.href)}">
      <span class="recent__t">${esc(article.title)}</span>
      <span class="recent__d">${esc(article.date)}</span>
    </a>`).join('');
}

export function renderTagCloudPills(tags: Array<{ name: string; count: number; size?: 'is-big' | 'is-mid'; tone?: string }>): string {
  const source = tags;
  return source.map((tag) => {
    const size = tag.size ? ` ${tag.size}` : '';
    const tone = tag.tone ? ` ${tag.tone}` : '';
    return `<a class="tag-pill${size}${tone}" href="${prefix()}/tags/${esc(encodeURIComponent(tag.name))}.html">${esc(tag.name)}<span class="tag-pill__n">${tag.count}</span></a>`;
  }).join('');
}

function tagToneForArticle(article: LumioArticle): string {
  if (article.tone === 't-mint') return ' s-mint';
  if (article.tone === 't-amber') return ' s-amber';
  if (article.tone === 't-violet') return ' s-violet';
  if (article.tone === 't-sky') return ' s-sky';
  if (article.tone === 't-rose') return ' s-rose';
  return '';
}

function highlightArticleText(value: string): string {
  return esc(value).replace(/(渲染|优化)/g, '<mark class="hl">$1</mark>');
}


export function renderHeroScene(): string {
  return `
    <div class="hero__scene" aria-hidden="true">
      <div class="cube" style="--s:54px; left:8px; bottom:6px;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>
      <div class="cube c-mint" style="--s:54px; left:62px; bottom:6px;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>
      <div class="cube" style="--s:54px; left:116px; bottom:6px;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>
      <div class="cube c-mint" style="--s:54px; left:35px; bottom:42px;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>
      <div class="cube" style="--s:54px; left:89px; bottom:42px;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>
      <div class="cube c-amber float" style="--s:40px; right:30px; bottom:96px; animation-delay:-1s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>
      <div class="cube float" style="--s:34px; right:88px; bottom:30px; animation-delay:-2.4s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>
      ${renderPixelHeart()}
      <div class="coin float" style="right:46px; bottom:14px; animation-delay:-1.8s;"><span>★</span></div>
    </div>`;
}

export function renderAdSlot(config: SiteConfig): string {
  const ads = homeAdsFromConfig(config);
  if (ads.length === 0) return '';
  const slides = ads.map(renderHomeAdSlide).filter(Boolean);
  if (slides.length === 0) return '';
  const nav = slides.length > 1
    ? `
      <button class="adcar__nav adcar__nav--prev" type="button" data-adcar-prev aria-label="${msg('previousSlide')}">${chevronLeftIcon()}</button>
      <button class="adcar__nav adcar__nav--next" type="button" data-adcar-next aria-label="${msg('nextSlide')}">${chevronRightIcon()}</button>
      <div class="adcar__dots" data-adcar-dots></div>`
    : '';
  return `
    <div class="adcar" data-adcar aria-label="${msg('ad')}">
      <span class="ad__label">${msg('sponsored')}</span>
      <div class="adcar__track" data-adcar-track>${slides.join('')}</div>
      ${nav}
    </div>
    ${slides.length > 1 ? renderAdCarouselScript() : ''}`;
}

export function homeAdsFromConfig(config: SiteConfig): HfAdSettings[] {
  const configured = config.home?.ads
    ?.filter((ad) => ad.enabled !== false && (ad.slot ?? 'home') === 'home');
  if (configured && configured.length > 0) return configured;

  const legacy = config.home?.ad;
  if (legacy?.enabled) {
    return [{ ...legacy, slot: 'home', tone: legacy.tone ?? 'blue' }];
  }
  return [];
}

function homeAdHref(href: string | undefined): string | null {
  if (!href) return null;
  const value = href.trim();
  return /^https?:\/\//i.test(value) ? value : null;
}

function renderHomeAdSlide(ad: HfAdSettings): string {
  const href = homeAdHref(ad.cta_href);
  if (!href) return '';
  const tone = ad.tone ?? toneFromAccent(ad.accent);
  const title = ad.title || ad.name || msg('adSlot');
  const desc = ad.body && !/^https?:\/\/\S+\.(?:png|jpe?g|webp|gif|avif)(?:[?#].*)?$/i.test(ad.body)
    ? ad.body
    : msg('adHelp');
  return `
    <a class="adcar__slide t-${esc(tone)}" href="${esc(href)}" target="_blank" rel="noopener sponsored">
      <span class="adcar__mark" aria-hidden="true">${adIcon(tone)}</span>
      <span class="adcar__txt">
        <span class="adcar__t">${esc(title)}</span>
        <span class="adcar__d">${esc(desc)}</span>
      </span>
      <span class="adcar__cta">${esc(ad.cta_label || msg('more'))}</span>
    </a>`;
}

function toneFromAccent(accent: string | undefined): 'blue' | 'mint' | 'amber' | 'violet' | 'sky' | 'rose' {
  if (!accent) return 'blue';
  const s = accent.toLowerCase();
  if (/mint|green|#5de2c6|#46c9a6|#1f9e80/.test(s)) return 'mint';
  if (/amber|orange|#ffb86b|#f39a47/.test(s)) return 'amber';
  if (/violet|purple|#9b7ff0|#7b5be0/.test(s)) return 'violet';
  if (/sky|cyan|#4fa0e8|#86c8ff/.test(s)) return 'sky';
  if (/rose|pink|#e0658e|#c2415b/.test(s)) return 'rose';
  return 'blue';
}

function adIcon(tone: string): string {
  if (tone === 'violet') {
    return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H4z"></path><path d="M2 20h20M8 16v4M16 16v4"></path></svg>';
  }
  if (tone === 'mint' || tone === 'sky') {
    return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v14H4z"></path><path d="M8 3v4M16 3v4M4 10h16"></path></svg>';
  }
  return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l16-7-4 16-4-6-8-3z"></path></svg>';
}

function chevronLeftIcon(): string {
  return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3L5 8l5 5"></path></svg>';
}

function chevronRightIcon(): string {
  return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5"></path></svg>';
}

function renderAdCarouselScript(): string {
  return `<script>
  (function () {
    var car = document.querySelector('[data-adcar]');
    if (!car) return;
    var track = car.querySelector('[data-adcar-track]');
    var dotsBox = car.querySelector('[data-adcar-dots]');
    if (!track || !dotsBox) return;
    var slides = Array.prototype.slice.call(track.children);
    if (slides.length < 2) return;
    var index = 0;
    var timer = 0;
    slides.forEach(function (_, n) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'adcar__dot' + (n === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', '${msg('slide', '%n')}'.replace('%n', n + 1));
      dot.addEventListener('click', function () { go(n); reset(); });
      dotsBox.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsBox.children);
    function go(n) {
      index = (n + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      dots.forEach(function (dot, k) { dot.classList.toggle('is-active', k === index); });
    }
    function next() { go(index + 1); }
    function start() { timer = window.setInterval(next, 4500); }
    function stop() { window.clearInterval(timer); }
    function reset() { stop(); start(); }
    var nextBtn = car.querySelector('[data-adcar-next]');
    var prevBtn = car.querySelector('[data-adcar-prev]');
    if (nextBtn) nextBtn.addEventListener('click', function () { next(); reset(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { go(index - 1); reset(); });
    car.addEventListener('mouseenter', stop);
    car.addEventListener('mouseleave', start);
    start();
  })();
  </script>`;
}

function renderMeta(article: LumioArticle): string {
  return `
    <div class="card__meta">
      <span>${calendarIcon()}${esc(article.date)}</span>
      <span>${clockIcon()}${article.minutes} ${msg('minutes')}</span>
    </div>`;
}

function pickCategory(tags: string[]): string {
  if (!tags.length) return msg('articles');
  const normalized = tags.join(' ').toLowerCase();
  if (/渲染|render|gpu|draw|光栅/.test(normalized)) return msg('rendering');
  if (/性能|perf|优化|内存|gc|profile/.test(normalized)) return msg('performance');
  if (/shader|图形|lighting|光照|阴影/.test(normalized)) return msg('graphics');
  if (/架构|ecs|engine|系统|模块/.test(normalized)) return msg('architecture');
  if (/网络|同步|net|server|socket/.test(normalized)) return msg('network');
  if (/工具|tool|workflow|自动化|cli/.test(normalized)) return msg('tools');
  return tags[0] ?? msg('articles');
}

function toneByIndex(index: number): string {
  return ['t-blue', 't-mint', 't-amber', 't-violet', 't-sky', 't-rose'][index % 6] ?? 't-blue';
}

function artForTone(tone: string, index: number): string {
  if (tone === 't-mint') {
    return `<div class="cube c-mint float" style="--s:42px; left:50%; top:46%; margin:-21px 0 0 -21px; animation-delay:-${index % 3}s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>`;
  }
  if (tone === 't-amber') {
    return `<div class="orb"></div><div class="cube c-amber float" style="--s:30px; left:64%; top:60%; animation-delay:-1.2s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>`;
  }
  if (tone === 't-violet') {
    return `<div class="cube float" style="--s:30px; left:30%; top:36%; --t:#D9D2FF; --r:#B5A6FF; --l:#8E76F0;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div><div class="cube float" style="--s:30px; left:54%; top:52%; --t:#D9D2FF; --r:#B5A6FF; --l:#8E76F0; animation-delay:-1.6s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>`;
  }
  if (tone === 't-sky') {
    return `<div class="cube float" style="--s:30px; left:24%; top:34%; --t:#BFE6FF; --r:#86C8FF; --l:#4FA0E8;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div><div class="cube float" style="--s:30px; left:58%; top:34%; --t:#BFE6FF; --r:#86C8FF; --l:#4FA0E8; animation-delay:-1s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div><div class="cube float" style="--s:30px; left:41%; top:58%; --t:#BFE6FF; --r:#86C8FF; --l:#4FA0E8; animation-delay:-2s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>`;
  }
  if (tone === 't-rose') {
    return `<div class="cube c-pink float" style="--s:40px; left:50%; top:46%; margin:-20px 0 0 -20px;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>`;
  }
  return `<div class="cube float" style="--s:38px; left:50%; top:42%; margin:-19px 0 0 -42px;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div><div class="cube c-mint float" style="--s:30px; left:50%; top:54%; margin:-15px 0 0 6px; animation-delay:-1.4s;"><i class="f-t"></i><i class="f-l"></i><i class="f-r"></i></div>`;
}

function renderPixelHeart(): string {
  return `
    <div class="px-heart float" style="--s:8px; right:140px; bottom:108px; animation-delay:-.6s;">
      <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
    </div>`;
}

function calendarIcon(): string {
  return '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="3.5" width="11" height="10" rx="1.5"></rect><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" stroke-linecap="round"></path></svg>';
}

function clockIcon(): string {
  return '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="5.5"></circle><path d="M8 5v3l2 1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
}


function userIcon(): string {
  return '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="9" r="3.4"></circle><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"></path></svg>';
}

export const LUMIO_CSS = `
:root {
  --primary: #7C8CFF;
  --primary-d: #6171F0;
  --secondary: #5DE2C6;
  --accent: #FFB86B;
  --bg: #F7FAFF;
  --ink: #1E2A3A;
  --muted: #6B7894;
  --faint: #9AA6BE;
  --line: #E7ECF6;
  --card: #FFFFFF;
  --radius: 18px;
  --radius-sm: 12px;
  --shadow-card: 0 1px 2px rgba(30,42,58,.04), 0 10px 30px -12px rgba(53,68,120,.18);
  --shadow-pop: 0 18px 50px -16px rgba(53,68,120,.40);
  --font-zh: 'Noto Sans SC', 'Inter', sans-serif;
  --font: 'Inter', 'Noto Sans SC', sans-serif;
  --sans: var(--font);
  --accent-soft: #ECEFFF;
  --accent-2: var(--primary-d);
  --line-strong: #D4DCF5;
}

html[data-theme="dark"] {
  --primary: #8190FF;
  --primary-d: #A4B1FF;
  --bg: #0B0D12;
  --ink: #F3F5F9;
  --muted: #98A1B3;
  --faint: #6B7385;
  --line: rgba(255,255,255,.08);
  --card: #13161E;
  --accent-soft: rgba(129,144,255,.15);
  --accent-2: #A4B1FF;
  --line-strong: rgba(255,255,255,.14);
  --shadow-card: 0 1px 2px rgba(0,0,0,.45), 0 12px 28px -12px rgba(0,0,0,.75);
  --shadow-pop: 0 20px 48px -14px rgba(0,0,0,.85);
  color-scheme: dark;
}

body.ui-public.lumio-public {
  --primary: #7C8CFF;
  --primary-d: #6171F0;
  --secondary: #5DE2C6;
  --accent: #FFB86B;
  --bg: #F7FAFF;
  --ink: #1E2A3A;
  --muted: #6B7894;
  --faint: #9AA6BE;
  --line: #E7ECF6;
  --card: #FFFFFF;
  --radius: 18px;
  --radius-sm: 12px;
  --shadow-card: 0 1px 2px rgba(30,42,58,.04), 0 10px 30px -12px rgba(53,68,120,.18);
  --shadow-pop: 0 18px 50px -16px rgba(53,68,120,.40);
  --font-zh: 'Noto Sans SC', 'Inter', sans-serif;
  --font: 'Inter', 'Noto Sans SC', sans-serif;
  --sans: var(--font);
  --accent-soft: #ECEFFF;
  --accent-2: var(--primary-d);
  --line-strong: #D4DCF5;
  color-scheme: light;
  font-family: var(--font);
  color: var(--ink);
  background: var(--card);
  min-height: 100vh;
  padding: 0;
  line-height: 1.55;
  overflow-x: clip;
}
html { --nav-h: 59px; scrollbar-gutter: stable; }
.shell {
  position: relative;
  max-width: 100%;
  min-height: 100vh;
  margin: 0;
  background: var(--card);
  border: 0;
  border-radius: 0;
  box-shadow: none;
  overflow: visible;
}
.body, .post-page { max-width: 1520px; margin: 0 auto; }
.ui-public__main { max-width: none; margin: 0; padding: 0; }
.ui-public__footer {
  display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px;
  max-width: none;
  margin: 0;
  padding: 18px 34px 22px;
  border-top: 1px solid var(--line);
  color: var(--faint);
  font: 500 12px/1.5 var(--font);
  background: rgba(255,255,255,.72);
}
.ui-public__footer nav { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.ui-public__footer a { color: var(--muted); }
.ui-public__footer p { margin: 0; }

.ui-public__nav.nav {
  position: sticky;
  top: 0;
  height: auto;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 12px;
  padding: 10px 20px;
  z-index: 35;
  width: 100%;
  border-radius: 0;
  border-bottom: 1px solid var(--line);
  background: rgba(255,255,255,.78);
  backdrop-filter: blur(8px);
}
.brand { display: flex; align-items: center; gap: 12px; color: inherit; text-decoration: none; }
.brand:hover { text-decoration: none; }
.brand__mark {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: linear-gradient(150deg, var(--primary), #9AA6FF);
  box-shadow: 0 6px 14px -5px rgba(124,140,255,.7), inset 0 1px 0 rgba(255,255,255,.4);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.brand__pix { display: grid; grid-template-columns: repeat(3, 5px); grid-template-rows: repeat(3, 5px); gap: 1.5px; }
.brand__pix i { background: #fff; border-radius: 1px; }
.brand__pix i:nth-child(2),
.brand__pix i:nth-child(4),
.brand__pix i:nth-child(6),
.brand__pix i:nth-child(8) { opacity: .35; }
.brand__txt { line-height: 1; }
.brand__name { display: block; font-weight: 800; font-size: 17px; letter-spacing: .02em; color: var(--ink); }
.brand__sub { display: block; font-size: 10.5px; font-weight: 700; letter-spacing: .22em; color: var(--faint); margin-top: 2px; }
.nav__links { display: flex; gap: 2px; margin: 0 0 0 4px; padding: 0; list-style: none; flex-shrink: 0; }
.nav__link {
  display: inline-block;
  font-family: var(--font-zh);
  font-size: 14px;
  font-weight: 500;
  color: var(--muted);
  padding: 6px 10px;
  border-radius: 9px;
  cursor: pointer;
  position: relative;
  white-space: nowrap;
  text-decoration: none;
  transition: color .15s, background .15s;
}
.nav__link:hover { color: var(--ink); background: #F1F4FC; text-decoration: none; }
.nav__link.is-active,
.ui-public__nav-link[aria-current="page"] { color: var(--primary-d); font-weight: 700; }
.nav__link.is-active::after,
.ui-public__nav-link[aria-current="page"]::after {
  content: "";
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 1px;
  height: 2.5px;
  border-radius: 2px;
  background: var(--primary);
}
.nav__spacer { flex: 1 1 8px; min-width: 4px; }
.search {
  display: flex;
  align-items: center;
  gap: 7px;
  width: auto;
  flex: 0 1 172px;
  min-width: 108px;
  height: 36px;
  padding: 0 11px;
  background: #F3F6FD;
  border: 1px solid var(--line);
  border-radius: 10px;
  color: var(--faint);
  transition: border-color .15s, background .15s;
}
.search:focus-within { border-color: var(--primary); background: #fff; }
.search input {
  border: 0;
  background: transparent;
  outline: none;
  flex: 1;
  min-width: 0;
  font-family: var(--font-zh);
  font-size: 13px;
  color: var(--ink);
}
.search input::placeholder { color: var(--faint); }
.icon-btn {
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: #F3F6FD;
  color: var(--muted);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: .15s;
  padding: 0;
}
.icon-btn:hover { color: var(--primary-d); border-color: #C9D3F5; background: #fff; }

.body { display: grid; grid-template-columns: 380px minmax(0, 1fr); }
.hero {
  position: relative;
  overflow: hidden;
  color: var(--ink);
  padding: 48px 38px;
  background: linear-gradient(160deg, #DCE4FF 0%, #E4ECFF 38%, #DFF7F0 100%);
  display: flex;
  flex-direction: column;
}
.hero__deco { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.hero__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(124,140,255,.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(124,140,255,.12) 1px, transparent 1px);
  background-size: 26px 26px;
  -webkit-mask-image: linear-gradient(160deg, #000 5%, transparent 55%);
          mask-image: linear-gradient(160deg, #000 5%, transparent 55%);
}
.hero__eyebrow {
  position: relative;
  font-family: var(--font);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: var(--primary-d);
  margin-bottom: 16px;
}
.hero__title {
  position: relative;
  font-size: 52px;
  line-height: 1.02;
  font-weight: 800;
  letter-spacing: -.02em;
  color: #243056;
  margin: 0 0 18px;
}
.hero__title em { font-style: normal; display: block; }
.hero__sub {
  position: relative;
  font-family: var(--font-zh);
  font-size: 15px;
  font-weight: 500;
  color: #4D5B7E;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 0 0 30px;
}
.hero__sub b { font-weight: 700; color: #3A4A6E; }
.dot { width: 4px; height: 4px; border-radius: 50%; background: var(--secondary); }
.btn-primary {
  position: relative;
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-zh);
  font-size: 14.5px;
  font-weight: 700;
  color: #fff;
  padding: 13px 22px;
  border: 0;
  border-radius: 13px;
  cursor: pointer;
  background: linear-gradient(135deg, var(--primary), var(--primary-d));
  box-shadow: 0 12px 26px -10px rgba(97,113,240,.85), inset 0 1px 0 rgba(255,255,255,.35);
  transition: transform .15s, box-shadow .15s;
  text-decoration: none;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 18px 32px -10px rgba(97,113,240,.9); text-decoration: none; }
.btn-primary svg { transition: transform .15s; }
.btn-primary:hover svg { transform: translateX(3px); }
.hero__scene { margin-top: auto; position: relative; height: 190px; }

.cube {
  --s: 46px;
  --t: #C7D0FF;
  --l: #6E80F5;
  --r: #98A6FF;
  position: absolute;
  width: var(--s);
  height: var(--s);
  transform-style: preserve-3d;
  transform: rotateX(-24deg) rotateZ(-45deg);
}
.cube i { position: absolute; width: var(--s); height: var(--s); border-radius: 3px; backface-visibility: hidden; }
.cube .f-t { background: var(--t); transform: rotateX(90deg) translateZ(calc(var(--s) / 2)); }
.cube .f-r { background: var(--r); transform: translateZ(calc(var(--s) / 2)); }
.cube .f-l { background: var(--l); transform: rotateY(-90deg) translateZ(calc(var(--s) / 2)); }
.cube.c-mint { --t: #B6F2E4; --l: #43C9AD; --r: #6FE0C9; }
.cube.c-amber { --t: #FFE0B8; --l: #F39A47; --r: #FFC078; }
.cube.c-pink { --t: #FFCEDD; --l: #F0658E; --r: #FF93B4; }
@keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
.float { animation: bob 4s ease-in-out infinite; }
@keyframes bobcube {
  0%,100% { transform: translateY(0) rotateX(-24deg) rotateZ(-45deg); }
  50% { transform: translateY(-8px) rotateX(-24deg) rotateZ(-45deg); }
}
.cube.float { animation: bobcube 4s ease-in-out infinite; }
.px-heart { position: absolute; display: grid; grid-template-columns: repeat(5, var(--s)); grid-template-rows: repeat(5, var(--s)); gap: 1px; }
.px-heart i { background: transparent; border-radius: 1px; }
.px-heart i:nth-child(2), .px-heart i:nth-child(4),
.px-heart i:nth-child(6), .px-heart i:nth-child(7), .px-heart i:nth-child(8), .px-heart i:nth-child(9), .px-heart i:nth-child(10),
.px-heart i:nth-child(11), .px-heart i:nth-child(12), .px-heart i:nth-child(13), .px-heart i:nth-child(14), .px-heart i:nth-child(15),
.px-heart i:nth-child(17), .px-heart i:nth-child(18), .px-heart i:nth-child(19),
.px-heart i:nth-child(23) { background: #FF7EA6; box-shadow: inset 0 -2px 0 rgba(0,0,0,.08); }
.coin {
  position: absolute;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #FFE08A, #FFB86B 70%);
  border: 3px solid #F59E4B;
  display: grid;
  place-items: center;
  color: #C9742B;
  font-size: 15px;
  font-weight: 800;
  box-shadow: 0 4px 10px -3px rgba(245,158,75,.7);
}
.orb {
  position: absolute;
  left: 30%;
  top: 30%;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 34%, #FFFFFF 0%, #FFD8A8 32%, #FFA85B 70%, #FF8C3B 100%);
  box-shadow: 0 0 0 6px rgba(255,184,107,.25), 0 0 26px 4px rgba(255,168,91,.55);
}
.orb::after {
  content: "";
  position: absolute;
  top: -6px;
  right: -2px;
  width: 14px;
  height: 14px;
  background: radial-gradient(circle, #fff, transparent 70%);
}

.hero,
.content { min-width: 0; }
.content { padding: 20px 24px 32px; display: flex; flex-direction: column; }
.sec-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.sec-title,
.section-title {
  font-family: var(--font-zh);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: .01em;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}
.section-title { font-size: 20px; margin: 6px 0 16px; }
.sec-title::before,
.section-title::before { content: ""; width: 3.5px; height: 16px; border-radius: 2px; background: var(--primary); }
.section-title::before { height: 18px; }
.sec-more {
  font-family: var(--font-zh);
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  text-decoration: none;
  transition: color .15s, gap .15s;
}
.sec-more:hover { color: var(--primary-d); gap: 8px; text-decoration: none; }
.grid,
.grid-4 { display: grid; grid-template-columns: repeat(auto-fill, minmax(228px, 1fr)); gap: 14px; }
@media (min-width: 1500px) {
  .grid--lead:has(> :nth-child(4)) { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
.grid + .grid { margin-top: 14px; }
.card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: transform .18s, box-shadow .18s, border-color .18s;
}
.card:hover { transform: translateY(-3px); box-shadow: var(--shadow-pop); border-color: #D4DCF5; }
.card__link { color: inherit; text-decoration: none; display: flex; flex-direction: column; flex: 1; }
.card__link:hover { text-decoration: none; }
.thumb {
  position: relative;
  height: 132px;
  overflow: hidden;
  display: grid;
  place-items: center;
}
.card .thumb {
  height: auto;
  aspect-ratio: 16 / 9;
}
.card .orb {
  width: 48px;
  height: 48px;
}
.thumb__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px);
  background-size: 22px 22px;
  opacity: .6;
}
.thumb.t-blue { background: linear-gradient(150deg, #E5EAFF, #D6DEFF); }
.thumb.t-mint { background: linear-gradient(150deg, #DFF7F1, #C9F1E6); }
.thumb.t-amber { background: linear-gradient(150deg, #FFEFD9, #FFE0BC); }
.thumb.t-violet { background: linear-gradient(150deg, #ECE6FF, #DCD2FF); }
.thumb.t-sky { background: linear-gradient(150deg, #DDF0FF, #C6E6FF); }
.thumb.t-rose { background: linear-gradient(150deg, #FFE6EE, #FFD3E0); }
.badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  font-family: var(--font-zh);
  font-size: 11.5px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 8px;
  background: rgba(255,255,255,.88);
  color: var(--ink);
  box-shadow: 0 2px 6px rgba(30,42,58,.08);
  backdrop-filter: blur(4px);
}
.thumb__art { position: relative; width: 100%; height: 100%; }
.thumb__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.thumb .badge { z-index: 1; }
.badge.badge--pin { left: auto; right: 12px; background: var(--primary-d); color: #fff; }
.card .badge {
  top: 8px;
  left: 8px;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 6px;
}
.card .badge.badge--pin { left: auto; right: 8px; }
.thumb__art .cube { left: 50%; top: 50%; }
.card__body { padding: 12px 13px 11px; display: flex; flex-direction: column; flex: 1; }
.card__title {
  font-family: var(--font-zh);
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0;
  margin: 0 0 6px;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card:hover .card__title { color: var(--primary-d); }
.card__dek {
  font-family: var(--font-zh);
  font-size: 12.5px;
  font-weight: 400;
  color: var(--muted);
  line-height: 1.55;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}
.card__meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  font-family: var(--font);
  font-size: 11.5px;
  font-weight: 500;
  color: var(--faint);
  flex-wrap: wrap;
}
.card__meta span { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }

.ad,
.adcar {
  margin: 18px 0;
  position: relative;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  display: block;
}
.ad {
  background: repeating-linear-gradient(45deg, #F3F6FD 0 12px, #EEF2FB 12px 24px);
}
.ad__label {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 3;
  font-family: var(--font);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--faint);
  padding: 3px 8px;
  border-radius: 7px;
  background: rgba(255,255,255,.85);
  border: 1px solid var(--line);
  backdrop-filter: blur(4px);
}
.ad__link { display: block; text-decoration: none; color: inherit; }
.ad__link:hover { text-decoration: none; }
.ad__img { display: block; width: 100%; height: auto; }
.ad__ph { display: flex; align-items: center; gap: 16px; padding: 22px 26px; min-height: 104px; }
.ad__ph-mark {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  flex-shrink: 0;
  background: linear-gradient(150deg, var(--primary), #9AA6FF);
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 8px 18px -8px rgba(124,140,255,.8);
}
.ad__ph-txt { line-height: 1.5; }
.ad__ph-title { display: block; font-family: var(--font-zh); font-size: 15px; font-weight: 700; color: var(--ink); }
.ad__ph-sub { display: block; font-family: var(--font-zh); font-size: 12.5px; color: var(--muted); margin-top: 3px; }
.adcar { background: #fff; }
.adcar__track {
  display: flex;
  transition: transform .5s cubic-bezier(.4,.1,.2,1);
}
.adcar__slide {
  flex: 0 0 100%;
  display: flex;
  align-items: center;
  gap: 18px;
  min-height: 104px;
  padding: 22px 26px;
  color: inherit;
  text-decoration: none;
}
.adcar__slide:hover { text-decoration: none; }
.adcar__slide.t-blue { background: linear-gradient(100deg, #EEF2FF, #E0E7FF); }
.adcar__slide.t-violet { background: linear-gradient(100deg, #F1EDFF, #E6DCFF); }
.adcar__slide.t-mint { background: linear-gradient(100deg, #E6F8F2, #D6F2E8); }
.adcar__slide.t-amber { background: linear-gradient(100deg, #FFF4E6, #FFE8CC); }
.adcar__slide.t-sky { background: linear-gradient(100deg, #E5F4FF, #D6ECFF); }
.adcar__slide.t-rose { background: linear-gradient(100deg, #FFF0F5, #FFE1EB); }
.adcar__mark {
  width: 54px;
  height: 54px;
  border-radius: 14px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(150deg, var(--primary), #9AA6FF);
  box-shadow: 0 8px 18px -8px rgba(124,140,255,.8);
}
.adcar__slide.t-violet .adcar__mark { background: linear-gradient(150deg, #9B7FF0, #7B5BE0); box-shadow: 0 8px 18px -8px rgba(123,91,224,.8); }
.adcar__slide.t-mint .adcar__mark { background: linear-gradient(150deg, #46C9A6, #1F9E80); box-shadow: 0 8px 18px -8px rgba(31,158,128,.7); }
.adcar__slide.t-amber .adcar__mark { background: linear-gradient(150deg, #FFB86B, #F39A47); box-shadow: 0 8px 18px -8px rgba(243,154,71,.75); }
.adcar__slide.t-sky .adcar__mark { background: linear-gradient(150deg, #86C8FF, #4FA0E8); box-shadow: 0 8px 18px -8px rgba(79,160,232,.72); }
.adcar__slide.t-rose .adcar__mark { background: linear-gradient(150deg, #F48BB0, #C2415B); box-shadow: 0 8px 18px -8px rgba(194,65,91,.65); }
.adcar__txt {
  flex: 1;
  min-width: 0;
  line-height: 1.5;
}
.adcar__t {
  display: block;
  font-family: var(--font-zh);
  font-size: 17px;
  font-weight: 800;
  color: #243056;
}
.adcar__d {
  display: block;
  margin-top: 3px;
  font-family: var(--font-zh);
  font-size: 13px;
  color: #4D5B7E;
}
.adcar__cta {
  flex-shrink: 0;
  padding: 11px 20px;
  border-radius: 12px;
  font-family: var(--font-zh);
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, var(--primary), var(--primary-d));
  box-shadow: 0 10px 20px -10px rgba(97,113,240,.9);
  transition: transform .15s;
}
.adcar__slide:hover .adcar__cta { transform: translateY(-2px); }
.adcar__nav {
  position: absolute;
  top: 50%;
  z-index: 4;
  width: 34px;
  height: 34px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: rgba(255,255,255,.9);
  color: var(--muted);
  cursor: pointer;
  display: grid;
  place-items: center;
  opacity: 0;
  transform: translateY(-50%);
  transition: opacity .18s, background .15s, color .15s;
  backdrop-filter: blur(4px);
}
.adcar:hover .adcar__nav { opacity: 1; }
.adcar__nav:hover { color: var(--primary-d); background: #fff; }
.adcar__nav--prev { left: 12px; }
.adcar__nav--next { right: 12px; }
.adcar__dots {
  position: absolute;
  left: 50%;
  bottom: 12px;
  z-index: 4;
  display: flex;
  gap: 7px;
  transform: translateX(-50%);
}
.adcar__dot {
  width: 7px;
  height: 7px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(40,54,110,.25);
  cursor: pointer;
  transition: .2s;
}
.adcar__dot.is-active {
  width: 20px;
  border-radius: 4px;
  background: var(--primary-d);
}

.subscribe {
  margin-top: 22px;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 20px 24px;
  border-radius: var(--radius);
  background: linear-gradient(120deg, #F3F6FF, #EEFBF6);
  border: 1px solid var(--line);
}
.subscribe__icon {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  flex-shrink: 0;
  background: linear-gradient(150deg, var(--primary), #9AA6FF);
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 8px 18px -8px rgba(124,140,255,.8);
}
.subscribe__txt { flex: 1; }
.subscribe__title { font-family: var(--font-zh); font-size: 15px; font-weight: 700; }
.subscribe__sub { font-family: var(--font-zh); font-size: 12.5px; color: var(--muted); margin-top: 2px; }
.subscribe__form { display: flex; gap: 10px; }
.subscribe__form input {
  width: 200px;
  height: 42px;
  padding: 0 14px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: #fff;
  outline: none;
  font-family: var(--font-zh);
  font-size: 13.5px;
  color: var(--ink);
}
.subscribe__form input::placeholder { color: var(--faint); }
.subscribe__form input:focus { border-color: var(--primary); }
.subscribe__form button {
  height: 42px;
  padding: 0 22px;
  border: 0;
  border-radius: 11px;
  cursor: pointer;
  font-family: var(--font-zh);
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, var(--primary), var(--primary-d));
  box-shadow: 0 10px 20px -9px rgba(97,113,240,.85);
  transition: transform .15s;
}
.subscribe__form button:hover { transform: translateY(-2px); }

.page-head {
  padding: 40px 34px 26px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(160deg, #EEF2FF 0%, #F2F6FF 45%, #ECFBF5 100%);
  border-bottom: 1px solid var(--line);
}
.page-head__grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(124,140,255,.10) 1px, transparent 1px),
    linear-gradient(90deg, rgba(124,140,255,.10) 1px, transparent 1px);
  background-size: 26px 26px;
  -webkit-mask-image: linear-gradient(160deg, #000 5%, transparent 60%);
          mask-image: linear-gradient(160deg, #000 5%, transparent 60%);
}
.page-head__eyebrow {
  position: relative;
  font-family: var(--font);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: var(--primary-d);
  margin-bottom: 12px;
}
.page-head__title {
  position: relative;
  font-size: 40px;
  line-height: 1.04;
  font-weight: 800;
  letter-spacing: -.02em;
  color: #243056;
  margin: 0 0 12px;
}
.page-head__sub {
  position: relative;
  font-family: var(--font-zh);
  font-size: 15px;
  font-weight: 500;
  color: #4D5B7E;
  max-width: 560px;
  margin: 0;
}
.page { padding: 24px clamp(18px, 2.4vw, 32px) 36px; }
.page:not(.post-page) { max-width: 1440px; margin: 0 auto; }
.chips { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 24px; }
.chip {
  font-family: var(--font-zh);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
  padding: 8px 15px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: #fff;
  cursor: pointer;
  transition: .15s;
  text-decoration: none;
  white-space: nowrap;
}
.chip:hover { color: var(--primary-d); border-color: #C9D3F5; text-decoration: none; }
.chip.is-active {
  color: #fff;
  background: linear-gradient(135deg, var(--primary), var(--primary-d));
  border-color: transparent;
  box-shadow: 0 8px 18px -9px rgba(97,113,240,.85);
}
.chip__n { opacity: .65; font-weight: 700; margin-left: 4px; }
.feature {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--card);
  margin-bottom: 24px;
  cursor: pointer;
  transition: transform .18s, box-shadow .18s;
}
.feature:hover { transform: translateY(-3px); box-shadow: var(--shadow-pop); }
.feature__link { display: grid; grid-template-columns: 1.1fr 1fr; color: inherit; text-decoration: none; }
.feature__link:hover { text-decoration: none; }
.feature__art { min-height: 240px; height: auto; }
.feature__body { padding: 30px; display: flex; flex-direction: column; justify-content: center; }
.feature__body .chip { align-self: flex-start; margin-bottom: 4px; cursor: default; }
.feature__title { font-family: var(--font-zh); font-size: 25px; font-weight: 700; line-height: 1.25; margin: 10px 0 12px; }
.feature__dek { font-family: var(--font-zh); font-size: 14px; color: var(--muted); line-height: 1.65; margin: 0 0 18px; }

.cols { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }
.col-card {
  display: grid;
  grid-template-columns: 132px 1fr;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--card);
  cursor: pointer;
  text-decoration: none;
  color: var(--ink);
  transition: transform .18s, box-shadow .18s, border-color .18s;
}
.col-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-pop); border-color: #D4DCF5; text-decoration: none; }
.col-card__cover { position: relative; display: grid; place-items: center; min-height: 168px; }
.col-card__body { padding: 20px; display: flex; flex-direction: column; }
.col-card__name { font-family: var(--font-zh); font-size: 18px; font-weight: 700; margin-bottom: 7px; }
.col-card__dek {
  font-family: var(--font-zh);
  font-size: 13px;
  color: var(--muted);
  line-height: 1.6;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}
.col-card__list { flex: 1; margin: 0 0 4px; padding: 0; list-style: none; }
.col-card__list li {
  font-family: var(--font-zh);
  font-size: 13px;
  color: var(--muted);
  line-height: 1.7;
  padding-left: 14px;
  position: relative;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.col-card__list li::before { content: '·'; position: absolute; left: 2px; color: var(--faint); }
.col-card__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 16px; }
.col-card__count { font-family: var(--font); font-size: 12.5px; font-weight: 600; color: var(--faint); display: inline-flex; align-items: center; gap: 6px; }
.cols__meta { font-family: var(--font); font-size: 13px; font-weight: 600; color: var(--faint); margin: 0 0 14px; }
.col-ads { display: grid; gap: 12px; margin-bottom: 20px; }
.col-ad {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 18px 20px;
  border-radius: var(--radius);
  border: 1px solid #E3E9F8;
  background: var(--surface, #fff);
  text-decoration: none;
  transition: transform .15s ease, box-shadow .15s ease;
}
.col-ad:hover { transform: translateY(-2px); box-shadow: var(--shadow-pop); text-decoration: none; }
.col-ad .ad__label { font-family: var(--font); font-size: 11px; font-weight: 700; letter-spacing: .04em; color: var(--faint); text-transform: uppercase; }
.col-ad__title { font-family: var(--font-zh); font-size: 16px; font-weight: 700; color: var(--ink); }
.col-ad__body { font-family: var(--font-zh); font-size: 13px; color: var(--muted); line-height: 1.6; }
.col-ad__cta { align-self: flex-start; margin-top: 6px; font-family: var(--font); font-size: 13px; font-weight: 600; color: var(--accent, #4a6cf7); }
.btn-ghost {
  font-family: var(--font-zh);
  font-size: 13px;
  font-weight: 700;
  color: var(--primary-d);
  padding: 7px 14px;
  border-radius: 9px;
  border: 1px solid #C9D3F5;
  background: #F3F6FF;
  cursor: pointer;
  transition: .15s;
  white-space: nowrap;
}
.col-card:hover .btn-ghost,
.btn-ghost:hover { background: var(--primary); color: #fff; border-color: transparent; }

.tagcloud { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 32px; }
.tagcloud .tag-pill {
  font-family: var(--font-zh);
  font-weight: 700;
  text-decoration: none;
  border-radius: 12px;
  padding: 12px 18px;
  cursor: pointer;
  transition: transform .15s, box-shadow .15s;
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  color: var(--ink);
  border: 1px solid var(--line);
  background: #fff;
}
.tag-pill:hover { transform: translateY(-3px); box-shadow: var(--shadow-card); text-decoration: none; }
.tag-pill .tag-pill__n {
  font-family: var(--font);
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  padding: 1px 8px;
  border-radius: 20px;
  background: var(--primary);
}
.tag-pill.s-mint .tag-pill__n { background: #2BB89B; }
.tag-pill.s-amber .tag-pill__n { background: #E8902F; }
.tag-pill.s-violet .tag-pill__n { background: #8E76F0; }
.tag-pill.s-sky .tag-pill__n { background: #4FA0E8; }
.tag-pill.s-rose .tag-pill__n { background: #F0658E; }
.tag-pill.is-big { font-size: 19px; }
.tag-pill.is-mid { font-size: 16px; }

.layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 28px; align-items: start; }
.layout--post { grid-template-columns: minmax(0, 1fr) 268px; gap: 34px; }
.list-bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; flex-wrap: wrap; }
.list-bar .chips { margin-bottom: 0; }
.sortbox {
  position: relative;
  font-family: var(--font-zh);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 13px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: #fff;
  cursor: pointer;
  white-space: nowrap;
  transition: .15s;
}
.sortbox:hover { border-color: #C9D3F5; }
.sortbox svg { color: var(--faint); }
.alist { display: flex; flex-direction: column; gap: 14px; }
.arow {
  display: grid;
  grid-template-columns: 116px minmax(0, 1fr);
  gap: 18px;
  align-items: stretch;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--card);
  text-decoration: none;
  color: var(--ink);
  cursor: pointer;
  transition: transform .16s, box-shadow .16s, border-color .16s;
}
.arow:hover { transform: translateY(-3px); box-shadow: var(--shadow-pop); border-color: #D4DCF5; text-decoration: none; }
.arow__thumb {
  height: auto;
  min-height: 92px;
  border-radius: var(--radius-sm);
}
.arow__body { display: flex; flex-direction: column; min-width: 0; padding: 2px 4px 2px 0; }
.arow__head { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; min-width: 0; }
.arow__title {
  font-family: var(--font-zh);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--ink);
  min-width: 0;
  overflow-wrap: anywhere;
}
.arow:hover .arow__title { color: var(--primary-d); }
.tag-inline {
  font-family: var(--font-zh);
  font-size: 11.5px;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 7px;
  background: #EEF1FE;
  color: var(--primary-d);
  white-space: nowrap;
}
.tag-inline.s-mint { background: #E2F7F1; color: #239f84; }
.tag-inline.s-amber { background: #FDEFDC; color: #cf8023; }
.tag-inline.s-violet { background: #EEE9FE; color: #7a61e6; }
.tag-inline.s-sky { background: #E2F0FD; color: #3f8fd6; }
.tag-inline.s-rose { background: #FDE6EE; color: #db4f7c; }
.arow__dek {
  font-family: var(--font-zh);
  font-size: 13px;
  color: var(--muted);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.arow__meta {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: auto;
  padding-top: 12px;
  font-family: var(--font);
  font-size: 12px;
  font-weight: 500;
  color: var(--faint);
  flex-wrap: wrap;
}
.arow__meta span { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.arow__author { font-family: var(--font-zh); font-weight: 600; color: var(--muted); }
.side-card {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--card);
  padding: 18px 18px 8px;
  margin-bottom: 18px;
}
.side-card:last-child { margin-bottom: 0; }
.side-card__title {
  font-family: var(--font-zh);
  font-size: 15px;
  font-weight: 700;
  color: var(--ink);
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 6px;
}
.side-card__title::before { content: ""; width: 3.5px; height: 15px; border-radius: 2px; background: var(--primary); }
.rank,
.recent,
.suggest { display: flex; flex-direction: column; }
.rank__item,
.recent__item,
.suggest__item {
  border-bottom: 1px solid var(--line);
  text-decoration: none;
  transition: color .15s;
}
.rank__item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 0;
  color: var(--ink);
}
.rank__item:last-child,
.recent__item:last-child,
.suggest__item:last-child { border-bottom: 0; }
.rank__item:hover,
.recent__item:hover .recent__t,
.suggest__item:hover { color: var(--primary-d); text-decoration: none; }
.rank__idx {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  border-radius: 6px;
  display: grid;
  place-items: center;
  font-family: var(--font);
  font-size: 11.5px;
  font-weight: 800;
  color: var(--faint);
  background: #F1F4FC;
}
.rank__item:nth-child(1) .rank__idx { color: #fff; background: linear-gradient(135deg, var(--primary), var(--primary-d)); }
.rank__item:nth-child(2) .rank__idx { color: #fff; background: linear-gradient(135deg, #6FE0C9, #2BB89B); }
.rank__item:nth-child(3) .rank__idx { color: #fff; background: linear-gradient(135deg, #FFC078, #F39A47); }
.rank__name { font-family: var(--font-zh); font-size: 13.5px; font-weight: 600; flex: 1; }
.rank__n { font-family: var(--font); font-size: 12px; font-weight: 700; color: var(--faint); }
.rank__empty {
  font-family: var(--font-zh);
  font-size: 13px;
  color: var(--muted);
  margin: 10px 0;
}
.home-empty {
  min-height: 210px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: #fff;
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 8px;
  padding: 28px;
  box-shadow: 0 12px 34px rgba(76, 91, 120, .08);
}
.home-empty h2 {
  margin: 0;
  font-family: var(--font-zh);
  font-size: 20px;
  line-height: 1.25;
  color: var(--ink);
}
.home-empty p {
  max-width: 520px;
  margin: 0;
  font-family: var(--font-zh);
  font-size: 14px;
  line-height: 1.7;
  color: var(--muted);
}
.recent__item { padding: 11px 0; display: block; }
.recent__t { display: block; font-family: var(--font-zh); font-size: 13.5px; font-weight: 600; color: var(--ink); line-height: 1.4; transition: color .15s; }
.recent__d { display: block; font-family: var(--font); font-size: 11.5px; color: var(--faint); margin-top: 3px; }
.suggest__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  color: var(--muted);
  font-family: var(--font-zh);
  font-size: 13.5px;
  font-weight: 500;
}
.suggest__item svg { color: var(--faint); flex-shrink: 0; }
.side-card .tagcloud { gap: 9px; margin-bottom: 10px; }
.side-card .tag-pill { padding: 8px 12px; font-size: 13px; white-space: nowrap; }
.side-card .tag-pill.is-big,
.side-card .tag-pill.is-mid { font-size: 13px; }
.crumb {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  font-family: var(--font-zh);
  font-size: 13px;
  color: var(--faint);
  margin-bottom: 16px;
}
.crumb a { color: var(--muted); text-decoration: none; transition: color .15s; }
.crumb a:hover { color: var(--primary-d); text-decoration: none; }
.crumb__sep { color: var(--faint); opacity: .6; }
.crumb__cur { color: var(--ink); font-weight: 600; }
.post-title {
  font-family: var(--font-zh);
  font-size: 34px;
  font-weight: 900;
  line-height: 1.2;
  letter-spacing: 0;
  color: #243056;
  margin: 0 0 16px;
  overflow-wrap: anywhere;
}
.post-tags { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
.post-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 24px;
  font-family: var(--font);
  font-size: 13px;
  color: var(--muted);
}
.post-meta__author { display: inline-flex; align-items: center; gap: 9px; }
.post-meta__face {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: linear-gradient(160deg, #B6C0FF, #7C8CFF);
  display: grid;
  place-items: center;
  color: #fff;
}
.post-meta__name { font-family: var(--font-zh); font-weight: 700; color: var(--ink); }
.post-meta span.m { display: inline-flex; align-items: center; gap: 6px; }
.post-meta svg { color: var(--faint); }
.post-hero {
  position: relative;
  height: 200px;
  border-radius: var(--radius);
  overflow: hidden;
  display: grid;
  place-items: center;
  margin-bottom: 30px;
  background: linear-gradient(150deg, #DDE4FF, #C9D4FF 60%, #BFE6FF);
}
.post-hero .thumb__grid { opacity: .55; }
.post-hero__art { position: relative; width: 280px; height: 180px; }
/* 题图(作者上传的封面):全宽扁横幅,3:1 比例,裁切对齐顶部,高度不过大 */
.post-hero--cover { height: auto; aspect-ratio: 3 / 1; background: transparent; }
.post-hero--cover .post-hero__img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
.post-hero__img { width: 100%; height: 100%; object-fit: cover; display: block; }
.prose { font-family: var(--font-zh); color: #34415C; }
.prose.post-prose {
  padding: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}
.prose.hf-prose { font-size: 15px; line-height: 1.85; }
.prose.hf-prose h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 34px 0 14px;
  padding-bottom: 0;
  border-bottom: 0;
  font-size: 21px;
  font-weight: 800;
  color: var(--ink);
  scroll-margin-top: 24px;
}
.prose.hf-prose h2::before { content: ""; width: 4px; height: 19px; border-radius: 2px; background: var(--primary); flex-shrink: 0; }
.prose.hf-prose h2:first-child { margin-top: 0; }
.prose.hf-prose p { font-size: 15px; line-height: 1.85; margin: 0 0 16px; }
.prose.hf-prose strong { color: var(--ink); font-weight: 700; }
.prose.hf-prose code:not([class*="language-"]):not(.shiki *) {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 13px;
  background: #EEF1FB;
  border: 1px solid var(--line);
  border-radius: 5px;
  padding: 1px 6px;
  color: var(--primary-d);
}
.toc { position: sticky; top: 22px; z-index: 2; }
.toc__list { display: flex; flex-direction: column; gap: 2px; }
.toc__link {
  font-family: var(--font-zh);
  font-size: 13px;
  color: var(--muted);
  text-decoration: none;
  padding: 7px 11px;
  border-radius: 8px;
  border-left: 2px solid transparent;
  transition: .15s;
  line-height: 1.4;
  display: block;
}
.toc__link:hover { color: var(--primary-d); background: #F4F6FE; text-decoration: none; }
.toc__link.is-active { color: var(--primary-d); font-weight: 700; background: #EEF1FE; border-left-color: var(--primary); }
.related { display: flex; flex-direction: column; gap: 4px; }
.related__item { display: flex; align-items: center; gap: 11px; padding: 9px 0; border-bottom: 1px solid var(--line); text-decoration: none; }
.related__item:last-child { border-bottom: 0; }
.related__thumb { width: 44px; height: 44px; border-radius: 10px; flex-shrink: 0; display: grid; place-items: center; overflow: hidden; position: relative; }
.related__t { display: block; font-family: var(--font-zh); font-size: 13px; font-weight: 600; color: var(--ink); line-height: 1.35; transition: color .15s; }
.related__item:hover .related__t { color: var(--primary-d); }
.related__d { display: block; font-family: var(--font); font-size: 11px; color: var(--faint); margin-top: 3px; }
.search--active { width: 300px; border-color: var(--primary); background: #fff; color: var(--ink); }
.search__clear {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  border: 0;
  border-radius: 7px;
  background: #EEF1FB;
  color: var(--faint);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: .15s;
  padding: 0;
}
.search__clear:hover { color: var(--primary-d); background: #E1E7FA; }
mark.hl { background: #FFEFC9; color: #B26B16; border-radius: 3px; padding: 0 2px; }
.result-count { font-family: var(--font-zh); font-size: 14px; color: var(--muted); margin-bottom: 22px; }
.result-count b { color: var(--primary-d); font-weight: 800; }
.tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--line); margin-bottom: 22px; }
.tab {
  font-family: var(--font-zh);
  font-size: 14px;
  font-weight: 600;
  color: var(--muted);
  padding: 10px 14px 12px;
  cursor: pointer;
  position: relative;
  text-decoration: none;
  transition: color .15s;
}
.tab:hover { color: var(--ink); text-decoration: none; }
.tab.is-active { color: var(--primary-d); font-weight: 700; }
.tab.is-active::after { content: ""; position: absolute; left: 14px; right: 14px; bottom: -1px; height: 2.5px; border-radius: 2px; background: var(--primary); }
.tag-detail-head { margin-bottom: 22px; }
.tag-detail-head h1 { font-family: var(--font-zh); font-size: 32px; font-weight: 900; letter-spacing: 0; color: #243056; margin: 0 0 8px; }
.tag-detail-head h1 em { font-style: normal; color: var(--primary-d); }
.tag-detail-head p { font-family: var(--font-zh); font-size: 14.5px; color: var(--muted); margin: 0; }
.about-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 22px; align-items: start; margin-top: 8px; }
.author-card { padding: 26px 24px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); }
.author-card__top { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }
.author-card__face {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  font-family: var(--font);
  font-size: 26px;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(160deg, #B6C0FF, #7C8CFF);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.4);
}
.author-card__name { font-family: var(--font-zh); font-size: 19px; font-weight: 800; }
.author-card__role { font-family: var(--font-zh); font-size: 13px; color: var(--muted); margin-top: 3px; display: flex; gap: 8px; align-items: center; }
.author-card__role .pip { width: 3px; height: 3px; border-radius: 50%; background: var(--faint); }
.author-card__bio { font-family: var(--font-zh); font-size: 14px; line-height: 1.75; color: #4D5B7E; margin: 0 0 18px; }
.social { display: flex; gap: 10px; }
.social a {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: #F3F6FD;
  display: grid;
  place-items: center;
  color: var(--muted);
  transition: .15s;
}
.social a:hover { color: var(--primary-d); border-color: #C9D3F5; background: #fff; transform: translateY(-2px); }
.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--line);
}
.stat { background: var(--card); padding: 26px 20px; text-align: center; }
.stat__n {
  font-family: var(--font);
  font-size: 32px;
  font-weight: 800;
  letter-spacing: 0;
  background: linear-gradient(135deg, var(--primary-d), var(--secondary));
  -webkit-background-clip: text;
          background-clip: text;
  color: transparent;
}
.stat__l { font-family: var(--font-zh); font-size: 13px; font-weight: 600; color: var(--muted); margin-top: 4px; }

.lumio-post { width: 100%; position: relative; }
.lumio-post__progress {
  position: sticky;
  top: var(--nav-h);
  z-index: 8;
  height: 3px;
  background: transparent;
}
.lumio-post__progress .wsa-progress__bar {
  height: 3px;
  width: 0%;
  background: linear-gradient(90deg, var(--primary), var(--secondary));
  transition: width .15s;
}
.post-head { padding-bottom: 30px; }
.post-head__title {
  max-width: 880px;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}
.post-head__sub { max-width: 720px; }
.post-head__meta {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
  font-family: var(--font);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--faint);
}
.post-head__tags {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}
.post-tag { text-decoration: none; }
.post-page { padding-top: 30px; }
.post-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 286px;
  gap: 24px;
  align-items: start;
}
.post-article { min-width: 0; }
.post-article__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
.post-prose {
  min-width: 0;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 34px 38px;
  box-shadow: var(--shadow-card);
  color: var(--ink);
  overflow-wrap: anywhere;
}
.post-prose.hf-prose {
  font-family: var(--font-zh);
  font-size: 15.5px;
  line-height: 1.82;
  max-width: none;
}
.post-prose.hf-prose > :first-child { margin-top: 0; }
.post-prose.hf-prose > :last-child { margin-bottom: 0; }
.post-prose.hf-prose h1,
.post-prose.hf-prose h2,
.post-prose.hf-prose h3,
.post-prose.hf-prose h4 {
  font-family: var(--font-zh);
  color: #243056;
  letter-spacing: 0;
}
.post-prose.hf-prose h2 {
  margin-top: 2.1em;
  padding-bottom: .35em;
  border-bottom: 1px solid var(--line);
  font-size: 22px;
}
.post-prose.hf-prose h3 { margin-top: 1.6em; font-size: 18px; }
.post-prose.hf-prose p { margin: 0 0 1.05em; }
.post-prose.hf-prose a { color: var(--primary-d); }
.post-prose.hf-prose blockquote {
  border-left-color: var(--primary);
  background: #F3F6FF;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
}
.post-prose.hf-prose pre,
.post-prose.hf-prose pre.shiki {
  border-radius: var(--radius-sm);
  border: 1px solid var(--line);
  max-width: 100%;
  overflow-x: auto;
}
.post-prose.hf-prose table {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
}
/* 正文 markdown 图片 — 不影响顶部 .post-hero__img cover */
.post-prose.hf-prose img {
  display: block;
  max-width: min(100%, 860px);
  height: auto;
  cursor: zoom-in;
  margin: 20px auto 8px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-card);
}
/* 图片下紧跟的 caption(<em>)保持居中、与图片贴合 */
.post-prose.hf-prose img + em,
.post-prose.hf-prose p > img + em {
  display: block;
  margin: 0 auto 16px;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
}
.post-author,
.post-panel {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--card);
  box-shadow: var(--shadow-card);
}
.post-author {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 22px;
  padding: 18px;
}
.post-author__avatar {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: #fff;
  font-family: var(--font);
  font-size: 20px;
  font-weight: 800;
  background: linear-gradient(150deg, var(--primary), #9AA6FF);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.4);
}
.post-author__body { flex: 1; min-width: 0; }
.post-author__name { font-family: var(--font-zh); font-size: 15px; font-weight: 700; }
.post-author__sub { margin-top: 2px; font-family: var(--font-zh); font-size: 12.5px; color: var(--muted); }
.post-author__rss { flex-shrink: 0; text-decoration: none; }
.post-rail {
  position: sticky;
  top: 22px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.post-rail > .side-card { margin-bottom: 0; }
.post-rail .toc { position: static; }
.post-panel { padding: 18px; }
.post-panel__title {
  font-family: var(--font-zh);
  font-size: 14px;
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 12px;
}
.post-stats__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin: 0;
}
.post-stats__grid div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line);
}
.post-stats__grid div:last-child { border-bottom: 0; padding-bottom: 0; }
.post-stats__grid dt {
  font-family: var(--font-zh);
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
}
.post-stats__grid dd {
  margin: 0;
  font-family: var(--font);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink);
}
.post-toc,
.post-related {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.post-toc__item a,
.post-related__link {
  display: block;
  border-radius: 9px;
  color: var(--muted);
  text-decoration: none;
  font-family: var(--font-zh);
  font-size: 12.5px;
  line-height: 1.45;
}
.post-toc__item a { padding: 7px 9px; border-left: 2px solid var(--line); }
.post-toc__item--3 a { padding-left: 18px; font-size: 12px; }
.post-related__link { padding: 8px 9px; }
.post-toc__item a:hover,
.post-related__link:hover {
  color: var(--primary-d);
  background: #F3F6FF;
  text-decoration: none;
}
.post-graph .wsa-side__h {
  font-family: var(--font-zh);
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0;
  color: var(--ink);
  margin: 0 0 12px;
  text-transform: none;
}
.post-graph .wsa-minigraph {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
}
.post-comments {
  margin-top: 22px;
  padding: 20px;
}
/* 外层 .post-panel 已经是卡片,里面的 .cmt 不再重复边框和底色 */
.post-comments .cmt { margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent; }

.about-lead {
  font-family: var(--font-zh);
  font-size: 19px;
  font-weight: 500;
  line-height: 1.75;
  color: #3A4A6E;
  max-width: 720px;
  margin: 0 0 34px;
}
.about-lead b { color: var(--primary-d); font-weight: 700; }
.feat-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; margin-bottom: 36px; }
.feat { padding: 24px 22px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); }
.feat__icon { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; color: #fff; margin-bottom: 14px; }
.feat__icon.i-blue { background: linear-gradient(150deg, var(--primary), #9AA6FF); }
.feat__icon.i-mint { background: linear-gradient(150deg, #5DE2C6, #43C9AD); }
.feat__icon.i-amber { background: linear-gradient(150deg, #FFB86B, #F39A47); }
.feat__icon.i-violet { background: linear-gradient(150deg, #8E76F0, #6E59D6); }
.feat__title { font-family: var(--font-zh); font-size: 16px; font-weight: 700; margin-bottom: 7px; }
.feat__txt { font-family: var(--font-zh); font-size: 13.5px; color: var(--muted); line-height: 1.65; margin: 0; }
.team { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.member { text-align: center; padding: 24px 16px; border: 1px solid var(--line); border-radius: var(--radius); background: var(--card); }
.member__face {
  width: 72px;
  height: 72px;
  border-radius: 18px;
  margin: 0 auto 14px;
  display: grid;
  place-items: center;
  font-family: var(--font);
  font-size: 26px;
  font-weight: 800;
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.4);
}
.member__name { font-family: var(--font-zh); font-size: 15px; font-weight: 700; }
.member__role { font-family: var(--font-zh); font-size: 12.5px; color: var(--muted); margin-top: 3px; }

.is-filtered-out { display: none !important; }

@media (max-width: 980px) {
  .ui-public__nav.nav { overflow: visible; gap: 10px; padding-inline: 18px; }
  .body { grid-template-columns: minmax(0, 1fr); }
  .hero { padding: 36px 30px; }
  .hero__title { font-size: 42px; }
  .feature__link { grid-template-columns: 1fr; }
  .cols { grid-template-columns: 1fr; }
  .layout,
  .layout--post,
  .post-layout { grid-template-columns: minmax(0, 1fr); }
  .layout aside,
  .post-rail { position: static; }
  .toc { position: static; }
  .feat-row { grid-template-columns: 1fr; }
  .team { grid-template-columns: repeat(2, 1fr); }
  .page-head__title { font-size: 32px; }
  .post-head__title { font-size: 32px; }
  .lumio-post .wsc-pill {
    display: flex;
    position: sticky;
    bottom: 16px;
    z-index: 20;
    margin: 24px auto 0;
    gap: 4px;
    padding: 6px;
    width: max-content;
    max-width: 100%;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--card);
    box-shadow: 0 6px 24px rgba(30,42,58,.10), 0 2px 6px rgba(30,42,58,.06);
  }
}
@media (max-width: 680px) {
  .hero { padding: 32px 24px; }
  .hero__title { font-size: 38px; }
  .content,
  .page { padding: 24px 20px 28px; }
  .post-head { padding: 32px 20px 24px; }
  .post-head__title { font-size: 28px; }
  .post-head__meta { font-size: 12px; }
  .post-page { padding: 22px 16px 28px; }
  .post-hero { height: 150px; margin-bottom: 22px; }
  .post-hero--cover { height: auto; }
  .post-title { font-size: 26px; }
  .crumb { flex-wrap: wrap; }
  .post-article__bar { align-items: flex-start; flex-direction: column; }
  .post-prose { padding: 24px 18px; border-radius: 14px; }
  .post-prose.hf-prose { font-size: 15.5px; line-height: 1.78; }
  .post-prose.hf-prose h2 { font-size: 20px; }
  .post-prose.hf-prose h3 { font-size: 17px; }
  .post-author { align-items: flex-start; flex-wrap: wrap; }
  .post-author__rss { width: 100%; text-align: center; }
  .subscribe { flex-direction: column; align-items: flex-start; }
  .subscribe__form { width: 100%; flex-direction: column; }
  .subscribe__form input,
  .subscribe__form button { width: 100%; }
  .ad__ph { flex-direction: column; align-items: flex-start; gap: 12px; padding: 18px 20px; }
  .ad__ph-sub { display: none; }
  .adcar__slide { gap: 13px; padding: 16px 18px; }
  .adcar__d { display: none; }
  .adcar__t { font-size: 15px; }
  .adcar__cta { padding: 9px 15px; font-size: 13px; }
  .col-card { grid-template-columns: 1fr; }
  .team { grid-template-columns: 1fr; }
}
@media (max-width: 540px) {
  .grid,
  .grid-4 { grid-template-columns: minmax(0, 1fr); }
}
`;

export const LUMIO_POST_FINAL_CSS = `
.nav:has(.language-menu[open]) { z-index: 45; }
.language-menu { position: relative; flex: none; color: var(--ink); }
.language-menu summary {
  list-style: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #F3F6FD;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: .01em;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: color .15s, border-color .15s, background .15s, box-shadow .15s;
}
.language-menu summary::-webkit-details-marker { display: none; }
.language-menu summary::marker { content: ""; }
.language-menu summary:hover,
.language-menu[open] summary {
  color: var(--primary-d);
  border-color: #C9D3F5;
  background: #fff;
}
.language-menu summary:focus-visible,
.icon-btn:focus-visible,
.nav__studio:focus-visible,
.nav__link:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
.theme-icon--sun { display: none; }
.theme-icon--moon { display: block; }
html[data-theme="dark"] .theme-icon--sun { display: block; }
html[data-theme="dark"] .theme-icon--moon { display: none; }
.language-menu__globe { flex: none; opacity: .82; }
.language-menu ul {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  z-index: 60;
  list-style: none;
  padding: 6px;
  margin: 0;
  min-width: 152px;
  max-height: 65vh;
  overflow-y: auto;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 18px 42px -12px rgba(30,42,58,.22), 0 4px 12px -4px rgba(30,42,58,.08);
}
.language-menu li { margin: 0; padding: 0; }
.language-menu a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 11px;
  border-radius: 9px;
  color: var(--ink);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  text-decoration: none;
  transition: background .12s, color .12s;
}
.language-menu a:hover { background: #F1F4FC; color: var(--ink); text-decoration: none; }
.language-menu [aria-current] {
  background: var(--accent-soft);
  color: var(--primary-d);
  font-weight: 700;
}
.language-menu__check { flex: none; color: var(--primary-d); }
.language-banner:not([hidden]) { display:flex; justify-content:center; gap:1rem; align-items:center; padding:.5rem }
.language-banner button { cursor:pointer; background:transparent; color:inherit; border:0; font:inherit }
.hub-chip { white-space: nowrap; }
:lang(ja) .hub-chip { font-size: 11px; padding: 7px 6px; gap: 4px; }
:lang(ja) body.lumio-public { --font:'Inter','Noto Sans JP',sans-serif; --font-zh:var(--font) }
:lang(ko) body.lumio-public { --font:'Inter','Noto Sans KR',sans-serif; --font-zh:var(--font) }
:lang(en) body.lumio-public { --font:'Inter',sans-serif; --font-zh:var(--font) }

body.ui-public.lumio-public .post-head,
body.ui-public.lumio-public .post-head__title,
body.ui-public.lumio-public .post-head__sub,
body.ui-public.lumio-public .post-head__meta {
  color: #1E2A3A;
}

body.ui-public.lumio-public .post-head__title {
  color: #243056;
}

body.ui-public.lumio-public .post-head__sub,
body.ui-public.lumio-public .post-head__meta {
  color: #4D5B7E;
}

body.ui-public.lumio-public .post-prose {
  --ob-bg: #FFFFFF;
  --ob-bg-soft: #F8FAFF;
  --ob-bg-sunk: #F1F5FF;
  --ob-text-normal: #1E2A3A;
  --ob-text-muted: #4D5B7E;
  --ob-text-faint: #6B7894;
  --ob-text-accent: #6171F0;
  --ob-line: #E7ECF6;
  --ob-line-strong: #D4DCF5;
  --ob-link-color: #6171F0;
  color: #1E2A3A;
}

body.ui-public.lumio-public .post-prose.prose {
  background: transparent;
  border: 0;
  box-shadow: none;
  padding: 0;
}

body.ui-public.lumio-public .post-prose.hf-prose,
body.ui-public.lumio-public .post-prose.hf-prose p,
body.ui-public.lumio-public .post-prose.hf-prose li,
body.ui-public.lumio-public .post-prose.hf-prose td,
body.ui-public.lumio-public .post-prose.hf-prose th,
body.ui-public.lumio-public .post-prose.hf-prose .callout__body {
  color: #1E2A3A;
}

body.ui-public.lumio-public .post-prose.hf-prose h1,
body.ui-public.lumio-public .post-prose.hf-prose h2,
body.ui-public.lumio-public .post-prose.hf-prose h3,
body.ui-public.lumio-public .post-prose.hf-prose h4,
body.ui-public.lumio-public .post-prose.hf-prose h5,
body.ui-public.lumio-public .post-prose.hf-prose h6 {
  color: #243056;
}

body.ui-public.lumio-public .post-prose.hf-prose blockquote {
  color: #4D5B7E;
  background: #F3F6FF;
  border-left-color: #6171F0;
}

body.ui-public.lumio-public .post-prose.hf-prose a {
  color: #6171F0;
}

body.ui-public.lumio-public .post-prose.hf-prose code:not([class*="language-"]):not(.shiki *) {
  color: #2F63E8;
  background: #F1F5FF;
  border-color: #D4DCF5;
}

body.ui-public.lumio-public .post-prose.hf-prose pre,
body.ui-public.lumio-public .post-prose.hf-prose pre.shiki {
  color: #1E2A3A;
  background: #F8FAFF;
  border-color: #D4DCF5;
}

body.ui-public.lumio-public .post-prose.hf-prose pre.shiki,
body.ui-public.lumio-public .post-prose.hf-prose pre.shiki * {
  color: var(--shiki-light, inherit) !important;
  background-color: var(--shiki-light-bg, #F8FAFF) !important;
}

body.ui-public.lumio-public .post-prose.hf-prose table {
  color: #1E2A3A;
  border-color: #E7ECF6;
}

body.ui-public.lumio-public .post-prose img {
  cursor: zoom-in;
}

.img-lightbox {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px 18px;
  background: rgba(18, 24, 40, 0.72);
  cursor: zoom-out;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.18s ease, visibility 0.18s ease;
}
.img-lightbox.is-open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}
.img-lightbox__img {
  display: block;
  max-width: min(94vw, 1280px);
  max-height: 90vh;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
  cursor: zoom-out;
  transform: scale(0.98);
  transition: transform 0.18s ease;
}
.img-lightbox.is-open .img-lightbox__img {
  transform: scale(1);
}
.img-lightbox__close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  color: #1E2A3A;
  cursor: pointer;
  font-size: 26px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
}
.img-lightbox__close::before {
  content: "×";
}
.img-lightbox__close:hover,
.img-lightbox__close:focus-visible {
  background: #fff;
}
body.img-lightbox-open {
  overflow: hidden;
}
@media (prefers-reduced-motion: reduce) {
  .img-lightbox,
  .img-lightbox__img { transition: none; }
}

/* —— Dark Mode (obsidian-slate surface tokens, placed last to win cascade) —— */
html[data-theme="dark"] body.ui-public.lumio-public {
  background: #0B0D12;
}
html[data-theme="dark"] .shell { background: #0B0D12; }
html[data-theme="dark"] .nav {
  background: rgba(11,13,18,.82);
  border-bottom-color: rgba(255,255,255,.07);
  backdrop-filter: blur(14px);
}
html[data-theme="dark"] .nav__link:hover,
html[data-theme="dark"] .nav__ext-link:hover { background: rgba(255,255,255,.07); color: #F3F5F9; }
html[data-theme="dark"] .search,
html[data-theme="dark"] .icon-btn,
html[data-theme="dark"] .language-menu summary {
  background: rgba(255,255,255,.05);
  border-color: rgba(255,255,255,.10);
  color: #98A1B3;
}
html[data-theme="dark"] .search:focus-within,
html[data-theme="dark"] .search--active,
html[data-theme="dark"] .icon-btn:hover,
html[data-theme="dark"] .language-menu summary:hover,
html[data-theme="dark"] .language-menu[open] summary {
  background: rgba(255,255,255,.10);
  border-color: rgba(255,255,255,.18);
  color: #F3F5F9;
}
html[data-theme="dark"] .language-menu ul {
  background: #151822;
  border-color: rgba(255,255,255,.12);
  box-shadow: 0 22px 48px -12px rgba(0,0,0,.85), 0 4px 12px -4px rgba(0,0,0,.55);
}
html[data-theme="dark"] .language-menu a { color: #D8DEE9; }
html[data-theme="dark"] .language-menu a:hover { background: rgba(255,255,255,.07); color: #fff; }
html[data-theme="dark"] .language-menu [aria-current] { background: rgba(129,144,255,.18); color: #BCC6FF; }
html[data-theme="dark"] .language-menu__check { color: #A4B1FF; }
html[data-theme="dark"] .hub-card {
  background:
    radial-gradient(115% 85% at 100% 0%, rgba(124,140,255,.20) 0%, transparent 56%),
    radial-gradient(90% 80% at 0% 100%, rgba(93,226,198,.10) 0%, transparent 54%),
    #141722;
  border-color: rgba(139,155,255,.22);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.07);
}
html[data-theme="dark"] .hub-card::before { opacity: .32; }
html[data-theme="dark"] .hub-card__eyebrow { color: #A4B1FF; }
html[data-theme="dark"] .hub-card__title { color: #F5F7FC; }
html[data-theme="dark"] .hub-chip {
  background: rgba(255,255,255,.05);
  border-color: rgba(255,255,255,.09);
  color: #DDE2EE;
}
html[data-theme="dark"] .hub-chip:hover {
  background: rgba(255,255,255,.10);
  border-color: rgba(139,155,255,.34);
  color: #fff;
}
html[data-theme="dark"] .hub-play,
html[data-theme="dark"] .hub-float__bar {
  background: #13161E;
  border-color: rgba(255,255,255,.08);
  color: #F3F5F9;
}
html[data-theme="dark"] .hub-float__t { color: #F3F5F9; }
html[data-theme="dark"] .hub-float__play { background: #1B1F2B; border-color: rgba(255,255,255,.12); color: #DDE2EE; }
html[data-theme="dark"] .hub-float__min { color: #98A1B3; }
html[data-theme="dark"] .hub-game:hover { background: rgba(255,255,255,.05); }
html[data-theme="dark"] .hub-game__cover { background: #1B1F2B; border-color: rgba(255,255,255,.08); }
html[data-theme="dark"] .hub-game__t { color: #F3F5F9; }
html[data-theme="dark"] .hub-game__play { background: rgba(129,144,255,.14); color: #A4B1FF; }
html[data-theme="dark"] .card,
html[data-theme="dark"] .arow,
html[data-theme="dark"] .feature,
html[data-theme="dark"] .col-card,
html[data-theme="dark"] .post-author,
html[data-theme="dark"] .post-panel,
html[data-theme="dark"] .toc,
html[data-theme="dark"] .doc-nav,
html[data-theme="dark"] .cmt,
html[data-theme="dark"] .feat,
html[data-theme="dark"] .member,
html[data-theme="dark"] .author-card,
html[data-theme="dark"] .adcar,
html[data-theme="dark"] .search-card,
html[data-theme="dark"] .folder-card {
  background: #13161E;
  border-color: rgba(255,255,255,.08);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.03);
}
html[data-theme="dark"] .card:hover,
html[data-theme="dark"] .arow:hover,
html[data-theme="dark"] .col-card:hover {
  background: #171B25;
  border-color: rgba(139,155,255,.36);
}
html[data-theme="dark"] .thumb.t-blue {
  background: radial-gradient(ellipse 80% 75% at 50% 38%, rgba(124,140,255,.26), transparent 74%), linear-gradient(180deg, #131724 0%, #0E1018 100%);
}
html[data-theme="dark"] .thumb.t-mint {
  background: radial-gradient(ellipse 80% 75% at 50% 38%, rgba(67,201,173,.23), transparent 74%), linear-gradient(180deg, #101A1D 0%, #0E1016 100%);
}
html[data-theme="dark"] .thumb.t-amber {
  background: radial-gradient(ellipse 80% 75% at 50% 38%, rgba(255,178,96,.24), transparent 74%), linear-gradient(180deg, #1C1612 0%, #0F1016 100%);
}
html[data-theme="dark"] .thumb.t-violet {
  background: radial-gradient(ellipse 80% 75% at 50% 38%, rgba(162,134,255,.26), transparent 74%), linear-gradient(180deg, #171423 0%, #0E1017 100%);
}
html[data-theme="dark"] .thumb.t-sky {
  background: radial-gradient(ellipse 80% 75% at 50% 38%, rgba(86,178,255,.24), transparent 74%), linear-gradient(180deg, #111824 0%, #0E1017 100%);
}
html[data-theme="dark"] .thumb.t-rose {
  background: radial-gradient(ellipse 80% 75% at 50% 38%, rgba(244,114,182,.24), transparent 74%), linear-gradient(180deg, #1D131A 0%, #0F1017 100%);
}
html[data-theme="dark"] .thumb__grid { opacity: .09; }
html[data-theme="dark"] .badge {
  background: rgba(11,13,18,.74);
  color: #F1F4FA;
  border: 1px solid rgba(255,255,255,.14);
  backdrop-filter: blur(8px);
  box-shadow: 0 2px 8px rgba(0,0,0,.4);
}
html[data-theme="dark"] .badge.badge--pin {
  background: #6373F2;
  color: #fff;
  border-color: transparent;
}
html[data-theme="dark"] .adcar__slide.t-blue { background: radial-gradient(90% 120% at 0% 50%, rgba(124,140,255,.18), transparent 60%), #13161E; }
html[data-theme="dark"] .adcar__slide.t-violet { background: radial-gradient(90% 120% at 0% 50%, rgba(162,134,255,.18), transparent 60%), #13161E; }
html[data-theme="dark"] .adcar__slide.t-mint { background: radial-gradient(90% 120% at 0% 50%, rgba(67,201,173,.16), transparent 60%), #13161E; }
html[data-theme="dark"] .adcar__slide.t-amber { background: radial-gradient(90% 120% at 0% 50%, rgba(255,178,96,.16), transparent 60%), #13161E; }
html[data-theme="dark"] .adcar__slide.t-sky { background: radial-gradient(90% 120% at 0% 50%, rgba(86,178,255,.16), transparent 60%), #13161E; }
html[data-theme="dark"] .adcar__slide.t-rose { background: radial-gradient(90% 120% at 0% 50%, rgba(244,114,182,.16), transparent 60%), #13161E; }
html[data-theme="dark"] .adcar__t { color: var(--ink); }
html[data-theme="dark"] :is(.adcar__d, .page-head__sub, .about-lead) { color: var(--muted); }
html[data-theme="dark"] :is(.chip, .sortbox, .home-empty, .col-ad, .subscribe__form input, .img-lightbox__close) {
  color: var(--ink); background: var(--card); border-color: var(--line-strong);
}
html[data-theme="dark"] :is(.chip.is-active, .adcar__cta, .btn-primary, .subscribe__form button) {
  color: #fff; background: linear-gradient(180deg, #7482FF 0%, #5B6AF0 100%); border-color: transparent;
}
html[data-theme="dark"] .tag-pill .tag-pill__n,
html[data-theme="dark"] .ad__label { color: #CBD4E6; background: rgba(255,255,255,.09); }
html[data-theme="dark"] .img-lightbox__img { background: var(--wiki-surface); border-color: var(--line-strong); }
html[data-theme="dark"] .adcar__nav { background: rgba(15,18,26,.85); color: #DDE2EE; border-color: rgba(255,255,255,.14); }
html[data-theme="dark"] .adcar__nav:hover { background: #1E2332; color: #fff; }
html[data-theme="dark"] .tag-pill,
html[data-theme="dark"] .btn-ghost,
html[data-theme="dark"] .social a,
html[data-theme="dark"] .tag,
html[data-theme="dark"] .pill,
html[data-theme="dark"] .doc-meta__md,
html[data-theme="dark"] .rank__idx,
html[data-theme="dark"] .search__clear {
  background: rgba(255,255,255,.06);
  border-color: rgba(255,255,255,.11);
  color: #CBD3E4;
}
html[data-theme="dark"] .tag-pill:hover,
html[data-theme="dark"] .social a:hover,
html[data-theme="dark"] .search__clear:hover {
  background: rgba(255,255,255,.11);
  border-color: rgba(139,155,255,.35);
  color: #F3F5F9;
}
html[data-theme="dark"] .tag-inline { background: rgba(129,144,255,.14); color: #B8C4FF; box-shadow: inset 0 0 0 1px rgba(129,144,255,.20); }
html[data-theme="dark"] .tag-inline.s-mint { background: rgba(67,201,173,.13); color: #7EEBD5; box-shadow: inset 0 0 0 1px rgba(67,201,173,.22); }
html[data-theme="dark"] .tag-inline.s-amber { background: rgba(255,184,107,.13); color: #FFD096; box-shadow: inset 0 0 0 1px rgba(255,184,107,.22); }
html[data-theme="dark"] .tag-inline.s-violet { background: rgba(167,139,250,.14); color: #D0BEFF; box-shadow: inset 0 0 0 1px rgba(167,139,250,.22); }
html[data-theme="dark"] .tag-inline.s-sky { background: rgba(96,165,250,.14); color: #99CAFF; box-shadow: inset 0 0 0 1px rgba(96,165,250,.22); }
html[data-theme="dark"] .tag-inline.s-rose { background: rgba(244,114,182,.14); color: #F9A8D4; box-shadow: inset 0 0 0 1px rgba(244,114,182,.22); }
html[data-theme="dark"] mark.hl { background: rgba(255,184,107,.22); color: #FFD294; }
html[data-theme="dark"] .toc__link:hover,
html[data-theme="dark"] .toc__link.is-active,
html[data-theme="dark"] .post-toc__item a:hover,
html[data-theme="dark"] .post-related__link:hover,
html[data-theme="dark"] .doc-nav__link:hover,
html[data-theme="dark"] .doc-nav__link.is-active {
  background: rgba(129,144,255,.14);
  color: #C2CBFF;
}
html[data-theme="dark"] .hero,
html[data-theme="dark"] .post-head,
html[data-theme="dark"] .page-head {
  background: radial-gradient(80% 100% at 85% 0%, rgba(124,140,255,.14), transparent 60%), #0E1117;
  border-bottom-color: rgba(255,255,255,.08);
}
html[data-theme="dark"] body.ui-public.lumio-public .post-head,
html[data-theme="dark"] body.ui-public.lumio-public .post-head__title,
html[data-theme="dark"] .hero__title,
html[data-theme="dark"] .sec-title,
html[data-theme="dark"] .section-title,
html[data-theme="dark"] .page-head__title,
html[data-theme="dark"] .tag-detail-head h1,
html[data-theme="dark"] .post-title { color: #F3F5F9; }
html[data-theme="dark"] body.ui-public.lumio-public .post-head__sub,
html[data-theme="dark"] body.ui-public.lumio-public .post-head__meta,
html[data-theme="dark"] .hero__sub,
html[data-theme="dark"] .author-card__bio { color: #98A1B3; }
html[data-theme="dark"] .hero__sub b { color: #E2E7F0; }
html[data-theme="dark"] body.ui-public.lumio-public .post-prose {
  --ob-bg: #13161E;
  --ob-bg-soft: #181C26;
  --ob-bg-sunk: #0E1117;
  --ob-text-normal: #D6DCE8;
  --ob-text-muted: #98A1B3;
  --ob-text-faint: #6B7385;
  --ob-text-accent: #A4B1FF;
  --ob-line: rgba(255,255,255,.08);
  --ob-line-strong: rgba(255,255,255,.14);
  --ob-link-color: #A4B1FF;
  color: #D6DCE8;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose p,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose li,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose td,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose .callout__body {
  color: #D6DCE8;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose h1,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose h2,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose h3,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose h4,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose h5,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose h6,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose strong,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose th {
  color: #F3F5F9;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose a {
  color: #A4B1FF;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose blockquote {
  color: #C7CFDF;
  background: #131722;
  border-left-color: #7C8CFF;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose code:not([class*="language-"]):not(.shiki *) {
  color: #C3CEFF;
  background: #1B2030;
  border-color: rgba(139,155,255,.22);
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose pre,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose pre.shiki {
  color: #E2E7F2;
  background: #10131C;
  border-color: rgba(255,255,255,.09);
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose pre.shiki,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose pre.shiki * {
  color: var(--shiki-dark, #E2E7F2) !important;
  background-color: var(--shiki-dark-bg, #10131C) !important;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose table {
  color: #D6DCE8;
  border-color: rgba(255,255,255,.08);
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose th {
  background: #181C26;
  border-color: rgba(255,255,255,.10);
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose td {
  border-color: rgba(255,255,255,.08);
}
html[data-theme="dark"] .ui-public__footer { background: #0B0D12; border-top-color: rgba(255,255,255,.07); }
html[data-theme="dark"] input,
html[data-theme="dark"] textarea { color: #F3F5F9; }
html[data-theme="dark"] .cmt input,
html[data-theme="dark"] .cmt textarea { background: #0E1117; border-color: rgba(255,255,255,.12); color: #F3F5F9; }
`;
