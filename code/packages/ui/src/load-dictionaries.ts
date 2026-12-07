import { readFile } from 'node:fs/promises';
import { dictionaries, type MessageKey } from './i18n.js';
import { commentNames } from './locales/comment-names.js';

const builtins = new Set(Object.keys(dictionaries));

/** Optional data-only dictionaries live in packages/ui/locales/<BCP-47>.json.
 * Both src/ and dist/ resolve to that directory. The browser receives just its controls. */
export async function loadDictionaries(tags: string[], directory = new URL('../locales/', import.meta.url)): Promise<void> {
  const candidates = new Set(tags.flatMap((tag) => [tag.split('-')[0]!, tag]));
  for (const tag of candidates) {
    if (builtins.has(tag)) continue;
    let canonical: string;
    try { canonical = Intl.getCanonicalLocales(tag)[0]!; } catch { continue; }
    const file = new URL(canonical + '.json', directory);
    let data: string;
    try { data = await readFile(file, 'utf8'); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      delete dictionaries[tag];
      delete commentNames[tag.toLowerCase()];
      continue;
    }
    const { messages, comment_names: names } = JSON.parse(data);
    if (!messages || typeof messages !== 'object' || Array.isArray(messages)) throw new Error('Invalid dictionary: ' + file.pathname);
    const base = tag.split('-')[0]!;
    const fallback = (base !== tag ? dictionaries[base] : undefined) ?? dictionaries.en!;
    const catalog = { ...fallback };
    for (const [key, value] of Object.entries(messages)) {
      if (!Object.hasOwn(catalog, key) || typeof value !== 'string') throw new Error('Invalid message ' + key + ' in ' + file.pathname);
      catalog[key as MessageKey] = value;
    }
    dictionaries[tag] = catalog;
    if (Array.isArray(names) && names.length && names.every((name) => typeof name === 'string')) {
      commentNames[tag.toLowerCase()] = names;
    } else delete commentNames[tag.toLowerCase()];
  }
}
