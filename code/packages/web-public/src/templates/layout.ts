import {
  publicLayout,
  escHtml as escFromUi,
  type ArticleMeta,
  type PublicLayoutOpts,
} from '@opennote/ui/ssg';
import { renderContext } from '../locale-render.js';
import { localePath, publicSlug, type NoteRow, type PromoGame, type SiteConfig } from '@opennote/core';
import { hubRuntime, renderHubFloat } from '../partials/hub.js';
import { renderSearchModal } from '../partials/unified-search.js';
import { renderSubscribeModal } from '../partials/subscribe.js';
import { webUrl, wikiOrigin } from '../docs-settings.js';

export const esc = escFromUi;

export interface LayoutOpts {
  title: string;
  description: string;
  config: SiteConfig;
  body: string;
  noindex?: boolean;
  /** 自定义 robots meta 指令(例如单篇标签页的 'noindex, follow') */
  robots?: string;
  /** 当前导航 id;如 'home' / 'tags' */
  active?: string;
  /** 当前页面路径,用于 canonical / Open Graph URL */
  path?: string;
  canonicalOrigin?: string;
  /** 分享图路径或绝对 URL */
  image?: string;
  /** schema.org 实体,noindex 页面会被 publicLayout 丢弃 */
  jsonLd?: unknown[];
  /** 文章页的 article:* Open Graph meta */
  article?: ArticleMeta;
  /** 额外的 head HTML */
  extraHead?: string;
}

// 样式版本号:默认占位,构建时由 render-site 用 styles.css 内容 hash 覆盖,
// 保证 CSS 一变 URL 就变、浏览器/CDN 缓存自动失效。
let stylesVersion = '20260604-lumio-contrast';

// 平台游戏推荐:由 render-site 在每次渲染前设置,手机底部悬浮条在所有页面共用。
export function getPlatformGames(): PromoGame[] {
  return renderContext()?.games ?? [];
}

// 页面脚本(comments.js / search.js / graph.js / obsidian-runtime.js)的版本号:内容 hash。
// 脚本地址不带版本号时,Cloudflare / 浏览器 / 微信内置浏览器会按小时级缓存旧脚本,
// 新页面配旧脚本就会失效(例如评论框不初始化)。
let scriptsVersion = '';

/** 由 render-site 在渲染前调用,传入所有页面脚本内容的 hash。 */
export function setScriptsVersion(version: string): void {
  scriptsVersion = version;
}

/** 站内脚本地址,带内容版本号:脚本一改,地址就变,缓存自动失效。 */
export function scriptUrl(name: string): string {
  return scriptsVersion ? `/${name}?v=${scriptsVersion}` : `/${name}`;
}

export function engagementScript(section: 'blog' | 'wiki', note: NoteRow): string {
  if (note.visibility !== 'public') return '';
  return `<script defer src="${scriptUrl('engagement.js')}" data-section="${section}" data-slug="${esc(publicSlug(note))}"></script>`;
}

/** 由 render-site 在写出 styles.css 时调用,传入内容 hash 作为缓存版本号。 */
export function setStylesVersion(version: string): void {
  if (version) stylesVersion = version;
}

const LUMIO_CONTRAST_HEAD = `<style>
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
  --accent-soft: #ECEFFF;
  --accent-2: #6171F0;
  --line-strong: #D4DCF5;
  color: var(--ink);
  color-scheme: light;
}
html[data-theme="dark"], html[data-theme="dark"] body.ui-public.lumio-public {
  --primary: #8190FF;
  --primary-d: #A4B1FF;
  --secondary: #5DE2C6;
  --accent: #FFB86B;
  --bg: #0B0D12;
  --ink: #F3F5F9;
  --muted: #98A1B3;
  --faint: #6B7385;
  --line: rgba(255,255,255,.08);
  --card: #13161E;
  --ink-2: #D4DAE6;
  --ink-3: #98A1B3;
  --ink-4: #6B7385;
  --bg-soft: #181C26;
  --bg-sunk: #0E1117;
  --code-bg: #10131B;
  --surface: #13161E;
  --accent-soft: rgba(129,144,255,.15);
  --accent-2: #A4B1FF;
  --line-strong: rgba(255,255,255,.14);
  --shadow-card: 0 1px 2px rgba(0,0,0,.45), 0 12px 28px -12px rgba(0,0,0,.75);
  --shadow-pop: 0 20px 48px -14px rgba(0,0,0,.85);
  color: var(--ink);
  color-scheme: dark;
}
</style>`;

/**
 * 兼容旧调用点的薄壳。把 LayoutOpts 转成 publicLayout 需要的形状,
 * 顺便补:
 *   - mermaid 启动器
 *   - obsidian 运行时(canvas panzoom + html-embed 自适应高度;<script src="..."> 加载,
 *     缓存友好,只有真用到时才付费)
 *   - callout fold 切换
 */
export function layout(o: LayoutOpts): string {
  const origin = wikiOrigin(o.config);
  const blogOrigin = webUrl(o.config.site.url);
  const blogHome = origin && blogOrigin ? new URL(localePath(o.config, '/'), blogOrigin).href : undefined;
  const extraScripts = `<script type="module">
    if (document.querySelector('.mermaid')) {
      const m = await import('https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs');
      const dark = (document.documentElement.getAttribute('data-theme')==='dark') ||
        (!document.documentElement.hasAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
      m.default.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default' });
      await m.default.run({ querySelector: '.mermaid' });
    }
  </script>
  <script>

    document.addEventListener('click', function (ev) {
      const head = ev.target instanceof Element ? ev.target.closest('.callout.is-foldable .callout__title') : null;
      if (!head) return;
      const aside = head.closest('.callout');
      if (!aside) return;
      aside.classList.toggle('is-collapsed');
    });
  </script>
  <script defer src="${scriptUrl('obsidian-runtime.js')}"></script>`;
  const opts: PublicLayoutOpts = {
    title: o.title,
    description: o.description,
    config: o.config,
    verifiedUrls: renderContext()?.alternates(o.path ?? '/') ?? {},
    body: o.body,
    stylesHref: `/styles.css?v=${stylesVersion}`,
    dictionaryHref: scriptUrl('i18n.js'),
    extraHead: `${LUMIO_CONTRAST_HEAD}${o.extraHead ?? ''}`,
    extraScripts,
    afterShell: `${renderHubFloat(getPlatformGames(), o.active)}
      ${renderSearchModal(o.config)}
      ${renderSubscribeModal(o.config)}
      <aside class="cite-popover" hidden aria-hidden="true"><small data-cite-path></small><strong data-cite-title></strong><span data-cite-desc></span></aside>
      <script type="module" src="${scriptUrl('workspace.js')}"${origin && blogHome ? ` data-wiki-origin="${esc(origin)}" data-blog-home="${esc(blogHome)}"` : ''}></script>
      ${o.active === 'docs' ? `<script type="module" src="${scriptUrl('wiki.js')}"></script>` : ''}
      ${hubRuntime()}`,
  };
  if (o.noindex) opts.noindex = true;
  if (o.robots) opts.robots = o.robots;
  if (o.active) opts.active = o.active;
  if (o.path) opts.path = o.path;
  if (o.canonicalOrigin) opts.canonicalOrigin = o.canonicalOrigin;
  if (o.image) opts.image = o.image;
  if (o.jsonLd?.length) opts.jsonLd = o.jsonLd;
  if (o.article) opts.article = o.article;
  return publicLayout(opts);
}
