import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext, Script } from 'node:vm';
import { Hono } from 'hono';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { type SiteConfig, type GraphData, type SearchResponse } from '@opennote/core';
import { openDb, NoteRepo, type DbHandle } from '@opennote/db';
import { syncAll } from '@opennote/sync';
import { renderSite } from '@opennote/web-public';
import { loadConfig } from '../src/config.js';
import { registerPublicRedirects } from '../src/public-redirects.js';
import { registerPublicStatic } from '../src/public-static.js';
import { register as registerSearch } from '../src/routes/search.js';
import { register as registerGraph } from '../src/routes/graph.js';

const locales = [
  { key: 'en', lang: 'en', prefix: '', folder: 'en/', search: 'Search', font: '', tag: 'english' },
  { key: 'ja', lang: 'ja', prefix: '/ja', folder: 'ja/', search: '検索', font: 'JP', tag: 'japanese' },
  { key: 'ko', lang: 'ko', prefix: '/ko', folder: 'ko/', search: '검색', font: 'KR', tag: 'korean' },
  { key: 'zh', lang: 'zh-CN', prefix: '/zh', folder: '', search: '搜索', font: 'SC', tag: 'chinese' },
];
const overseas = 'https://blog.lumio.games';
const overseasWiki = 'https://wiki.lumio.games';
const mainland = 'https://blog.lumiogames.cn';
const mainlandWiki = 'https://wiki.lumiogames.cn';

function alternates(html: string): Record<string, string> {
  return Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
    .map((match) => [match[1], match[2]]));
}

function schema(html: string) {
  return [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
    .map((match) => JSON.parse(match[1]!));
}

function visibleText(html: string) {
  return html.replace(/<details class="language-menu">[\s\S]*?<\/details>/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
}

function scriptFor(html: string, marker: string): string | undefined {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!).find((s) => s.includes(marker));
}

function simulateBrowser(html: string, href: string, preferences: string[], userAgent = 'Mozilla/5.0', stored?: string) {
  const route = scriptFor(html, 'navigator.userAgent');
  const location = new URL(href);
  const replacements: string[] = [];
  const storage = new Map<string, string>(stored ? [['lumio_blog_lang', stored]] : []);
  const anchor = { href: '', dataset: {} as Record<string, string>, textContent: '' };
  const button = { onclick: undefined as (() => void) | undefined };
  const bar = { hidden: true, querySelector: (sel: string) => sel === 'a' ? anchor : button };
  if (route) runInNewContext(route, {
    URL, navigator: { userAgent, languages: preferences },
    location: { href, origin: location.origin, pathname: location.pathname, search: location.search, hash: location.hash,
      replace: (target: string) => replacements.push(target) },
    localStorage: { getItem: (k: string) => storage.get(k), setItem: (k: string, v: string) => storage.set(k, v) },
    document: { addEventListener: (_: string, fn: () => void) => fn(), querySelector: () => bar },
  });
  return { replacements, bar, button, anchor, storage };
}

describe('two deployments of one multilingual vault', { timeout: 30_000 }, () => {
  let work: string, vault: string;
  let us: SiteConfig, cn: SiteConfig;
  let db: DbHandle, peer: DbHandle;
  const apps = new Map<string, Hono>();
  const page = (config: SiteConfig, path: string) => readFile(join(config.paths.out, path), 'utf8');
  async function note(path: string, fields: Record<string, unknown>, body: string) {
    await mkdir(dirname(join(vault, path)), { recursive: true });
    await writeFile(join(vault, path), ['---', ...Object.entries({visibility: 'public', ...fields})
      .map(([k, v]) => k + ': ' + JSON.stringify(v)), '---', '', body].join('\n'));
  }

  beforeAll(async () => {
    work = await mkdtemp(join(tmpdir(), 'lumio-locales-'));
    vault = join(work, 'vault');
    const config = async (region: string) => {
      const c = await loadConfig(fileURLToPath(new URL('../../../config.' + region + '.yaml', import.meta.url)));
      return { ...c, paths: { vault, out: join(work, region), db: ':memory:' } };
    };
    us = await config('us');
    cn = await config('cn');
    for (const { key, folder, tag } of locales) {
      await note(folder + 'Posts/Shared.md', { title: 'Release ' + tag, slug: 'shared', tags: [tag] },
        'Nebulasearch ' + tag + '. [[Guide]], [reference](../Doc/Guide.md#details) and [archive](/articles/index.html).');
      await note(folder + 'Doc/Guide.md', { title: 'Guide ' + tag, url_slug: 'faq', tags: [tag] },
        '### How does it work?\n\nNebulasearch reference for ' + key + '.');
    }
    await note('en/Posts/Only.md', { title: 'English exclusive', slug: 'exclusive' }, 'Only in English.');
    await note('ja/Posts/Draft.md', { title: 'Hidden draft', slug: 'private-version', translation_key: 'exclusive', visibility: 'private' }, 'Never advertised.');
    await note('ko/Posts/Secret.md', { title: 'Unlisted preview', slug: 'preview', translation_key: 'exclusive', visibility: 'unlisted' }, 'Direct links only.');
    await note('en/Posts/Special.md', { title: 'English tutorial', slug: 'walkthrough', translation_key: 'tutorial-group' }, 'English tutorial.');
    await note('ja/Doc/Special.md', { title: 'Japanese manual', url_slug: '手引き', translation_key: 'tutorial-group' }, 'Japanese manual.');
    await note('Posts/lgui-launch.md', { title: 'LGUI 发布', slug: 'lgui-launch' }, 'LGUI 中文首发文章。');
    await note('Doc/cn-only-guide.md', { title: '仅中文知识库', slug: 'cn-only-guide' }, '仅中文知识库正文。');
    await note('Posts/bilingual-zh.md', { title: '双语异名文章', slug: 'bilingual-zh', translation_key: 'bilingual-diff' }, '双语异名中文版。');
    await note('en/Posts/bilingual-en.md', { title: 'Bilingual Different Slug', slug: 'bilingual-en', translation_key: 'bilingual-diff' }, 'English counterpart with a distinct slug.');
    db = openDb(':memory:');
    peer = openDb(':memory:');
    for (const [cfg, handle] of [[us, db], [cn, peer]] as const) {
      const stats = await syncAll({ vault, db: handle, out: cfg.paths.out, config: cfg });
      expect(stats.failed).toBe(0);
      expect(stats.added).toBe(17);
      await renderSite({ db: handle, out: cfg.paths.out, config: cfg });
      const app = new Hono();
      registerSearch(app, { db: handle, config: cfg });
      registerGraph(app, { db: handle, config: cfg });
      registerPublicRedirects(app, { db: handle, config: cfg });
      registerPublicStatic(app, cfg.paths.out, cfg);
      apps.set(cfg.site.url, app);
      if (cfg.docs?.url) apps.set(new URL(cfg.docs.url).origin, app);
    }
  }, 60_000);
  afterAll(async () => { db?.close(); peer?.close(); if (work) await rm(work, { recursive: true, force: true }); });

  it('serves guarded Lighting pages in all four paths on each deployment', async () => {
    for (const origin of [mainland, overseas]) {
      for (const { prefix, key } of locales) {
        const path = prefix + '/lighting/';
        const response = await apps.get(origin)!.request(origin + path);
        expect(response.status, origin + path).toBe(200);
        const html = await response.text();
        const canonical = prefix ? overseas + path : origin + path;
        expect(html).toContain(`<link rel="canonical" href="${canonical}">`);
        expect(html).toContain(`<html lang="${origin === mainland && !prefix ? 'zh-CN' : key}">`);
        expect(html.match(/data-website-id=/g)).toHaveLength(1);
        expect(html.split('</head>')[0]).toContain('src="https://data.lumio.games/script.js" data-website-id="2643aa10-6823-4702-8c18-26c3b4a8b4d3" data-domains="blog.lumiogames.cn,blog.lumio.games,wiki.lumiogames.cn,wiki.lumio.games"');
        expect(html).not.toContain('/engagement.js');
      }
    }
  });

  it('loads the versioned engagement script only on public articles and documents, with their public slugs', async () => {
    for (const cfg of [us, cn]) {
      const prefixes = cfg === us ? ['', '/zh', '/ja', '/ko'] : [''];
      for (const prefix of prefixes) {
        for (const [path, section, slug] of [['/posts/shared.html', 'blog', 'shared'], ['/docs/faq.html', 'wiki', 'faq']]) {
          const html = await page(cfg, prefix + path);
          expect(html).toContain('data-domains="blog.lumiogames.cn,blog.lumio.games,wiki.lumiogames.cn,wiki.lumio.games"');
          expect(html).toMatch(/<script defer src="\/engagement\.js\?v=[a-f0-9]{12}"/);
          expect(html).toContain(`data-section="${section}" data-slug="${slug}"`);
        }
      }
      expect(await page(cfg, 'index.html')).not.toContain('/engagement.js');
      expect(await page(cfg, 'docs/index.html')).not.toContain('/engagement.js');
      expect(Buffer.byteLength(await page(cfg, 'engagement.js'))).toBeLessThan(2000);
    }
    expect(await page(us, 'ko/posts/preview.html')).not.toContain('/engagement.js');
  });

  it.each(locales)('stores $lang identity and resolves ambiguous wikilinks within that language', async ({ lang, folder, prefix, tag }) => {
    const key = lang === 'zh-CN' ? '' : lang + '--';
    for (const handle of [db, peer]) {
      const repo = new NoteRepo(handle);
      expect(repo.getBySourcePath(folder + 'Posts/Shared.md')).toMatchObject({
        slug: key + 'shared', url_slug: 'shared', translation_key: 'shared', lang,
      });
      expect(repo.outlinks(key + 'shared')).toContainEqual({ dst_slug: key + 'faq', title: 'Guide ' + tag });
    }
    const post = await page(us, prefix + '/posts/shared.html');
    expect(post).toContain('href="' + prefix + '/docs/faq.html"');
    expect(post).toContain('href="' + prefix + '/docs/faq.html#details"');
    expect(post).toContain('href="' + prefix + '/articles/index.html"');
    expect(post).toContain('data-slug="' + key + 'shared"');
  });

  it.each(locales)('isolates indexes, feeds, GEO, metadata and game-platform links for $key', async (loc) => {
    const {key, prefix, tag, search, font} = loc;
    const base = overseas + prefix;
    const home = await page(us, prefix + '/index.html');
    for (const path of ['/index.html', '/articles/index.html', '/tags/index.html', '/folders/Posts.html',
      '/docs/index.html', '/about.html', '/search/index.html', '/graph/index.html', '/newsletter/index.html',
      '/columns/index.html', '/cli/index.html', '/feed/index.html', '/posts/shared.html', '/docs/faq.html', '/404.html']) {
      const html = await page(us, prefix + path);
      expect(html, path).toContain('<html lang="' + key + '"');
      const searchForm = html.match(/<form\b[^>]*role="search"[^>]*>[\s\S]*?<\/form>/)?.[0];
      expect(searchForm, path).toContain(search);
      expect(html, path).toContain('href="https://lumio.games/discord"');
      expect(html, path).not.toContain('https://lumiogames.cn');
      expect(html, path).toContain('property="og:image" content="' + overseas + '/og-default.png"');
      expect(html, path).toContain('name="twitter:image" content="' + overseas + '/og-default.png"');
      for (const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) expect(() => new Script(script[1]!), path).not.toThrow();
      const text = visibleText(html);
      if (key === 'en') expect(text, path).not.toMatch(/[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u);
      if (key === 'ja' || key === 'ko') expect(text, path).not.toMatch(/开发者文档|加载中|返回首页|搜索文章|暂无文章|创作中心/);
      for (const other of locales.filter((other) => other !== loc)) {
        expect(html, path).not.toContain('Release ' + other.tag);
        expect(html, path).not.toContain('Guide ' + other.tag);
      }
    }
    expect(home).toContain('Release ' + tag);
    expect(home).not.toContain('Guide ' + tag);
    const fonts = home.match(/https:\/\/fonts.googleapis.com\/css2[^"]+/)![0];
    expect(fonts.match(/Noto\+Sans\+\w+/g) ?? []).toEqual(font ? ['Noto+Sans+' + font] : []);
    const links = alternates(home);
    expect(links).toEqual({ en: overseas + '/', ja: overseas + '/ja/', ko: overseas + '/ko/', zh: overseas + '/zh/', 'zh-CN': mainland + '/', 'x-default': overseas + '/' });
    const switcherMatch = home.match(/<details class="language-menu">[\s\S]*?<\/details>/)?.[0] ?? '';
    expect(switcherMatch).toContain('data-language="en"');
    expect(switcherMatch).toContain('data-language="ja"');
    expect(switcherMatch).toContain('data-language="ko"');
    expect(switcherMatch).toContain('data-language="zh"');
    expect(switcherMatch).not.toContain('data-language="zh-CN"');
    expect(home).toContain('theme-icon--moon');
    expect(home).toContain('theme-icon--sun');
    for (const file of ['llms.txt', 'llms-full.txt', 'feed.xml']) {
      const output = await page(us, prefix + '/' + file);
      expect(output).toContain('Release ' + tag);
      expect(output).toContain(base + '/posts/shared.html');
      for (const other of locales.filter((other) => other !== loc)) expect(output).not.toContain('Release ' + other.tag);
      if (file !== 'feed.xml') {
        expect(output).toContain('Guide ' + tag);
        expect(output).toContain('https://lumio.games/studio/');
        expect(output).toContain('https://lumio.games/discord');
        expect(output).toContain('LumioAgentSpec');
      } else {
        expect(output).toContain('<language>' + key + '</language>');
        expect(output).toContain('href="/feed.xsl"');
        expect(output).not.toContain('Guide ' + tag);
      }
    }
    const doc = await page(us, prefix + '/docs/faq.html');
    const entities = [...schema(home), ...schema(doc), ...schema(await page(us, prefix + '/posts/shared.html'))];
    for (const type of ['Organization', 'WebSite', 'TechArticle', 'FAQPage', 'BreadcrumbList', 'BlogPosting']) {
      expect(entities.find((e) => e['@type'] === type), type).toMatchObject({ inLanguage: key });
    }
    expect(await page(us, prefix + '/docs/faq.md')).toContain(overseasWiki + prefix + '/docs/faq.html');
    const raw = await page(us, prefix + '/posts/shared.md');
    expect(raw).toContain('[archive](' + prefix + '/articles/index.html)');
    expect(raw).toContain('[reference](' + prefix + '/docs/faq.md#details)');
  });

  it('follows every alternate on both deployments and verifies reciprocity, including different slugs and sections', async () => {
    for (const cfg of [us, cn]) {
      const entries = await readdir(cfg.paths.out, { recursive: true });
      for (const file of entries.filter((f) => f.endsWith('.html'))) {
        const html = await page(cfg, file);
        const source = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
        const lang = html.match(/<html lang="([^"]+)"/)![1]!;
        const sourceAlts = alternates(html);
        for (const [targetLang, url] of Object.entries(sourceAlts)) {
          const target = await apps.get(new URL(url).origin)!.request(url);
          expect(target.status, file + ' -> ' + url).toBe(200);
          const targetAlts = alternates(await target.text());
          expect(targetAlts['x-default'], file + ' -> ' + url + ' (x-default)').toBe(sourceAlts['x-default']);
          if (targetLang !== 'x-default') expect(targetAlts[lang], file + ' -> ' + url).toBe(source);
        }
      }
    }
    const en = await page(us, 'posts/walkthrough.html');
    const jaUrl = overseasWiki + '/ja/docs/' + encodeURIComponent('手引き') + '.html';
    expect(alternates(en)).toEqual({ en: overseas + '/posts/walkthrough.html', ja: jaUrl, 'x-default': overseas + '/posts/walkthrough.html' });
    const solo = await page(us, 'posts/exclusive.html');
    expect(alternates(solo)).toEqual({ en: overseas + '/posts/exclusive.html', 'x-default': overseas + '/posts/exclusive.html' });
    expect(solo).toContain('data-language="ja" lang="ja" href="' + overseas + '/ja/"');
    expect(en).toContain('data-language="ja" lang="ja" href="' + jaUrl + '"');
    expect(alternates(await page(us, 'ko/posts/preview.html'))).toEqual({});

    // Chinese-only post across dual domains: both variants point x-default to blog.lumiogames.cn
    const expectedCnOnlyPost = {
      zh: overseas + '/zh/posts/lgui-launch.html',
      'zh-CN': mainland + '/posts/lgui-launch.html',
      'x-default': mainland + '/posts/lgui-launch.html',
    };
    expect(alternates(await page(us, 'zh/posts/lgui-launch.html'))).toEqual(expectedCnOnlyPost);
    expect(alternates(await page(cn, 'posts/lgui-launch.html'))).toEqual(expectedCnOnlyPost);

    // Chinese-only wiki doc across dual domains: both variants point x-default to wiki.lumiogames.cn
    const expectedCnOnlyDoc = {
      zh: overseasWiki + '/zh/docs/cn-only-guide.html',
      'zh-CN': mainlandWiki + '/docs/cn-only-guide.html',
      'x-default': mainlandWiki + '/docs/cn-only-guide.html',
    };
    expect(alternates(await page(us, 'zh/docs/cn-only-guide.html'))).toEqual(expectedCnOnlyDoc);
    expect(alternates(await page(cn, 'docs/cn-only-guide.html'))).toEqual(expectedCnOnlyDoc);

    // Bilingual EN + ZH with distinct slugs across dual domains: every variant points x-default to blog.lumio.games English slug
    const expectedBilingualDiff = {
      en: overseas + '/posts/bilingual-en.html',
      zh: overseas + '/zh/posts/bilingual-zh.html',
      'zh-CN': mainland + '/posts/bilingual-zh.html',
      'x-default': overseas + '/posts/bilingual-en.html',
    };
    expect(alternates(await page(us, 'posts/bilingual-en.html'))).toEqual(expectedBilingualDiff);
    expect(alternates(await page(us, 'zh/posts/bilingual-zh.html'))).toEqual(expectedBilingualDiff);
    expect(alternates(await page(cn, 'posts/bilingual-zh.html'))).toEqual(expectedBilingualDiff);
  });

  it('keeps navigation in the current locale and serves every linked internal page', async () => {
    for (const {prefix} of locales) {
      const paths = ['/index.html', '/posts/shared.html', '/docs/faq.html', '/columns/index.html',
        '/articles/index.html', '/tags/index.html', '/folders/Posts.html', '/search/index.html',
        '/about.html', '/feed/index.html', '/graph/index.html', '/newsletter/index.html', '/404.html'];
      const checked = new Set<string>();
      for (const path of paths) {
        const html = (await page(us, prefix + path)).replace(/<details class="language-menu">[\s\S]*?<\/details>/g, '')
          .replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');
        for (const [, raw] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
          const url = new URL(raw!, overseas + prefix + path);
          if (![overseas, overseasWiki].includes(url.origin) || checked.has(url.origin + url.pathname)) continue;
          checked.add(url.origin + url.pathname);
          expect(url.pathname.startsWith(prefix + '/'), path + ' -> ' + url).toBe(true);
          expect((await apps.get(url.origin)!.request(url.href)).status, path + ' -> ' + url).toBeLessThan(400);
        }
      }
    }
  });

  it('loads localized browser controls, names and validated language query parameters', async () => {
    const js = await page(us, '/i18n.js');
    for (const loc of [...locales, { key: 'fr', prefix: '/fr', lang: 'fr' }]) {
      const window: Record<string, any> = {};
      runInNewContext(js, { window, URLSearchParams, document: { documentElement: {
        lang: loc.key, dataset: { locale: loc.key, prefix: loc.prefix },
      } } });
      const i18n = window.lumioI18n;
      expect(Object.fromEntries(i18n.params())).toEqual({ lang: loc.key, prefix: loc.prefix });
      expect(i18n.names.length).toBeGreaterThan(2);
      for (const message of ['clear', 'searching', 'emptyGraph', 'pending', 'writeFirst']) {
        expect(i18n.t(message)).toBeTruthy();
        if (loc.key === 'en' || loc.key === 'fr') expect(i18n.t(message)).not.toMatch(/\p{Script=Han}/u);
      }
    }
    const res = await apps.get(overseas)!.request('/api/search?q=Nebulasearch&lang=en&prefix=/ja');
    expect(res.status).toBe(400);
  });

  it('supports a future locale with custom folders, localized configuration and the English dictionary fallback', async () => {
    const config: SiteConfig = { ...us, i18n: { ...us.i18n!, locales: { ...us.i18n!.locales,
      fr: { label: 'Français', html_lang: 'fr', og_locale: 'fr_FR', path_prefix: '/fr', content_lang: 'fr',
        vault_prefix: 'Translations/French', docs_folder: 'Translations/French/Manuel',
        site_title: 'Journal', docs_title: 'Manuel', author_bio: 'Équipe Lumio', default_og_image: '/fr-card.png',
        platform_url: 'https://games.example', studio_url: 'https://studio.example/', community_url: 'https://chat.example/' },
    } } };
    const customVault = join(work, 'future-vault');
    const folder = join(customVault, 'Translations/French/Manuel');
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, 'Guide.md'), '---\ntitle: Guide pratique\nslug: manuel\nvisibility: public\n---\nBonjour.');
    const handle = openDb(':memory:');
    try {
      const out = join(work, 'future');
      config.paths = { ...config.paths, vault: customVault };
      expect((await syncAll({ db: handle, config, vault: customVault, out })).failed).toBe(0);
      await renderSite({ db: handle, config, out });
      expect(new NoteRepo(handle).getBySlug('fr--manuel')).toMatchObject({ lang: 'fr', url_slug: 'manuel' });
      const html = await readFile(join(out, 'fr/docs/manuel.html'), 'utf8');
      for (const text of ['Guide pratique', 'Search', 'Manuel', 'Journal',
        overseas + '/fr-card.png', 'https://games.example/', 'https://studio.example/', 'https://chat.example/']) expect(html).toContain(text);
      expect(alternates(html)).toEqual({ fr: overseasWiki + '/fr/docs/manuel.html', 'x-default': overseasWiki + '/fr/docs/manuel.html' });
    } finally { handle.close(); }
  });

  it('renders an existing config without i18n with its original root routes, legacy hreflang and Chinese UI', async () => {
    const config = await loadConfig(fileURLToPath(new URL('../../../config.yaml', import.meta.url)));
    expect(config.i18n).toBeUndefined();
    const handle = openDb(':memory:');
    const legacyVault = join(work, 'legacy-vault');
    await mkdir(join(legacyVault, 'Posts'), { recursive: true });
    await writeFile(join(legacyVault, 'Posts/entry.md'), '---\ntitle: Older post\nslug: old-path\nvisibility: public\n---\nOriginal vault.');
    const out = join(work, 'legacy');
    try {
      config.paths = { ...config.paths, vault: legacyVault };
      expect((await syncAll({ db: handle, config, vault: legacyVault, out })).added).toBe(1);
      await renderSite({ db: handle, config, out });
      const post = await readFile(join(out, 'posts/old-path.html'), 'utf8');
      expect(post).toContain('data-slug="old-path"');
      expect(post).toContain('href="/articles/index.html"');
      expect(post).toContain('href="https://lumiogames.cn/"');
      expect(post).not.toContain('<details class="language-menu">');
      expect(scriptFor(post, 'navigator.userAgent')).toBeUndefined();
      expect(await readFile(join(out, 'feed.xml'), 'utf8')).toContain('/posts/old-path.html');
    } finally { handle.close(); }
  });

  it('runs smart routing only for verified same-origin destinations and respects manual choice and crawlers', async () => {
    const home = await page(us, 'index.html');
    expect(simulateBrowser(home, overseas + '/?ref=x#top', ['fr', 'ja-JP', 'ko']).replacements).toEqual([overseas + '/ja/?ref=x#top']);
    expect(simulateBrowser(home, overseas + '/', ['zh-Hant']).replacements).toEqual([overseas + '/zh/']);
    expect(simulateBrowser(home, overseas + '/', ['ko'], 'Discordbot').replacements).toEqual([]);
    expect(simulateBrowser(home, overseas + '/', ['ko'], 'Mozilla/5.0 (compatible; Yeti/1.1; +http://naver.me/spd)').replacements).toEqual([]);
    expect(simulateBrowser(home, overseas + '/', ['ja'], 'Google-InspectionTool').replacements).toEqual([]);
    expect(simulateBrowser(home, overseas + '/', ['ja'], 'Mozilla', 'en').replacements).toEqual([]);
    expect(simulateBrowser(home, overseas + '/', ['en-GB']).replacements).toEqual([]);
    expect(simulateBrowser(await page(us, 'posts/exclusive.html'), overseas + '/posts/exclusive.html', ['ja']).replacements).toEqual([]);
    expect(scriptFor(await page(cn, 'index.html'), 'navigator.userAgent')).toBeUndefined();
    const switchScript = scriptFor(home, "closest('a[data-language]')")!;
    const values = new Map<string, string>();
    let click: (event: unknown) => void = () => {};
    runInNewContext(switchScript, {
      URL, location: { origin: overseas }, localStorage: { setItem: (k: string, v: string) => values.set(k, v) },
      document: { addEventListener: (event: string, handler: typeof click) => { if (event === 'click' && !values.has('registered')) { click = handler; values.set('registered', '1'); } }, getElementById: () => null },
    });
    const anchor = { href: mainland + '/', origin: mainland, dataset: { language: 'zh-CN' } };
    click({ target: { closest: () => anchor } });
    expect(values.get('lumio_blog_lang')).toBe('zh-CN');
    expect(new URL(anchor.href).searchParams.get('lumio_blog_lang')).toBe('zh-CN');
  });

  it('offers a dismissible suggestion in banner mode and omits routing in off mode', async () => {
    for (const mode of ['banner', 'off'] as const) {
      const config = { ...us, i18n: { ...us.i18n!, browser_redirect: mode } };
      const out = join(work, mode);
      await renderSite({ db, config, out });
      const html = await readFile(join(out, 'index.html'), 'utf8');
      if (mode === 'banner') {
        const { bar, anchor, button, storage, replacements } = simulateBrowser(html, overseas + '/', ['ko-KR']);
        expect(bar.hidden).toBe(false);
        expect(anchor.href).toBe(overseas + '/ko/');
        expect(anchor.textContent).toContain('한국어');
        expect(replacements).toEqual([]);
        button.onclick!();
        expect(bar.hidden).toBe(true);
        expect(storage.get('lumio_blog_lang')).toBe('en');
      } else expect(scriptFor(html, 'navigator.userAgent')).toBeUndefined();
    }
  });

  it.each(locales)('serves language-scoped search, suggestions, graph, redirects and static 404s for $key', async ({key, prefix, tag}) => {
    const app = apps.get(overseas)!;
    const params = new URLSearchParams({lang: key, prefix});
    const found: SearchResponse = await (await app.request('/api/search?q=Nebulasearch&' + params)).json();
    expect(found.hits.map((h) => h.url).sort()).toEqual([prefix + '/docs/faq.html', prefix + '/posts/shared.html']);
    expect(Object.keys(found.facets.tags)).toEqual([tag]);
    expect(await (await app.request('/api/search/suggest?q=Release&' + params)).json()).toEqual(['Release ' + tag]);
    const graph: GraphData = await (await app.request('/api/graph?' + params)).json();
    expect(graph.nodes.every((node) => node.url?.startsWith(prefix + '/'))).toBe(true);
    expect(graph.nodes.map((node) => node.title)).toContain('Guide ' + tag);
    for (const path of new Set([prefix || '/', prefix + '/'])) {
      const response = await app.request(path);
      expect(response.status).toBe(200);
      expect(await response.text()).toContain('<html lang="' + key + '"');
    }
    for (const ext of ['html', 'md']) {
      const redirect = await app.request(prefix + '/posts/faq.' + ext);
      expect(redirect.status).toBe(301);
      expect(redirect.headers.get('location')).toBe(prefix + '/docs/faq.' + ext);
    }
    const missing = await app.request(prefix + '/missing.html');
    expect(missing.status).toBe(404);
    expect(await missing.text()).toContain('<html lang="' + key + '"');
  });

  it('removes generated pages for retired locales and disabled features on a rebuild', async () => {
    const out = join(work, 'retired');
    await renderSite({ db, config: us, out });
    const config = structuredClone(us);
    delete config.i18n!.locales.ja;
    config.features = { graph: false, newsletter: false };
    await renderSite({ db, config, out });
    expect(await readdir(join(out, 'ja/posts'))).not.toContain('shared.html');
    for (const path of ['ja/index.html', 'ja/docs/faq.md', 'ja/feed.xml', 'ja/llms.txt', 'ko/graph/index.html', 'ko/newsletter/index.html']) {
      await expect(readFile(join(out, path))).rejects.toMatchObject({ code: 'ENOENT' });
    }
    const home = await readFile(join(out, 'index.html'), 'utf8');
    expect(alternates(home).ja).toBeUndefined();
    expect(await readFile(join(out, 'ko/docs/faq.md'), 'utf8')).toContain('Guide korean');
  });

  it('preserves mainland URLs and strictly isolates blog and wiki sitemaps, robots.txt, and alias 301s per host', async () => {
    for (const [cfg, wikiUrl, prefixes] of [[cn, mainlandWiki, ['']], [us, overseasWiki, ['', '/ja', '/ko', '/zh']]] as const) {
      const blogApp = apps.get(cfg.site.url)!;
      const blogHost = new URL(cfg.site.url).host;
      const wikiHost = new URL(wikiUrl).host;

      const blogSitemap = await (await blogApp.request('/sitemap.xml', { headers: { host: blogHost } })).text();
      const wikiSitemap = await (await blogApp.request('/sitemap.xml', { headers: { host: wikiHost } })).text();
      const blogRobots = await (await blogApp.request('/robots.txt', { headers: { host: blogHost } })).text();
      const wikiRobots = await (await blogApp.request('/robots.txt', { headers: { host: wikiHost } })).text();

      const blogUrls = [...blogSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
      const wikiUrls = [...wikiSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
      expect(new Set(blogUrls).size).toBe(blogUrls.length);
      expect(new Set(wikiUrls).size).toBe(wikiUrls.length);
      expect(blogUrls.length).toBeGreaterThan(0);
      expect(wikiUrls.length).toBeGreaterThan(0);

      for (const url of blogUrls) {
        expect(new URL(url).origin).toBe(cfg.site.url);
        expect((await blogApp.request(url, { headers: { host: blogHost } })).status, url).toBe(200);
      }
      for (const url of wikiUrls) {
        expect(new URL(url).origin).toBe(wikiUrl);
        expect((await blogApp.request(url, { headers: { host: wikiHost } })).status, url).toBe(200);
      }
      for (const pre of prefixes) {
        expect(blogUrls).toContain(cfg.site.url + pre + '/');
        expect(blogUrls).toContain(cfg.site.url + pre + '/posts/shared.html');
        expect(wikiUrls).toContain(wikiUrl + pre + '/docs/index.html');
        expect(wikiUrls).toContain(wikiUrl + pre + '/docs/faq.html');
        expect(blogRobots).toContain(cfg.site.url + pre + '/llms.txt');
        expect(wikiRobots).toContain(wikiUrl + pre + '/llms.txt');
      }
      expect(blogRobots).toContain('Sitemap: ' + cfg.site.url + '/sitemap.xml');
      expect(blogRobots).not.toContain(wikiHost);
      expect(wikiRobots).toContain('Sitemap: ' + wikiUrl + '/sitemap.xml');
      expect(wikiRobots).not.toContain(blogHost);
      expect(blogSitemap).not.toMatch(/preview|private-version/);
      expect(wikiSitemap).not.toMatch(/preview|private-version/);

      const wikiRoot = await blogApp.request('/', { headers: { host: wikiHost } });
      expect(wikiRoot.status, wikiHost).toBe(200);
      const wikiRootHtml = await wikiRoot.text();
      expect(wikiRootHtml, wikiHost).toContain('<link rel="canonical" href="' + wikiUrl + '/docs/index.html">');
      expect(wikiRootHtml, wikiHost).not.toMatch(/<title>[^<]*(?:Lumio(?: Games)? 技术博客|Lumio Games Tech Blog)/);

      for (const pre of prefixes) {
        const wikiLlmsRes = await blogApp.request(pre + '/llms.txt', { headers: { host: wikiHost } });
        expect(wikiLlmsRes.status, wikiHost + pre + '/llms.txt').toBe(200);
        expect(wikiLlmsRes.headers.get('vary'), wikiHost + pre + '/llms.txt').toContain('X-Forwarded-Host');
        const wikiLlmsText = await wikiLlmsRes.text();
        expect(wikiLlmsText.split('\n')[0]).not.toMatch(/Lumio(?: Games)? 技术博客|Lumio Games Tech Blog|技術ブログ|기술 블로그/);
        expect(wikiLlmsText).toContain(wikiUrl + pre + '/docs/faq.html');
        expect(wikiLlmsText).not.toContain(blogHost);
        expect(wikiLlmsText).not.toContain('/posts/shared.html');

        const wikiLlmsFullRes = await blogApp.request(pre + '/llms-full.txt', { headers: { host: wikiHost } });
        expect(wikiLlmsFullRes.status, wikiHost + pre + '/llms-full.txt').toBe(200);
        expect(wikiLlmsFullRes.headers.get('vary'), wikiHost + pre + '/llms-full.txt').toContain('X-Forwarded-Host');
        const wikiLlmsFullText = await wikiLlmsFullRes.text();
        expect(wikiLlmsFullText).not.toContain(blogHost);
      }

      for (const host of (cfg.docs?.hosts ?? []).filter((h) => h !== wikiHost)) {
        const res = await blogApp.request('/', { headers: { host } });
        expect(res.status, host).toBe(301);
        expect(res.headers.get('location'), host).toBe(wikiUrl + '/');
      }
    }
    const cnRoot = await page(cn, 'index.html');
    expect(cnRoot).toContain('href="https://lumiogames.cn/"');
    expect(cnRoot).toContain('<title>Lumio Games 技术博客 — AI 做游戏 Skill、游戏 UI 实测与独立开发踩坑</title>');
    const usRoot = await page(us, 'index.html');
    expect(usRoot).toContain('<title>Lumio Games Tech Blog — AI Game Dev Skills, Transparent Asset APIs &amp; WebGL</title>');
    const usWikiRoot = await page(us, 'docs/index.html');
    expect(usWikiRoot).toContain('Open 20-platform game publishing wiki for indie and vibe-coded web games: YouTube Playables, Poki, CrazyGames, TikTok Mini Games, Steam W-8BEN tax, Apple D-U-N-S, and WeChat Mini Games.');
    const cnSitemap = await page(cn, 'sitemap.xml');
    for (const lang of ['ja', 'ko', 'zh']) {
      expect(await readdir(join(cn.paths.out, lang))).toEqual(['lighting']);
      expect(cnSitemap).not.toContain(`${mainland}/${lang}/`);
    }
    const png = await readFile(join(us.paths.out, 'og-default.png'));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(png.length).toBeLessThan(100_000);
  });
});
