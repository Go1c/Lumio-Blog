import { AsyncLocalStorage } from 'node:async_hooks';
import { wikiOrigin } from './docs-settings.js';
import { activeLocale, forLocale, isDocSourcePath, docsFolderOf, localeSourcePath, notePath, publicSlug, type NoteRow, type PromoGame, type SiteConfig } from '@opennote/core';
import { scriptValue, translator, type MessageKey } from '@opennote/ui/ssg';

interface RenderContext {
  config: SiteConfig;
  games: PromoGame[];
  alternates(path: string): Record<string, string>;
}
const context = new AsyncLocalStorage<RenderContext>();
export const renderContext = () => context.getStore();
export function withLocale<T>(value: RenderContext, render: () => T): T {
  return context.run(value, render);
}
export function msg(key: MessageKey, ...args: (string | number)[]): string {
  return translator(context.getStore()?.config.site.language)(key, ...args);
}
export function jsMessage(key: MessageKey): string {
  return scriptValue(msg(key));
}
export function prefix(): string {
  return activeLocale(context.getStore()?.config)?.path_prefix ?? '';
}

/** Only published page routes inherit a language prefix. Attachments and other
 * shared assets can appear in Markdown and HTML and always keep their URLs. */
function localizedDestination(url: string, base: string): string {
  return base && /^\/(?:$|[#?]|(?:posts|docs|articles|columns|tags|folders|about|home|search|newsletter|graph|feed|rss|llms|cli)(?=[./?#]|$))/.test(url)
    ? base + url : url;
}

export function contentLinks(html: string): string {
  const base = prefix();
  if (!base) return html;
  return html.replace(/(<a\b[^>]*?\bhref\s*=\s*)(["'])([^"']*)\2/gi,
    (_, attr: string, quote: string, url: string) => attr + quote + localizedDestination(url, base) + quote);
}

export function markdownLinks(markdown: string, base: string, resolve?: (url: string) => string): string {
  if (!base && !resolve) return markdown;
  // Preserve code examples byte-for-byte, including examples of Markdown links.
  const tokens = /^( {0,3})(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*(?=\n|$)|(`+)[^\n]*?\3|(\]\(\s*<?|^ {0,3}\[[^\]\n]+\]:\s*<?)([^\s)>]+)/gm;
  return markdown.replace(tokens, (text, _indent, _fence, _inline, lead?: string, url?: string) =>
    lead !== undefined && url !== undefined ? lead + localizedDestination(resolve ? resolve(url) : url, base) : text);
}

const sharedPages = ['/', '/articles/index.html', '/docs/index.html', '/columns/index.html',
  '/tags/index.html', '/folders/index.html', '/about.html', '/search/index.html', '/feed/index.html', '/cli/index.html'];

/** Index actual paths once per build. A translation can have a different slug or
 * switch between posts and docs on its peer. Ambiguous translation keys are omitted. */
export function alternateCatalog(config: SiteConfig, notes: NoteRow[], tags: {slug: string; tag: string}[]) {
  const byLocale = new Map<string, Map<string, string>>();
  const pathIds = new Map<string, Map<string, string>>();
  for (const [key, locale] of Object.entries(config.i18n?.locales ?? {})) {
    const local = forLocale(config, key);
    const paths = new Map<string, string>();
    const urls = new Map<string, string>();
    const add = (path: string, id = path) => {
      if (paths.has(path)) return;
      const docOrigin = path.startsWith('/docs/')
        ? (locale.external_origin ? locale.external_docs_origin : wikiOrigin(local))
        : undefined;
      const origin = (docOrigin ?? locale.external_origin ?? config.site.url).replace(/\/+$/, '') + locale.path_prefix;
      paths.set(path, id);
      urls.set(id, urls.has(id) ? '' : origin + path);
    };
    for (const path of sharedPages) add(path);
    if (!locale.external_origin) {
      if (config.features?.graph !== false) add('/graph/index.html');
      if (config.features?.newsletter !== false) add('/newsletter/index.html');
    }
    const publicKeys = new Set<string>();
    for (const note of notes) {
      if (note.visibility !== 'public' || note.lang !== locale.content_lang) continue;
      publicKeys.add(note.slug);
      add(notePath(note, local), 'note:' + (note.translation_key ?? publicSlug(note)));
      const source = localeSourcePath(note.source_path, local);
      if (!isDocSourcePath(note.source_path, docsFolderOf(local)) && source.includes('/')) {
        add('/folders/' + encodeURIComponent(source.split('/')[0]!) + '.html');
      }
    }
    for (const tag of tags) {
      if (publicKeys.has(tag.slug)) add('/tags/' + encodeURIComponent(tag.tag) + '.html');
    }
    byLocale.set(key, urls);
    pathIds.set(key, paths);
  }
  return (key: string, path: string): Record<string, string> => {
    const id = pathIds.get(key)?.get(path);
    if (!id) return {};
    const urls: Record<string, string> = {};
    for (const [locale, entries] of byLocale) {
      const url = entries.get(id);
      if (url) urls[locale] = url;
    }
    return urls;
  };
}
