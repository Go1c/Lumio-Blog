import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { Hono } from 'hono';
import type { LocaleConfig, SiteConfig } from '@opennote/core';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { registerPublicRedirects } from './public-redirects.js';
import { registerPublicStatic } from './public-static.js';
import { securityHeaders } from './security-headers.js';

const prefixes = ['', '/ja', '/ko', '/zh'];
const docs = { folder: 'Doc', url: 'https://wiki.lumiogames.cn:8443/', hosts: ['docs.lumiogames.cn', 'doc.lumiogames.cn'] };
function locale(lang: string, prefix: string): LocaleConfig {
  return { label: lang, html_lang: lang, og_locale: lang, content_lang: lang, path_prefix: prefix };
}
const config: SiteConfig = {
  site: { title: 'Blog', url: 'https://blog.lumio.games' }, author: { name: 'Lumio' },
  paths: { vault: '', out: '', db: '' }, docs,
  i18n: { default_locale: 'en', locales: {
    en: locale('en', ''), ja: locale('ja', '/ja'), ko: locale('ko', '/ko'), zh: locale('zh-CN', '/zh'),
    fr: { ...locale('fr', '/fr'), external_origin: 'https://other.example' },
  } },
};

let out: string;
let app: Hono;
beforeAll(async () => {
  out = await mkdtemp(join(tmpdir(), 'wiki-routing-'));
  for (const prefix of prefixes) {
    const files = ['index.html', 'docs/index.html', 'docs/player-center.html', 'docs/dev-center.html',
      'docs/ai-prompt-quickstart.html', 'docs/platform-launch-velocity.html',
      'docs/lumio-platform-sdk.html', 'docs/lumio-quickstart.html',
      'docs/入门.html', 'docs/入门.md', 'docs/nested/guide.html',
      'docs/release.v2.html', 'docs/table.csv', 'posts/launch.html', '404.html'];
    for (const file of files) {
      const target = join(out, prefix, file);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, prefix + '/' + file);
    }
  }
  await writeFile(join(out, 'styles.css'), 'body{}');
  app = new Hono();
  app.use('*', securityHeaders());
  registerPublicRedirects(app, { config });
  app.get('/api/search', (c) => c.json({ query: c.req.query('q') }));
  registerPublicStatic(app, out, config);
});
afterEach(() => vi.unstubAllEnvs());
afterAll(() => rm(out, { recursive: true, force: true }));

describe('Wiki static routes', () => {
  it.each(prefixes)('serves both aliases inside locale "%s" directly from the generated files', async (prefix) => {
    for (const entry of ['wiki', 'docs']) {
      for (const [suffix, file] of [
        ['', 'index.html'], ['/', 'index.html'], ['/index.html', 'index.html'],
        ['/入门', '入门.html'], ['/入门.html', '入门.html'], ['/入门.md', '入门.md'],
        ['/nested/guide', 'nested/guide.html'], ['/release.v2.html', 'release.v2.html'], ['/table.csv', 'table.csv'],
      ] as const) {
        const path = prefix + '/' + entry + suffix;
        const res = await app.request(path + '?ref=test');
        expect(res.status, path).toBe(200);
        expect(await res.text()).toBe(prefix + '/docs/' + file);
        if (file.endsWith('.md')) expect(res.headers.get('content-type')).toMatch(/^text\/markdown/);
      }
    }
  });

  it.each(prefixes)('serves canonical wiki home and 301-redirects alias wiki hosts inside locale "%s"', async (prefix) => {
    vi.stubEnv('LUMIO_WIKI_HOSTS', ' wiki.lumio.games:443 , kb.example ');
    for (const root of new Set([prefix || '/', prefix + '/', prefix + '/index.html'])) {
      const canonical = await app.request(root, { headers: { host: 'WIKI.lumiogames.CN:3000' } });
      expect(canonical.status).toBe(200);
      expect(canonical.headers.get('location')).toBeNull();
      expect(await canonical.text()).toBe(prefix + '/docs/index.html');

      for (const headers of [
        { host: 'DOCS.lumiogames.cn' },
        { host: 'doc.lumiogames.cn:8080' },
        { host: 'wiki.lumio.games' },
        { host: 'container.internal', 'x-forwarded-host': ' KB.EXAMPLE.:9090, proxy.internal' },
      ] as HeadersInit[]) {
        const res = await app.request(root, { headers });
        expect(res.status).toBe(301);
        expect(res.headers.get('location')).toBe('https://wiki.lumiogames.cn:8443' + root);
      }
      const blog = await app.request(root, { headers: { host: 'container', 'x-forwarded-host': 'blog.lumio.games' } });
      expect(blog.status).toBe(200);
      expect(await blog.text()).toBe(prefix + '/index.html');
    }
  });

  it('also uses the Fetch request URL when the Host header is absent', async () => {
    const res = await app.request('https://wiki.lumiogames.cn/ja/index.html');
    expect(await res.text()).toBe('/ja/docs/index.html');
    const head = await app.request('https://wiki.lumiogames.cn/ja', { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(head.headers.get('content-length')).toBe(String('/ja/docs/index.html'.length));
    expect(await head.text()).toBe('');
  });

  it('serves APIs, blog posts and shared assets on the wiki hostname', async () => {
    const request = (path: string) => app.request('https://wiki.lumiogames.cn' + path);
    expect(await (await request('/api/search?q=launch')).json()).toEqual({ query: 'launch' });
    expect(await (await request('/ja/posts/launch.html')).text()).toBe('/ja/posts/launch.html');
    expect(await (await request('/styles.css')).text()).toBe('body{}');
  });

  it('matches exact hosts, namespace boundaries and only locally served locale prefixes', async () => {
    vi.stubEnv('LUMIO_WIKI_HOSTS', '');
    for (const host of ['wiki.lumiogames.cn.other.test', 'notwiki.lumiogames.cn', 'wiki.unconfigured.test']) {
      expect(await (await app.request('/', { headers: { host } })).text()).toBe('/index.html');
    }
    for (const path of ['/fr/wiki', '/ja-news/wiki', '/wiki-old/入门', '/docs-old', '/ja/wiki/missing']) {
      const res = await app.request('https://wiki.lumiogames.cn' + path);
      expect(res.status, path).toBe(404);
      expect(await res.text()).toBe(path.startsWith('/ja/') ? '/ja/404.html' : '/404.html');
    }
  });

  it('supports environment-only wiki routing on a single-locale installation', async () => {
    vi.stubEnv('LUMIO_WIKI_HOSTS', 'wiki.lumio.games');
    const legacy = new Hono();
    registerPublicStatic(legacy, out, { site: config.site, author: config.author, paths: config.paths });
    expect(await (await legacy.request('https://wiki.lumio.games/')).text()).toBe('/docs/index.html');
    expect(await (await legacy.request('https://blog.lumio.games/')).text()).toBe('/index.html');
    expect(await (await legacy.request('/wiki/入门')).text()).toBe('/docs/入门.html');
  });

  it('keeps all platform/studio direct-linked docs paths reachable across dual domains and all locales', async () => {
    const requiredDocs = [
      'docs/index.html',
      'docs/player-center.html',
      'docs/dev-center.html',
      'docs/ai-prompt-quickstart.html',
      'docs/platform-launch-velocity.html',
      'docs/lumio-platform-sdk.html',
      'docs/lumio-quickstart.html',
    ];
    for (const prefix of prefixes) {
      for (const docPath of requiredDocs) {
        const urlPath = `${prefix}/${docPath}`;
        for (const host of ['wiki.lumiogames.cn', 'blog.lumiogames.cn', 'blog.lumio.games']) {
          const res = await app.request(urlPath, { headers: { host } });
          expect(res.status, `${host}${urlPath}`).toBe(200);
          expect(await res.text(), `${host}${urlPath}`).toBe(urlPath);
        }
      }
    }
    // Separate international deployment (wiki.lumio.games + blog.lumio.games)
    const intlApp = new Hono();
    const intlConfig: SiteConfig = {
      ...config,
      docs: { folder: 'en/Doc', url: 'https://wiki.lumio.games', hosts: ['wiki.lumio.games'] },
    };
    registerPublicStatic(intlApp, out, intlConfig);
    for (const prefix of prefixes) {
      for (const docPath of requiredDocs) {
        const urlPath = `${prefix}/${docPath}`;
        for (const host of ['wiki.lumio.games', 'blog.lumio.games']) {
          const res = await intlApp.request(urlPath, { headers: { host } });
          expect(res.status, `${host}${urlPath}`).toBe(200);
          expect(await res.text(), `${host}${urlPath}`).toBe(urlPath);
        }
      }
    }
  });

  it('serves Wiki RSS on wiki host /feed.xml and /rss.xml while keeping blog host /feed.xml blog-only', async () => {
    await writeFile(join(out, 'feed.xml'), '<rss>blog</rss>');
    await writeFile(join(out, 'docs', 'feed.xml'), '<rss>wiki</rss>');
    await writeFile(join(out, 'ja', 'feed.xml'), '<rss>ja-blog</rss>');
    await writeFile(join(out, 'ja', 'docs', 'feed.xml'), '<rss>ja-wiki</rss>');
    expect(await (await app.request('https://blog.lumiogames.cn/feed.xml')).text()).toBe('<rss>blog</rss>');
    expect(await (await app.request('https://wiki.lumiogames.cn/feed.xml')).text()).toBe('<rss>wiki</rss>');
    expect(await (await app.request('https://wiki.lumiogames.cn/rss.xml')).text()).toBe('<rss>wiki</rss>');
    expect(await (await app.request('https://wiki.lumiogames.cn/ja/feed.xml')).text()).toBe('<rss>ja-wiki</rss>');
    expect(await (await app.request('https://blog.lumiogames.cn/wiki/feed.xml')).text()).toBe('<rss>wiki</rss>');
  });
});
