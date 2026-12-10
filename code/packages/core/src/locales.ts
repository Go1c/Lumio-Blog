import type { I18nConfig, LocaleConfig, NoteRow, SiteConfig } from './types.js';

export const VAULT_DEFAULT_LANG = 'zh-CN';
export const DEFAULT_DOCS_FOLDER = 'Doc';
export const GLOBAL_PLATFORM = 'https://lumio.games';
export const CN_PLATFORM = 'https://lumiogames.cn';
const knownFolders: Record<string, string> = { en: 'en', ja: 'ja', ko: 'ko', zh: 'zh', 'zh-CN': 'zh-CN' };

export function vaultPrefix(key: string, locale: LocaleConfig): string {
  return locale.vault_prefix ?? (locale.content_lang === VAULT_DEFAULT_LANG ? '' : key);
}

export function inferNoteLang(path: string, i18n?: I18nConfig): string {
  const source = path.replaceAll('\\', '/');
  const matches = Object.entries(i18n?.locales ?? {})
    .flatMap(([key, locale]) => [vaultPrefix(key, locale), locale.docs_folder ?? '']
      .map((prefix) => ({ prefix, lang: locale.content_lang })))
    .filter(({ prefix }) => prefix && source.startsWith(prefix + '/'))
    .sort((a, b) => b.prefix.length - a.prefix.length);
  const top = source.split('/')[0]!;
  return matches[0]?.lang ?? (Object.hasOwn(knownFolders, top) ? knownFolders[top]! : VAULT_DEFAULT_LANG);
}

type DocsConfig = Pick<SiteConfig, 'docs' | 'i18n' | 'activeLocale'>;

export function activeLocale(config?: DocsConfig): LocaleConfig | undefined {
  return config?.i18n?.locales[config.activeLocale ?? config.i18n.default_locale];
}

export function docsFolderOf(config?: DocsConfig): string {
  const folder = config?.docs?.folder?.trim().replace(/^\/+|\/+$/g, '') || DEFAULT_DOCS_FOLDER;
  const locale = activeLocale(config);
  if (!locale || !config?.i18n) return folder;
  return locale.docs_folder || [vaultPrefix(config.activeLocale ?? config.i18n.default_locale, locale), folder].filter(Boolean).join('/');
}

export function isDocSourcePath(path: string | null | undefined, folder = DEFAULT_DOCS_FOLDER): boolean {
  const source = (path ?? '').replaceAll('\\', '/').replace(/^\/+/, '');
  const docs = folder.trim().replace(/^\/+|\/+$/g, '') || DEFAULT_DOCS_FOLDER;
  const [top, ...rest] = source.split('/');
  return source.startsWith(docs + '/') || (Object.hasOwn(knownFolders, top!) && rest.join('/').startsWith(docs + '/'));
}

export function localeSourcePath(source: string, config?: SiteConfig): string {
  const locale = activeLocale(config);
  if (!locale || !config?.i18n) return source;
  const prefix = vaultPrefix(config.activeLocale ?? config.i18n.default_locale, locale);
  return prefix && source.startsWith(prefix + '/') ? source.slice(prefix.length + 1) : source;
}

export function localePath(config: DocsConfig | undefined, path: string): string {
  return (activeLocale(config)?.path_prefix ?? '') + path;
}

export function platformLinks(config?: SiteConfig) {
  const site = config?.site;
  const locale = activeLocale(config);
  const lang = locale?.html_lang ?? site?.language ?? VAULT_DEFAULT_LANG;
  const platform = (locale?.platform_url ?? site?.platform_url ?? (lang === VAULT_DEFAULT_LANG ? CN_PLATFORM : GLOBAL_PLATFORM)).replace(/\/+$/, '');
  return {
    platform,
    studio: locale?.studio_url ?? site?.studio_url ?? platform + '/studio/',
    community: locale?.community_url ?? site?.community_url,
  };
}

export function forLocale(config: SiteConfig, key: string): SiteConfig {
  const locale = config.i18n!.locales[key]!;
  const links = platformLinks({ ...config, activeLocale: key });
  return {
    ...config, activeLocale: key,
    site: { ...config.site, title: locale.site_title ?? config.site.title, language: locale.html_lang,
      platform_url: links.platform, studio_url: links.studio, ...(links.community && { community_url: links.community }),
      locale: locale.og_locale, ...(locale.site_description !== undefined && { description: locale.site_description }),
      ...(locale.default_og_image && { default_og_image: locale.default_og_image }) },
    author: { ...config.author, ...(locale.author_bio !== undefined && { bio: locale.author_bio, bio_md: locale.author_bio }) },
    docs: { ...config.docs, ...(locale.docs_title !== undefined && { title: locale.docs_title }),
      ...(locale.docs_site_title !== undefined && { site_title: locale.docs_site_title }),
      ...(locale.docs_description !== undefined && { description: locale.docs_description }),
      ...(locale.docs_promo_ad !== undefined && { promo_ad: locale.docs_promo_ad }) },
  };
}

export function publicSlug(note: Pick<NoteRow, 'slug' | 'url_slug'>): string {
  return note.url_slug ?? note.slug;
}

export function encodedSlug(note: Pick<NoteRow, 'slug' | 'url_slug'>): string {
  return encodeURIComponent(publicSlug(note));
}

/** Path relative to this locale, suitable on either deployment. */
export function notePath(note: Pick<NoteRow, 'slug' | 'url_slug' | 'source_path'>, config?: DocsConfig): string {
  const section = isDocSourcePath(note.source_path, docsFolderOf(config)) ? 'docs' : 'posts';
  return '/' + section + '/' + encodedSlug(note) + '.html';
}

/** Match URL segments, so /ja-news never matches /ja. */
export function localeForPath(config: SiteConfig, path: string): SiteConfig {
  if (!config.i18n) return config;
  const match = Object.entries(config.i18n.locales)
    .filter(([, cfg]) => !cfg.external_origin && (path === cfg.path_prefix || path.startsWith(cfg.path_prefix + '/')))
    .sort(([, a], [, b]) => b.path_prefix.length - a.path_prefix.length)[0];
  return forLocale(config, match?.[0] ?? config.i18n.default_locale);
}

/** API language is a published locale key. A content language can also be used
 * with its configured prefix, e.g. lang=zh-CN&prefix=/zh on the overseas site. */
export function queryLocale(config: SiteConfig | undefined, lang?: string, prefix?: string) {
  if (!config?.i18n) return { config, lang };
  const key = lang || config.i18n.default_locale;
  const local = Object.entries(config.i18n.locales).filter(([, cfg]) =>
    !cfg.external_origin && (prefix === undefined || prefix === cfg.path_prefix));
  const entry = local.find(([id]) => id === key) ?? local.find(([, cfg]) => cfg.content_lang === key || cfg.html_lang === key);
  if (!entry) return null;
  return { config: forLocale(config, entry[0]), lang: entry[1].content_lang };
}
