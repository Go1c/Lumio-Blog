/** Shared module controls, followed by the full-width Wiki workspace. */
export const DOC_CSS = `
html { --nav-h: 68px; --wiki-left-w: 306px; --blog-left-w: 248px; }
.ui-public.lumio-public {
  --wiki-surface: #F6F8FC;
  --wiki-panel: var(--card);
  --action: #505FCD;
  --verified-bg: #EEFBF3; --verified-ink: #18643A;
  --official-bg: #FFF6E5; --official-ink: #805000;
  --pending-bg: #EDF3FF; --pending-ink: #234C9B;
  --rejected-bg: #FEF2F2; --rejected-ink: #B91C1C;
  --paused-bg: #F1F5F9; --paused-ink: #475569;
}
html[data-theme="dark"] body.ui-public.lumio-public {
  --wiki-surface: #0E1117; --wiki-panel: #13161E; --action: #6372F2;
  --verified-bg: rgba(46,196,122,.14); --verified-ink: #BDF5D6;
  --official-bg: rgba(255,180,92,.14); --official-ink: #FFE2BA;
  --pending-bg: rgba(86,148,255,.15); --pending-ink: #CFE2FF;
  --rejected-bg: rgba(239,68,68,.16); --rejected-ink: #FCA5A5;
  --paused-bg: rgba(148,163,184,.16); --paused-ink: #CBD5E1;
}
/* Single-row three-column documentation header (~68px) */
.ui-public__nav.nav {
  position: sticky;
  top: 0;
  z-index: 35;
  display: grid;
  grid-template-columns: minmax(max-content, 1fr) minmax(200px, 380px) minmax(max-content, 1fr);
  align-items: center;
  gap: 16px;
  height: 68px;
  padding: 0 24px;
  width: 100%;
  overflow: visible;
  border-radius: 0;
  border-bottom: 1px solid var(--line);
  background: rgba(255,255,255,.86);
  backdrop-filter: blur(12px);
}
.nav:has(.language-menu[open]),
.nav:has(.nav__official:hover),
.nav:has(.nav__official.is-open),
.nav:has(.nav__official:focus-within) { z-index: 45; }
.nav__left {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 100%;
  min-width: 0;
}
.nav__sep {
  color: var(--faint);
  font-size: 19px;
  font-weight: 300;
  line-height: 1;
  opacity: .6;
  user-select: none;
  margin: 0 2px;
}
.nav__module-tabs {
  display: inline-flex;
  align-items: stretch;
  flex: none;
  gap: 4px;
  height: 100%;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
}
.nav__tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 11px;
  height: 100%;
  border-radius: 0;
  font-family: var(--font-zh);
  font-size: 14.5px;
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  color: var(--muted);
  transition: color .15s ease;
}
.nav__tab:hover { color: var(--ink); text-decoration: none; }
.nav__tab:focus-visible { outline: 2px solid var(--primary); outline-offset: -4px; border-radius: 8px; }
.nav__tab.is-active { color: var(--primary-d); font-weight: 700; background: transparent; box-shadow: none; }
.nav__tab.is-active::after {
  content: "";
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 0;
  height: 3px;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(90deg, var(--primary), var(--primary-d));
}
.nav__center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  width: 100%;
}
.search.search-trigger {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  max-width: 380px;
  flex: 1 1 auto;
  min-width: 0;
  height: 40px;
  padding: 0 10px 0 15px;
  background: #F4F6FC;
  border: 1px solid #DDE3F4;
  border-radius: 999px;
  box-shadow: inset 0 1px 2px rgba(30,42,58,.03);
  cursor: pointer;
  transition: border-color .15s ease, background .15s ease, box-shadow .15s ease;
}
.search-trigger:hover, .search-trigger:focus-within {
  background: #FFFFFF;
  border-color: var(--primary);
  box-shadow: 0 6px 18px -6px rgba(97,113,240,.28), 0 0 0 3px rgba(124,140,255,.11);
}
.search-trigger__open { display: grid; place-items: center; flex: none; padding: 0; border: 0; background: transparent; color: #5263D8; cursor: pointer; }
.search-trigger input { font-weight: 500; cursor: pointer; }
.search-trigger input::placeholder { color: #5D6B88; }
.search-trigger__kbd {
  flex: none;
  padding: 2px 8px;
  font: 700 11px/1.4 var(--mono);
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  color: #4857BB;
  background: #FFFFFF;
}
.nav__right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
}
.nav__official {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 36px;
  border-radius: 999px;
  border: 1px solid transparent;
  color: var(--muted);
  transition: background .15s, border-color .15s, color .15s;
}
.nav__official:hover,
.nav__official.is-open,
.nav__official:focus-within {
  background: #F3F6FD;
  border-color: var(--line);
  color: var(--ink);
}
.nav__official-link {
  display: inline-flex;
  align-items: center;
  height: 100%;
  padding: 0 3px 0 11px;
  font-family: var(--font-zh);
  font-size: 13.5px;
  font-weight: 600;
  color: inherit;
  text-decoration: none;
  white-space: nowrap;
}
.nav__official-link:hover { color: var(--primary-d); text-decoration: none; }
.nav__official-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 9px 0 2px;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  border-radius: 0 999px 999px 0;
}
.nav__caret { transition: transform .16s ease; opacity: .75; }
.nav__official:hover .nav__caret,
.nav__official.is-open .nav__caret,
.nav__official:focus-within .nav__caret { transform: rotate(180deg); color: var(--primary-d); opacity: 1; }
.nav__official-link:focus-visible,
.nav__official-toggle:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; border-radius: 8px; }
.nav__official-panel {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  z-index: 60;
  min-width: 164px;
  padding: 6px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--card);
  box-shadow: 0 18px 42px -12px rgba(30,42,58,.22), 0 4px 12px -4px rgba(30,42,58,.08);
  display: flex;
  flex-direction: column;
  gap: 2px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(4px);
  transition: opacity .15s ease, transform .15s ease, visibility .15s ease;
}
.nav__official-panel::before { content: ""; position: absolute; left: 0; right: 0; top: -12px; height: 12px; }
.nav__official:hover .nav__official-panel,
.nav__official.is-open .nav__official-panel,
.nav__official:focus-within .nav__official-panel {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
}
.nav__official-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 11px;
  border-radius: 9px;
  color: var(--ink);
  font-family: var(--font-zh);
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  text-decoration: none;
  transition: background .12s, color .12s;
}
.nav__official-item:hover { background: var(--accent-soft); color: var(--primary-d); text-decoration: none; }
.nav__studio {
  height: 36px;
  padding: 0 15px;
  border-radius: 999px;
}
html[data-theme="dark"] .ui-public__nav.nav {
  background: rgba(11,13,18,.86);
  border-bottom-color: rgba(255,255,255,.08);
}
html[data-theme="dark"] .nav__sep { color: rgba(255,255,255,.26); opacity: 1; }
html[data-theme="dark"] .nav__module-tabs { background: transparent; border: 0; }
html[data-theme="dark"] .nav__tab { color: #98A1B3; }
html[data-theme="dark"] .nav__tab:hover { color: #F3F5F9; }
html[data-theme="dark"] .nav__tab.is-active { color: #A4B1FF; background: transparent; box-shadow: none; }
html[data-theme="dark"] .nav__tab.is-active::after { background: linear-gradient(90deg, #8190FF, #A4B1FF); }
html[data-theme="dark"] .search.search-trigger { background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.12); box-shadow: inset 0 1px 0 rgba(255,255,255,.04); }
html[data-theme="dark"] .search.search-trigger:hover, html[data-theme="dark"] .search.search-trigger:focus-within { background: rgba(255,255,255,.08); border-color: rgba(139,155,255,.52); box-shadow: 0 0 0 3px rgba(129,144,255,.14); }
html[data-theme="dark"] .search-trigger__open { color: #A4B1FF; }
html[data-theme="dark"] .search-trigger input::placeholder { color: #8E97AA; }
html[data-theme="dark"] .search-trigger__kbd { background: rgba(255,255,255,.07); color: #B8C1D4; border-color: rgba(255,255,255,.12); }
html[data-theme="dark"] .nav__official { color: #98A1B3; }
html[data-theme="dark"] .nav__official:hover,
html[data-theme="dark"] .nav__official.is-open,
html[data-theme="dark"] .nav__official:focus-within {
  background: rgba(255,255,255,.07);
  border-color: rgba(255,255,255,.12);
  color: #F3F5F9;
}
html[data-theme="dark"] .nav__official-link:hover { color: #C3CEFF; }
html[data-theme="dark"] .nav__official-panel {
  background: #151822;
  border-color: rgba(255,255,255,.12);
  box-shadow: 0 22px 48px -12px rgba(0,0,0,.85), 0 4px 12px -4px rgba(0,0,0,.55);
}
html[data-theme="dark"] .nav__official-item { color: #D8DEE9; }
html[data-theme="dark"] .nav__official-item:hover { background: rgba(129,144,255,.16); color: #C3CEFF; }
html[data-theme="dark"] :is(.nav__studio, .hub-card__cta, .hub-float__go, .cmt__send, .listen__btn) { background: linear-gradient(180deg,#7482FF 0%,#5B6AF0 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.24), 0 8px 20px -8px rgba(91,106,240,.65); color: #fff; }
.hub-chip { font-family: inherit; cursor: pointer; }

/* Lightweight blog section switcher in blog content headers */
.page-head { padding: 30px clamp(18px, 2.4vw, 32px) 22px; }
.page-head__inner { position: relative; max-width: 1376px; margin: 0 auto; }
.page-head .blog-subnav { margin-top: 16px; }
.sec-head__lead { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 14px; }
.blog-top-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px 16px; margin: 0 0 16px; }
.blog-top-bar .crumb { margin: 0; }
.blog-subnav {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.blog-subnav__item {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: rgba(255,255,255,.82);
  color: var(--muted);
  font-family: var(--font-zh);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  text-decoration: none;
  white-space: nowrap;
  transition: color .15s, background .15s, border-color .15s;
}
.blog-subnav__item:hover {
  color: var(--primary-d);
  border-color: var(--line-strong);
  background: #FFFFFF;
  text-decoration: none;
}
.blog-subnav__item.is-active {
  color: var(--primary-d);
  background: var(--accent-soft);
  border-color: rgba(124,140,255,.35);
  font-weight: 700;
}
html[data-theme="dark"] .blog-subnav__item {
  background: rgba(255,255,255,.04);
  border-color: rgba(255,255,255,.10);
  color: #98A1B3;
}
html[data-theme="dark"] .blog-subnav__item:hover {
  background: rgba(255,255,255,.09);
  border-color: rgba(139,155,255,.34);
  color: #F3F5F9;
}
html[data-theme="dark"] .blog-subnav__item.is-active {
  background: rgba(129,144,255,.18);
  border-color: rgba(139,155,255,.42);
  color: #C3CEFF;
}

/* Unified full-bleed dual-wing canvas across Blog Home, Blog Post, and Wiki (zero jump on 2000px+ screens). */
.body, .post-page { max-width: none; width: 100%; margin: 0; }
.body:has(.home-hub) { grid-template-columns: var(--blog-left-w, 248px) minmax(0, 1fr); }
.home-hub { padding: 12px; background: var(--wiki-surface); border-right: 1px solid var(--line); }
.home-hub__rail { top: calc(var(--nav-h) + 12px); }
.body > .content { padding: 20px clamp(16px, 2vw, 28px) 40px; width: 100%; max-width: 1760px; margin: 0 auto; }
.sec-head--home { flex-wrap: wrap; gap: 10px 16px; }
.sec-head__actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 14px; }
.home-quick-tags { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.home-quick-tags .tag-inline { text-decoration: none; font-weight: 700; transition: transform .12s, filter .12s; }
.home-quick-tags .tag-inline:hover { transform: translateY(-1px); filter: brightness(1.06); text-decoration: none; }
.home-quick-tags .tag-inline.is-current { background: var(--primary-d); color: #fff; }
html[data-theme="dark"] .home-quick-tags .tag-inline.is-current { background: linear-gradient(180deg,#7482FF,#5B6AF0); color: #fff; box-shadow: inset 0 1px 0 rgba(255,255,255,.22); }

.post-page { padding: 0; }
.layout--hub .post-article > .crumb { margin: 0 0 14px; }
.layout.layout--post.layout--hub { grid-template-columns: var(--blog-left-w, 248px) minmax(0, 1fr) 268px; gap: 0; align-items: start; }
.layout--hub > .hub-rail { padding: 12px; min-height: calc(100dvh - var(--nav-h)); top: var(--nav-h); background: var(--wiki-surface); border-right: 1px solid var(--line); }
.layout--hub .post-article { max-width: clamp(880px, 56vw, 1180px); padding: 28px clamp(22px, 3vw, 48px) 56px; }
.layout--hub > .post-rail { top: var(--nav-h); padding: 20px 22px 24px 0; }
@media (max-width: 1179.98px) {
  .layout.layout--post.layout--hub { grid-template-columns: var(--blog-left-w, 248px) minmax(0, 1fr); gap: 0; }
}
@media (max-width: 900px) {
  .body:has(.home-hub), .layout.layout--post.layout--hub { grid-template-columns: minmax(0, 1fr); }
  .body > .content, .layout--hub .post-article { padding: 18px 16px 32px; }
}
.hub-float__tree-btn { flex: none; cursor: pointer; font: 700 13px var(--font); height: 36px; padding: 0 10px; border-radius: 10px; border: 0; background: var(--accent-soft); color: var(--primary-d); }
@media (max-width: 1120px) {
  .ui-public__nav.nav {
    grid-template-columns: minmax(max-content, 1fr) minmax(160px, 320px) minmax(max-content, 1fr);
    gap: 10px;
    padding: 0 16px;
  }
}
@media (max-width: 900px) {
  .ui-public__nav.nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    flex-wrap: nowrap;
    height: 58px;
    padding: 0 12px;
  }
  .nav__left { gap: 6px; flex: 0 1 auto; }
  .nav__center { flex: none; width: auto; margin-left: auto; }
  .nav__right { gap: 6px; flex: none; }
  .ui-public__brand .lumio-mark { width: 32px; height: 32px; }
  .nav :is(.lumio-word, .nav__official, .nav__studio) { display: none; }
  .nav__sep { font-size: 16px; margin: 0; }
  .nav__tab { padding: 0 8px; font-size: 13px; gap: 4px; }
  .nav__tab.is-active::after { left: 6px; right: 6px; }
  .search.search-trigger { flex: none; min-width: 0; width: 36px; height: 36px; padding: 0; justify-content: center; border-radius: 10px; }
  .search-trigger input, .search-trigger__kbd { display: none; }
  .search-trigger__open { width: 100%; height: 100%; }
}
@media (max-width: 420px) {
  .ui-public__nav.nav { padding-inline: 8px; gap: 4px; }
  .nav__left { gap: 4px; }
  .nav__sep { display: none; }
  .nav__tab { padding: 0 6px; font-size: 12.5px; }
  .hub-float__bar { gap: 4px; }
}

/* Shared dialogs, inline subscriptions, and reference previews. */
.lumio-dialog { color: var(--ink); background: var(--card); border: 1px solid var(--line-strong); border-radius: 20px; max-height: 85dvh; box-shadow: var(--shadow-pop); font: inherit; overflow: auto; overscroll-behavior: contain; }
.lumio-dialog::backdrop { background: rgb(12 18 35 / .55); backdrop-filter: blur(4px); }
html:has(.lumio-dialog[open]) { overflow: hidden; }
.dialog-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dialog-head h2, .sub-inline h2, .wiki-blog-bridge h2 { font-size: 17px; line-height: 1.4; margin: 0; }
.search-modal { width: min(640px, calc(100% - 24px)); margin: min(10vh, 72px) auto 0; padding: 0; }
.search-modal .dialog-head { padding: 12px 16px; }
.search-modal input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--ink); font: 600 16px var(--font); }
.search-scopes, .sub-channels, .drawer-tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.search-scopes { padding: 10px 16px; border-block: 1px solid var(--line); background: var(--wiki-surface); }
.search-scopes button, .sub-channels button, .drawer-tabs button, [data-toggle-toc] {
  padding: 5px 9px; border: 1px solid var(--line-strong); background: var(--wiki-panel); border-radius: 8px; color: var(--muted); font: 600 12px var(--font); cursor: pointer;
}
.search-scopes b { font-family: var(--mono); }
.search-scopes [aria-pressed="true"], .sub-channels [aria-selected="true"], .drawer-tabs [aria-selected="true"] { background: var(--accent-soft); color: var(--primary-d); border-color: var(--primary); }
.search-status { margin: 10px 18px; font-size: 13px; color: var(--muted); }
.search-hits { max-height: min(380px, 48dvh); overflow-y: auto; padding: 0 8px 8px; }
.search-hit { display: flex; align-items: start; gap: 12px; padding: 10px; border-radius: 10px; color: var(--ink); text-decoration: none; }
.search-hit:hover, .search-hit:focus-visible { background: var(--wiki-surface); }
.hit-badge, .toc__count { flex: none; border-radius: 7px; padding: 3px 7px; font: 700 11px var(--font); background: var(--accent-soft); color: var(--primary-d); }
.search-hit__copy, .bridge-card, .fs-subcard, .doc-pager__link { display: grid; gap: 5px; min-width: 0; overflow-wrap: anywhere; }
.search-hit__copy > span, .sub-inline p, .sub-modal p, .bridge-card span, .fs-subcard span, .fs-subcard small { color: var(--muted); font-size: 13px; }
.search-hit mark { border-radius: 3px; background: var(--official-bg); color: var(--official-ink); box-shadow: inset 0 -1px #BC8D3B; }
.sub-inline, .wiki-blog-bridge { margin: 26px 0 0; padding: 18px 20px; border-radius: 16px; border: 1px solid var(--line-strong); background: linear-gradient(135deg,var(--wiki-surface),var(--card)); }
.sub-inline { background: linear-gradient(140deg,var(--accent-soft),var(--wiki-surface) 80%); }
.sub-inline p, .sub-modal p { margin: 6px 0 12px; }
.sub-modal { width: min(520px, calc(100% - 24px)); padding: 22px; }
.sub-modal h3 { font-size: 14px; margin: 20px 0 8px; }
.sub-form { display: flex; gap: 8px; flex-wrap: wrap; }
.sub-form input { flex: 1 1 160px; min-width: 0; border: 1px solid var(--line-strong); border-radius: 10px; height: 38px; background: var(--wiki-panel); color: var(--ink); padding: 0 12px; font: inherit; font-size: 14px; }
.sub-submit-btn { border: 0; border-radius: 10px; padding: 8px 14px; color: #fff; font: 700 13px var(--font); background: var(--action); cursor: pointer; }
.sub-submit-btn:disabled { opacity: .7; }
.sub-form output:not(:empty) { width: 100%; font-size: 13px; color: var(--official-ink); }
.sub-form.is-sent output { color: var(--verified-ink); }
.sub-hint { flex: 1 0 100%; margin: 2px 0 0 !important; font-size: 12px !important; color: var(--muted); }
.sub-inline .sub-channels { margin-top: 12px; font-size: 12px; color: var(--muted); }
.sub-channel { display: flex; align-items: center; gap: 12px; padding: 14px; margin-top: 10px; border: 1px solid var(--line); border-radius: 12px; background: var(--wiki-surface); font-size: 14px; }
.sub-channel--stack { flex-direction: column; align-items: stretch; gap: 12px; }
.sub-channel__row { display: flex; align-items: center; gap: 12px; }
.sub-channel__row + .sub-channel__row { padding-top: 12px; border-top: 1px solid var(--line); }
.sub-channel__links { display: flex; flex-wrap: wrap; gap: 6px 12px; margin-top: 6px; font-size: 13px; }
.sub-channel a, .wiki-ad-card a { display: inline-block; font-weight: 700; color: var(--primary-d); margin-right: 10px; }
.sub-channel p { margin: 4px 0; }
.sub-channel__qr { width: 88px; height: 88px; object-fit: contain; border-radius: 8px; background: #fff; padding: 3px; flex-shrink: 0; }
.lumio-dialog [hidden], .wiki-node[hidden] { display: none; }
.cite-popover { position: fixed; width: min(310px,calc(100vw - 16px)); z-index: 50; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--wiki-panel); box-shadow: var(--shadow-pop); padding: 12px 15px; pointer-events: none; }
.cite-popover:not([hidden]) { display: grid; gap: 4px; }
.cite-popover small, .cite-popover span { color: var(--muted); font-size: 12px; }
.cite-popover strong { color: var(--ink); font-size: 14px; }
.cite-popover > * { overflow-wrap: anywhere; }
/* 正文链接与站内引用：默认带柔和底线，提升可点击辨识度 */
body.ui-public.lumio-public .post-prose.hf-prose a:not(.fs-btn):not(:has(img)):not(.fs-subcard):not(.heading-anchor):not(.cm-tag):not(.embed-file):not(.embed-pdf__fallback):not(.embed-note__title):not([class*="fs-gamecard__"]),
body.ui-public.lumio-public .post-prose.hf-prose .fs-cite:not(.fs-btn) {
  display: inline;
  color: #245BCA;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
  text-decoration-color: rgba(36, 91, 202, 0.36);
  text-underline-offset: 4px;
  border-bottom: 0;
  border-radius: 4px;
  padding: 1px 2px;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  transition: background-color 0.14s ease, text-decoration-color 0.14s ease;
}
body.ui-public.lumio-public .post-prose.hf-prose a:not(.fs-btn):not(:has(img)):not(.fs-subcard):not(.heading-anchor):not(.cm-tag):not(.embed-file):not(.embed-pdf__fallback):not(.embed-note__title):not([class*="fs-gamecard__"]):hover,
body.ui-public.lumio-public .post-prose.hf-prose .fs-cite:not(.fs-btn):hover {
  background: rgba(36, 91, 202, 0.09);
  text-decoration-color: currentColor;
}
body.ui-public.lumio-public .post-prose.hf-prose a:has(img):not(.fs-btn),
body.ui-public.lumio-public .post-prose.hf-prose a.fs-subcard {
  text-decoration: none;
}
.fs-cite .fs-cite__icon { display: inline; width: 15px; height: 15px; vertical-align: -2px; margin-right: 3px; }
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose a:not(.fs-btn):not(:has(img)):not(.fs-subcard):not(.heading-anchor):not(.cm-tag):not(.embed-file):not(.embed-pdf__fallback):not(.embed-note__title):not([class*="fs-gamecard__"]),
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose .fs-cite:not(.fs-btn) {
  color: #8AB4FF;
  text-decoration-color: rgba(138, 180, 255, 0.42);
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose a:not(.fs-btn):not(:has(img)):not(.fs-subcard):not(.heading-anchor):not(.cm-tag):not(.embed-file):not(.embed-pdf__fallback):not(.embed-note__title):not([class*="fs-gamecard__"]):hover,
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose .fs-cite:not(.fs-btn):hover {
  background: rgba(138, 180, 255, 0.14);
  text-decoration-color: currentColor;
}

/* Full-bleed dual-wing workspace. Each wing scrolls independently. */
.wiki-grid { display: grid; grid-template-columns: var(--wiki-left-w, 306px) minmax(0,1fr) 276px; align-items: start; }
.wiki-left, .wiki-right { position: sticky; top: var(--nav-h); min-width: 0; display: flex; flex-direction: column; gap: 12px; }
.wiki-left { z-index: 20; padding: 14px; height: calc(100dvh - var(--nav-h)); background: var(--wiki-surface); border-right: 1px solid var(--line); }
.wiki-right { max-height: calc(100dvh - var(--nav-h)); overflow: auto; overscroll-behavior: contain; padding: 20px 22px 24px 0; scrollbar-width: thin; }
.wiki-right .hub-play__list { max-height: min(24vh,224px); overflow: auto; }
@media (max-height: 750px) {
  .wiki-right .hub-play__list { max-height: clamp(46px, calc(42vh - 190px), 132px); }
}
.wiki-main { min-width: 0; width: 100%; max-width: clamp(920px, 62vw, 1360px); margin: 0 auto; padding: 28px clamp(22px,3vw,48px) 56px; overflow-wrap: anywhere; }
.wiki-main .crumb { margin: 0 0 14px; }
.wiki-doc-title { font: 800 clamp(24px,2.2vw,38px)/1.24 var(--font); letter-spacing: -.015em; color: var(--ink); margin: 0 0 10px; }
.wiki-doc-lead { font-size: 15.5px; line-height: 1.72; margin: 0; }
.wiki-meta-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; margin: 10px 0 24px; color: var(--muted); font-size: 12.5px; }
.status-pill { display: inline-flex; font-weight: 700; font-size: 12px; padding: 2px 9px; border-radius: 999px; background: var(--accent-soft); color: var(--primary-d); }
.status-pill--verified { color: var(--verified-ink); background: var(--verified-bg); }
.status-pill--official { color: var(--official-ink); background: var(--official-bg); }
.status-pill--pending { color: var(--pending-ink); background: var(--pending-bg); }
.hub-card--compact { padding: 12px; }
.hub-card--compact .hub-card__title { font-size: 15.5px; margin: 8px 0 10px; }
.hub-card--compact .hub-card__chips { margin: 0 0 8px; }
.hub-card--compact .hub-chip { white-space: normal; }
.hub-card--compact .hub-card__cta { height: 34px; font-size: 13px; }
.wiki-space-head { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 2px 3px 10px; border-bottom: 1px solid var(--line); }
.wiki-space-badge { flex: none; display: grid; place-items: center; min-width: 32px; height: 32px; padding: 0 4px; border-radius: 9px; background: #E9E4FF; border: 1px solid #D0B9ED; color: #722ABB; font-weight: 800; }
.wiki-space-title, .wiki-node__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: inherit; text-decoration: none; }
.wiki-space-title { font-size: 13.5px; font-weight: 800; }
.wiki-left__panel { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.wiki-filter { flex: none; display: flex; align-items: center; gap: 7px; border: 1px solid var(--line-strong); border-radius: 9px; padding: 5px 9px; margin-bottom: 8px; color: var(--muted); background: var(--wiki-panel); }
.wiki-filter input { min-width: 0; width: 100%; border: 0; background: transparent; color: var(--ink); font: 13px var(--font); }
.wiki-tree { flex: 1; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; font-size: 13px; }
.wiki-tree__home { display: flex; align-items: center; gap: 7px; padding: 6px 8px; margin-bottom: 4px; border-radius: 8px; color: var(--ink); font-weight: 700; text-decoration: none; min-width: 0; }
.wiki-tree__home span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wiki-tree__home:hover, .wiki-tree__home.is-active { background: var(--accent-soft); text-decoration: none; }
.wiki-tree__home.is-active { color: var(--primary-d); }
html[data-theme="dark"] .wiki-tree__home.is-active { color: #C7D0FF; }
.wiki-tree ul { list-style: none; margin: 0; padding: 0; }
.wiki-tree ul ul { margin-left: 9px; padding-left: 6px; border-left: 1px solid var(--line); }
.wiki-node { margin: 2px 0; }
.wiki-node__row { display: flex; align-items: center; gap: 4px; padding: 3px 4px; border-radius: 8px; }
.wiki-node__row:hover, .wiki-node__row.is-active { background: var(--accent-soft); }
.wiki-node__row.is-active { color: var(--primary-d); font-weight: 700; }
.wiki-node__caret, button.wiki-node__label { color: inherit; border: 0; background: transparent; font: inherit; text-align: left; cursor: pointer; }
.wiki-node__caret, .wiki-node__leaf-pad { flex: 0 0 18px; padding: 0; text-align: center; }
.wiki-node__label { flex: 1; padding: 4px 0; }
.wiki-node__icon { font-size: 12px; }
.wiki-node:is(.is-open,.is-filter-open) > .wiki-node__row .wiki-node__caret { transform: rotate(90deg); }
.wiki-interactive .wiki-node:not(.is-open):not(.is-filter-open) > ul { display: none; }
.wiki-resizer { position: absolute; right: -4px; top: 0; bottom: 0; width: 8px; cursor: col-resize; touch-action: none; }
.wiki-resizer:hover, .wiki-resizer:focus-visible, .wiki-resizing .wiki-resizer { background: var(--accent-soft); }
.wiki-resizing, .wiki-resizing * { cursor: col-resize; user-select: none; }
.wiki-edge-toggle { position: absolute; top: 22px; right: -13px; display: inline-flex; align-items: center; justify-content: center; gap: 3px; width: 26px; height: 26px; padding: 0; border: 1px solid var(--line-strong); border-radius: 50%; background: var(--wiki-panel); color: var(--muted); box-shadow: var(--shadow-card); font-weight: 700; cursor: pointer; }
.wiki-edge-toggle__arrow { font: 700 20px/1 var(--font); }
.wiki-edge-toggle__txt { display: none; }
html.tree-collapsed .wiki-grid { grid-template-columns: 12px minmax(0,1fr) 276px; }
html.tree-collapsed .wiki-left { padding: 0; }
html.tree-collapsed .wiki-left > :not(.wiki-edge-toggle) { display: none; }
html.tree-collapsed .wiki-edge-toggle { left: 0; right: auto; height: 32px; width: max-content; padding: 0 10px 0 7px; border-radius: 0 999px 999px 0; border-color: var(--action); background: var(--action); color: #fff; }
html.tree-collapsed .wiki-edge-toggle__txt { display: inline; }
html.tree-collapsed .wiki-edge-toggle__arrow { transform: rotate(180deg); }
.wiki-main :is(h2,h3), .post-prose :is(h2,h3) { scroll-margin-top: calc(var(--nav-h) + 18px); }
.wiki-progress { position: fixed; top: var(--nav-h); left: 0; right: 0; height: 2px; z-index: 30; pointer-events: none; }
.wiki-progress i { display: block; height: 100%; background: var(--primary); }
.wiki-right .toc { flex: none; position: static; margin: 0; padding: 12px; }
.toc__head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; font-size: 13.5px; }
.toc__title, .hub-play__title { display: inline-flex; align-items: center; gap: 6px; font-weight: 800; color: var(--ink); }
.toc__title::before, .hub-play__title::before { content: ""; width: 3.5px; height: 14px; border-radius: 2px; background: var(--primary); flex: none; }
[data-toggle-toc] { margin-left: auto; padding: 3px 6px; font-size: 11px; }
.wiki-right .toc__list { max-height: clamp(190px, 31vh, 290px); overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.toc-group__h2 { display: flex; align-items: center; gap: 3px; }
.toc-group__h2 .toc__link { flex: 1; min-width: 0; }
.toc-group__subs { margin-left: 8px; padding-left: 8px; border-left: 1px solid var(--line); }
.toc-group__sub-badge { display: none; color: var(--muted); font: 11px var(--mono); }
.wiki-interactive .toc.is-smart-fold .toc-group:not(.is-active-group) .toc-group__subs { display: none; }
.wiki-interactive .toc.is-smart-fold .toc-group:not(.is-active-group) .toc-group__sub-badge { display: inline-block; }
.wiki-ad-card { padding: 14px; border-radius: 16px; color: var(--ink); background: var(--official-bg); border: 1px solid color-mix(in srgb,var(--official-ink) 28%,transparent); }
.wiki-ad-card__badge { color: var(--official-ink); font-size: 11px; font-weight: 700; }
.wiki-ad-card h3 { margin: 5px 0; font-size: 16px; }
.wiki-ad-card p, .wiki-ad-card a { font-size: 13px; margin: 5px 0; }
.doc-group { margin-top: 26px; }
.doc-group h2 { font-size: 19px; margin-bottom: 12px; }
.fs-subpages { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-top: 12px; }
.wiki-blog-bridge__grid, .doc-pager { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; margin-top: 12px; }
.bridge-card, .fs-subcard, .doc-pager__link { align-content: start; padding: 14px 16px; background: var(--wiki-panel); border: 1px solid var(--line); border-radius: 14px; text-decoration: none; transition: border-color .15s, transform .15s, box-shadow .15s; }
.fs-subcard__cat { justify-self: start; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; background: var(--accent-soft); color: var(--primary-d); }
.bridge-card strong, .fs-subcard strong, .doc-pager strong { color: var(--ink); font-size: 14.5px; line-height: 1.4; }
.bridge-card:hover, .fs-subcard:hover, .doc-pager__link:hover { border-color: var(--primary); transform: translateY(-2px); box-shadow: var(--shadow-card); text-decoration: none; }
.doc-pager { border-top: 1px solid var(--line); padding-top: 18px; margin-top: 24px; }
.doc-pager small { color: var(--muted); }
.doc-pager__link--next { text-align: right; }
.wiki-drawer { position: fixed; inset: 0 auto 0 0; margin: 0; width: min(88vw,380px); height: 100dvh; max-height: 100dvh; padding: 16px; border-radius: 0 16px 16px 0; }
.wiki-drawer[open], .wiki-drawer #drawer-tree { display: flex; flex-direction: column; gap: 12px; }
@media (prefers-reduced-motion: no-preference) {
  .wiki-drawer[open] { animation: wiki-drawer-enter 180ms ease-out; }
  @keyframes wiki-drawer-enter { from { transform: translateX(-100%); } to { transform: translateX(0); } }
}
.wiki-drawer #drawer-tree[hidden] { display: none; }
.wiki-drawer [role="tabpanel"] { flex: 1; min-height: 0; overflow: auto; }
.wiki-drawer .wiki-space-head { border: 0; padding: 0; }
.wiki-drawer .toc { position: static; border: 0; box-shadow: none; padding: 0; }
.wiki-drawer .toc__head { display: none; }
.wiki-studio-bar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid var(--line-strong);
  background: var(--wiki-panel);
  color: var(--muted);
  font-size: 12px;
  line-height: 1.35;
  text-decoration: none;
  transition: border-color .15s, background .15s, color .15s;
}
.wiki-studio-bar:hover {
  border-color: var(--primary);
  background: var(--accent-soft);
  color: var(--ink);
  text-decoration: none;
}
.wiki-studio-bar__lead {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wiki-studio-bar__dot { flex: none; opacity: .55; }
.wiki-studio-bar__cta {
  flex: none;
  font-weight: 700;
  color: var(--primary-d);
  white-space: nowrap;
}
html[data-theme="dark"] .wiki-studio-bar {
  background: rgba(255,255,255,.04);
  border-color: rgba(255,255,255,.10);
  color: #98A1B3;
}
html[data-theme="dark"] .wiki-studio-bar:hover {
  background: rgba(129,144,255,.14);
  border-color: rgba(139,155,255,.38);
  color: #F3F5F9;
}
html[data-theme="dark"] .wiki-studio-bar__cta { color: #A4B1FF; }
.drawer-top { padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.drawer-module-switch { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.drawer-module-switch__tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
  text-decoration: none;
  white-space: nowrap;
}
.drawer-module-switch__tab:hover { color: var(--ink); background: var(--wiki-surface); text-decoration: none; }
.drawer-module-switch__tab.is-active {
  color: var(--primary-d);
  font-weight: 700;
  background: var(--accent-soft);
}
.drawer-module-switch__tab.is-active::after {
  content: "";
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 0;
  height: 2.5px;
  border-radius: 2px;
  background: var(--primary);
}
.drawer-foot {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}
.drawer-official-links {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  font-size: 12px;
  color: var(--faint);
}
.drawer-official-links a { color: var(--muted); font-weight: 600; text-decoration: none; }
.drawer-official-links a:hover { color: var(--primary-d); }
.drawer-module-switch__tab:focus-visible,
.blog-subnav__item:focus-visible,
.wiki-studio-bar:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
.drawer-module-switch__tab:focus:not(:focus-visible) { outline: none; }
html[data-theme="dark"] .drawer-module-switch__tab { color: #98A1B3; }
html[data-theme="dark"] .drawer-module-switch__tab.is-active { color: #C3CEFF; background: rgba(129,144,255,.16); }
.wiki-lightbox { padding: 0; border: 0; background: transparent; box-shadow: none; }
.wiki-lightbox img { display: block; max-width: 92vw; max-height: 84dvh; border-radius: 12px; object-fit: contain; }
.wiki-lightbox button { position: absolute; top: 8px; right: 8px; }
html[data-theme="dark"] .wiki-space-badge { background: rgba(155,127,240,.18); color: #DFD1FF; border-color: rgba(155,127,240,.34); }
html[data-theme="dark"] :is(.wiki-right .side-card, .wiki-right .hub-play, .wiki-drawer) { background: var(--wiki-panel); border-color: var(--line); }
html[data-theme="dark"] .wiki-ad-card {
  background: radial-gradient(120% 90% at 100% 0%, rgba(255,184,107,.15) 0%, transparent 58%), #14161E;
  border-color: rgba(255,184,107,.24);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05);
}
html[data-theme="dark"] .wiki-ad-card__badge { color: #FFCC85; }
html[data-theme="dark"] .wiki-ad-card p { color: var(--muted); }
html[data-theme="dark"] .wiki-node__row.is-active { color: #C3CEFF; }
html[data-theme="dark"] .toc__link.is-active { color: #C3CEFF; background: var(--accent-soft); }
html[data-theme="dark"] .wiki-edge-toggle { color: #B8C2D6; }
body.ui-public.lumio-public .post-prose .fs-table-wrap { overflow-x: auto; max-width: 100%; margin: 16px 0; border: 1px solid var(--line); border-radius: 12px; background: var(--wiki-panel); }
body.ui-public.lumio-public .post-prose .fs-table-wrap table { display: table; min-width: 100%; margin: 0; }
body.ui-public.lumio-public .post-prose .fs-table-wrap :is(td,th):first-child { position: sticky; left: 0; z-index: 1; color: var(--ink); background: var(--wiki-panel); }
body.ui-public.lumio-public .post-prose .fs-table-wrap th:first-child { background: var(--wiki-surface); }
body.ui-public.lumio-public .post-prose .code-wrap { position: relative; margin: 1em 0; }
body.ui-public.lumio-public .post-prose .code-wrap > pre,
body.ui-public.lumio-public .post-prose .code-wrap > pre.shiki { margin: 0; padding-right: 78px; }
.code-copy {
  position: absolute; top: 10px; right: 10px; z-index: 2;
  display: inline-flex; align-items: center; gap: 4px;
  height: 28px; padding: 0 9px; border-radius: 7px;
  border: 1px solid var(--line-strong, #D4DCF5);
  background: rgba(255, 255, 255, .92); color: var(--muted, #6B7894);
  font: 600 12px/1 var(--font); cursor: pointer;
  backdrop-filter: blur(4px);
  transition: color .15s, border-color .15s, background .15s;
}
.code-copy:hover, .code-copy:focus-visible { color: var(--primary-d); border-color: var(--primary); background: #fff; }
.code-copy__check { display: none; }
.code-copy.is-copied { color: var(--verified-ink, #18643A); background: var(--verified-bg, #EEFBF3); border-color: #9EE0B8; }
.code-copy.is-copied .code-copy__icon { display: none; }
.code-copy.is-copied .code-copy__check { display: block; }
html[data-theme="dark"] .code-copy { background: rgba(20,23,32,.88); border-color: rgba(255,255,255,.13); color: #98A1B3; }
html[data-theme="dark"] .code-copy:hover, html[data-theme="dark"] .code-copy:focus-visible { color: #F3F5F9; border-color: rgba(139,155,255,.45); background: #1B2030; }
html[data-theme="dark"] .code-copy.is-copied { color: #BDF5D6; background: rgba(46,196,122,.16); border-color: rgba(82,222,154,.42); }
@media (min-width: 1920px) {
  .prose.hf-prose,
  .prose.hf-prose p,
  .post-prose.hf-prose { font-size: 16px; line-height: 1.85; }
  .wiki-doc-lead { font-size: 16.5px; }
  .post-prose.hf-prose pre,
  .post-prose.hf-prose pre.shiki { font-size: 14px; }
  .post-prose.hf-prose img { max-width: min(100%, 1080px); }
}
@media (min-width: 2400px) {
  .wiki-main { max-width: 1440px; }
  .layout--hub .post-article { max-width: 1240px; }
  .wiki-grid { grid-template-columns: var(--wiki-left-w, 306px) minmax(0, 1fr) 304px; }
  html.tree-collapsed .wiki-grid { grid-template-columns: 12px minmax(0, 1fr) 304px; }
  .post-title { font-size: 38px; }
  .prose.hf-prose,
  .prose.hf-prose p,
  .post-prose.hf-prose { font-size: 17px; line-height: 1.86; }
  .prose.hf-prose h2,
  .post-prose.hf-prose h2 { font-size: 24px; }
  .post-prose.hf-prose h3 { font-size: 19.5px; }
  .wiki-doc-lead { font-size: 17.5px; }
  .post-prose.hf-prose pre,
  .post-prose.hf-prose pre.shiki { font-size: 14.5px; }
}
@media (max-width: 1180px) {
  .wiki-grid { grid-template-columns: var(--wiki-left-w,306px) minmax(0,1fr); }
  html.tree-collapsed .wiki-grid { grid-template-columns: 12px minmax(0,1fr); }
  .wiki-right { display: none; }
}
@media (max-width: 900px) {
  .wiki-grid, html.tree-collapsed .wiki-grid { display: block; }
  .wiki-left { display: none; }
  .wiki-main { padding: 16px 16px 28px; }
  .fs-subpages, .wiki-blog-bridge__grid { grid-template-columns: 1fr; }
}

/* 方案 B 响应式作品体验卡（::: gamecards / ::: gamecard） */
.fs-gamecards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
  gap: 14px;
  margin: 16px 0 22px;
}
.fs-gamecards:has(> .fs-gamecard:only-child) {
  grid-template-columns: minmax(0, 560px);
}
.fs-gamecard {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--border, #e2e8f0);
  background: var(--card, var(--surface, #ffffff));
  transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
}
.post-prose > .fs-gamecard {
  margin: 16px 0 22px;
  max-width: 560px;
}
.fs-gamecard:hover {
  border-color: #245BCA;
  box-shadow: 0 6px 20px rgba(36, 91, 202, 0.12);
  transform: translateY(-1px);
}
.fs-gamecard__left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}
.fs-gamecard__icon {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--border, #e2e8f0);
  display: block;
  text-decoration: none !important;
}
.fs-gamecard__icon--fallback {
  display: grid;
  place-items: center;
  background: linear-gradient(160deg, #2A70E2 0%, #184EB6 100%);
  color: #ffffff !important;
  font-size: 26px;
  font-weight: 800;
  line-height: 1;
}
.fs-gamecard__icon img,
body.ui-public.lumio-public .post-prose.hf-prose .fs-gamecard__icon img {
  width: 100%;
  height: 100%;
  max-width: none;
  margin: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  object-fit: cover;
  display: block;
  cursor: inherit;
}
.fs-gamecard__meta {
  min-width: 0;
  flex: 1;
}
.fs-gamecard__head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  min-width: 0;
}
body.ui-public.lumio-public .post-prose.hf-prose a.fs-gamecard__title,
.fs-gamecard__title {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  max-width: 100%;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.35;
  color: #245BCA;
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
  text-decoration-color: rgba(36, 91, 202, 0.4);
  text-underline-offset: 4px;
  transition: text-decoration-color 0.14s ease;
}
body.ui-public.lumio-public .post-prose.hf-prose a.fs-gamecard__title:hover,
a.fs-gamecard__title:hover {
  text-decoration-color: currentColor;
}
.fs-gamecard__title--static {
  color: var(--ink, #1E2A3A);
  text-decoration: none;
}
.fs-gamecard__arrow {
  flex-shrink: 0;
  font-size: 0.9em;
}
.fs-gamecard__status {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.4;
  background: var(--verified-bg, #EEFBF3);
  color: var(--verified-ink, #18643A);
}
.fs-gamecard[data-status="prereg"] .fs-gamecard__status,
.fs-gamecard[data-status="reviewing"] .fs-gamecard__status,
.fs-gamecard[data-status="suspended"] .fs-gamecard__status {
  background: var(--official-bg, #FFF6E5);
  color: var(--official-ink, #805000);
}
.fs-gamecard[data-status="demo"] .fs-gamecard__status {
  background: var(--pending-bg, #EDF3FF);
  color: var(--pending-ink, #234C9B);
}
.fs-gamecard[data-status="rejected"] .fs-gamecard__status {
  background: var(--rejected-bg, #FEF2F2);
  color: var(--rejected-ink, #B91C1C);
}
.fs-gamecard[data-status="paused"] .fs-gamecard__status {
  background: var(--paused-bg, #F1F5F9);
  color: var(--paused-ink, #475569);
}
.fs-gamecard__tagline {
  margin: 4px 0 8px;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--muted, #5b6880);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.fs-gamecard__actions {
  display: flex;
  align-items: center;
  gap: 4px 8px;
  flex-wrap: wrap;
  margin-top: 6px;
}
.fs-gamecard__tagline + .fs-gamecard__actions {
  margin-top: 0;
}
body.ui-public.lumio-public .post-prose.hf-prose a.fs-gamecard__cta,
.fs-gamecard__cta {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.45;
  background: #16794B;
  color: #ffffff !important;
  text-decoration: none !important;
  transition: background-color 0.14s ease;
}
body.ui-public.lumio-public .post-prose.hf-prose a.fs-gamecard__cta:hover,
.fs-gamecard__cta:hover {
  background: #12623D;
}
.fs-gamecard__hint {
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--muted, #5b6880);
}
.fs-gamecard__qr-side {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-left: 14px;
  border-left: 1px dashed var(--border, #e2e8f0);
  text-decoration: none !important;
}
body.ui-public.lumio-public .post-prose.hf-prose a.fs-gamecard__qr-side {
  color: inherit;
  text-decoration: none;
}
.fs-gamecard__qr-box {
  display: block;
  width: 76px;
  height: 76px;
  box-sizing: border-box;
  background: #ffffff;
  padding: 4px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: transform 0.18s ease;
}
.fs-gamecard__qr-side:hover .fs-gamecard__qr-box {
  transform: scale(1.12);
}
.fs-gamecard__qr-box img,
body.ui-public.lumio-public .post-prose.hf-prose .fs-gamecard__qr-box img {
  width: 100%;
  height: 100%;
  max-width: none;
  margin: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  object-fit: contain;
  display: block;
  cursor: inherit;
}
div.fs-gamecard__qr-side .fs-gamecard__qr-box img,
body.ui-public.lumio-public .post-prose.hf-prose div.fs-gamecard__qr-side .fs-gamecard__qr-box img {
  cursor: zoom-in;
}
.fs-gamecard__qr-cap {
  margin-top: 4px;
  font-size: 10.5px;
  line-height: 1.3;
  color: var(--muted, #5b6880);
  white-space: nowrap;
}
html[data-theme="dark"] .fs-gamecard {
  background: #141b2a;
  border-color: #263147;
}
html[data-theme="dark"] .fs-gamecard:hover {
  border-color: #4f78d6;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
}
html[data-theme="dark"] .fs-gamecard__icon {
  border-color: #263147;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose a.fs-gamecard__title,
html[data-theme="dark"] .fs-gamecard__title {
  color: #8AB4FF;
  text-decoration-color: rgba(138, 180, 255, 0.45);
}
html[data-theme="dark"] .fs-gamecard__title--static {
  color: var(--ink, #F3F5F9);
}
html[data-theme="dark"] .fs-gamecard__qr-side {
  border-left-color: #263147;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose a.fs-gamecard__cta,
html[data-theme="dark"] .fs-gamecard__cta {
  background: #1b8a57;
}
html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose a.fs-gamecard__cta:hover,
html[data-theme="dark"] .fs-gamecard__cta:hover {
  background: #16794B;
}
/* 移动端：若已有可点击按钮，自动隐藏右侧扫码区只留紧凑按钮；无 url 时保留扫码区方便长按识别 */
@media (max-width: 640px) {
  .fs-gamecards,
  .fs-gamecards:has(> .fs-gamecard:only-child) { grid-template-columns: 1fr; }
  .fs-gamecard { padding: 12px 13px; gap: 10px; }
  .fs-gamecard__icon { width: 52px; height: 52px; border-radius: 12px; }
  .fs-gamecard__icon--fallback { font-size: 22px; }
  .fs-gamecard__qr-side { padding-left: 10px; }
  .fs-gamecard__qr-box { width: 68px; height: 68px; }
  .fs-gamecard:has(.fs-gamecard__cta) .fs-gamecard__qr-side { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .fs-gamecard,
  .fs-gamecard__qr-box { transition: none; }
  .fs-gamecard:hover,
  .fs-gamecard__qr-side:hover .fs-gamecard__qr-box { transform: none; }
}
`;
