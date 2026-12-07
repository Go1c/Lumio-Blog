import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, it } from 'vitest';
import { dictionaries, translator } from './i18n.js';
import { commentNames } from './locales/comment-names.js';
import { loadDictionaries } from './load-dictionaries.js';

it('loads regional and base dictionaries from data, with English fallback and localized commenter names', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'lumio-dictionary-'));
  try {
    await writeFile(join(dir, 'de.json'), JSON.stringify({ messages: { home: 'Startseite', searchHint: 'Artikel suchen' } }));
    await writeFile(join(dir, 'de-AT.json'), JSON.stringify({ messages: { about: 'Über uns' }, comment_names: ['Nachteule'] }));
    await loadDictionaries(['de-AT', 'fr'], pathToFileURL(dir + sep));
    expect(translator('de-AT')('about')).toBe('Über uns');
    expect(translator('de-AT')('home')).toBe('Startseite');
    expect(translator('de')('searchHint')).toBe('Artikel suchen');
    expect(translator('de-AT')('emptyGraph')).toBe(translator('en')('emptyGraph'));
    expect(translator('fr')('searchHint')).toBe(translator('en')('searchHint'));
    expect(commentNames['de-at']).toEqual(['Nachteule']);
    await writeFile(join(dir, 'de.json'), JSON.stringify({ messages: { home: 'Start' } }));
    await rm(join(dir, 'de-AT.json'));
    await loadDictionaries(['de-AT'], pathToFileURL(dir + sep));
    expect(translator('de-AT')('home')).toBe('Start');
    expect(translator('de')('searchHint')).toBe(translator('en')('searchHint'));
    expect(commentNames['de-at']).toBeUndefined();
  } finally {
    delete dictionaries.de;
    delete dictionaries['de-AT'];
    delete commentNames['de-at'];
    await rm(dir, { recursive: true, force: true });
  }
});
