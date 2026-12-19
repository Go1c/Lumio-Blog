/**
 * SSG-only entry point.
 * 不引入 preact / JSX,可在纯 Node 模板渲染场景安全使用。
 */

export {
  publicLayout,
  UMAMI_SCRIPT,
  escHtml,
  jsonLdScript,
  type PublicLayoutOpts,
  type ArticleMeta,
} from './layout/public-layout.js';

export { TOKENS_CSS, PRIMITIVES_CSS, ALL_CSS } from './tokens.css.js';
export { THEME_BOOT_SCRIPT, type ThemeMode } from './theme-boot.js';

export { translator, dictionaries, scriptValue, type MessageKey } from './i18n.js';
export { legacyGeoHeader } from './locales/legacy-geo-zh.js';
export { commentNames } from './locales/comment-names.js';
export { loadDictionaries } from './load-dictionaries.js';
