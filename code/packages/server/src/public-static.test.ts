import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Database } from 'better-sqlite3';
import type { NoteRow, SiteConfig } from '@opennote/core';
import { renderSite } from '@opennote/web-public';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.js';
import { registerPublicRedirects } from './public-redirects.js';
import { registerPublicStatic, rewritePublicRequestPath } from './public-static.js';

describe('rewritePublicRequestPath', () => {
  it('keeps standard decoded tag and folder paths unchanged', () => {
    expect(rewritePublicRequestPath('/tags/游戏开发.html')).toBe('/tags/游戏开发.html');
    expect(rewritePublicRequestPath('/tags/AI Native.html')).toBe('/tags/AI Native.html');
    expect(rewritePublicRequestPath('/tags/index.html')).toBe('/tags/index.html');
    expect(rewritePublicRequestPath('/folders/游戏开发.html')).toBe('/folders/游戏开发.html');
    expect(rewritePublicRequestPath('/folders/index.html')).toBe('/folders/index.html');
    expect(rewritePublicRequestPath('/posts/devlog-2611.html')).toBe('/posts/devlog-2611.html');
    expect(rewritePublicRequestPath('/lighting')).toBe('/lighting/index.html');
    expect(rewritePublicRequestPath('/lighting/')).toBe('/lighting/index.html');
  });

  it('normalizes bare reserved characters and lowercase reserved percent-encodings', () => {
    expect(rewritePublicRequestPath('/tags/C++.html')).toBe('/tags/C%2B%2B.html');
    expect(rewritePublicRequestPath('/tags/C%2b%2b.html')).toBe('/tags/C%2B%2B.html');
    expect(rewritePublicRequestPath('/tags/rendering/realtime.html')).toBe('/tags/rendering%2Frealtime.html');
    expect(rewritePublicRequestPath('/tags/rendering%2frealtime.html')).toBe('/tags/rendering%2Frealtime.html');
    expect(rewritePublicRequestPath('/tags/游戏/开发.html')).toBe('/tags/游戏%2F开发.html');
    expect(rewritePublicRequestPath('/folders/C++.html')).toBe('/folders/C%2B%2B.html');
    // 非保留百分号序列不应被误改大小写
    expect(rewritePublicRequestPath('/tags/100%.html')).toBe('/tags/100%.html');
    expect(rewritePublicRequestPath('/tags/a%2ab.html')).toBe('/tags/a%2ab.html');
  });
});

describe('public static serving end-to-end', () => {
  it.each(['cn', 'us'])('omits migrated guide URLs from the %s sitemap and both RSS aliases while serving the design post', async region => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-guide-'));
    try {
      const cfg = await loadConfig(fileURLToPath(new URL(`../../../config.${region}.yaml`, import.meta.url)));
      cfg.paths.vault = out;
      const locales = Object.values(cfg.i18n!.locales).filter(locale => !locale.external_origin);
      const db = fakeDb(locales.flatMap(({ content_lang: lang }) =>
        ['last-elevator', 'elevator-design'].map(url_slug => ({
          ...note({ slug: lang + '--' + url_slug }), lang, url_slug,
        }))));
      await renderSite({ db, out, config: cfg });
      const app = new Hono();
      registerPublicRedirects(app, { db, config: cfg });
      registerPublicStatic(app, out, cfg);
      const sitemap = await (await app.request(cfg.site.url + '/sitemap.xml')).text();
      expect(sitemap).not.toContain('/posts/last-elevator.html');
      for (const { path_prefix } of locales) {
        const base = cfg.site.url + path_prefix;
        const design = base + '/posts/elevator-design.html';
        expect(sitemap).toContain('<loc>' + design + '</loc>');
        expect((await app.request(design)).status).toBe(200);
        expect((await app.request(base + '/posts/last-elevator.html')).status).toBe(301);
        expect((await app.request(base + '/posts/last-elevator.md')).status).toBe(200);
        for (const feed of ['/feed.xml', '/rss.xml']) {
          const rss = await (await app.request(base + feed)).text();
          expect(rss).not.toContain('/posts/last-elevator.html');
          expect(rss).toContain('<link>' + design + '</link>');
        }
      }
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });

  it('serves rendered Chinese, space, nested, and reserved-char tag and folder URLs with 200', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-public-static-'));
    try {
      await renderSite({
        db: fakeDb(
          [
            note({
              slug: 'devlog-2611',
              title: 'AI Native 程序开发完全闭环',
              source_path: '游戏开发/devlog-2611.md',
            }),
            note({
              slug: 'agents',
              title: 'Game AI Agents',
              source_path: 'Game AI/agents.md',
            }),
          ],
          [
            { slug: 'devlog-2611', tag: '游戏开发' },
            { slug: 'devlog-2611', tag: 'AI Native' },
            { slug: 'devlog-2611', tag: 'rendering/realtime' },
            { slug: 'devlog-2611', tag: '游戏/开发' },
            { slug: 'agents', tag: 'C++' },
            { slug: 'agents', tag: 'C#' },
            { slug: 'agents', tag: '100%' },
          ],
        ),
        out,
        config,
      });

      const app = new Hono();
      app.use('/*', serveStatic({
        root: out,
        rewriteRequestPath: rewritePublicRequestPath,
      }));

      // 1. 直接取文章页实际渲染出的面包屑链接并请求,复现线上点击路径
      const postRes = await app.request('http://localhost/posts/devlog-2611.html');
      expect(postRes.status).toBe(200);
      const postHtml = await postRes.text();
      const crumbMatch = postHtml.match(/href="(\/tags\/[^"]+\.html)">游戏开发<\/a>/);
      expect(crumbMatch?.[1]).toBe('/tags/%E6%B8%B8%E6%88%8F%E5%BC%80%E5%8F%91.html');

      const tagRes = await app.request(`http://localhost${crumbMatch![1]}`);
      expect(tagRes.status).toBe(200);
      expect(await tagRes.text()).toContain('AI Native 程序开发完全闭环');

      // 2. 覆盖空格、嵌套斜杠、中文嵌套、保留字符、大小写百分号编码、未编码保留字符、文件夹页
      const okUrls: Array<[string, string]> = [
        ['/tags/index.html', '游戏开发'],
        ['/tags/', '游戏开发'],
        ['/tags/AI%20Native.html', 'AI Native'],
        ['/tags/rendering%2Frealtime.html', 'rendering/realtime'],
        ['/tags/rendering%2frealtime.html', 'rendering/realtime'],
        ['/tags/rendering/realtime.html', 'rendering/realtime'],
        ['/tags/%E6%B8%B8%E6%88%8F%2F%E5%BC%80%E5%8F%91.html', '游戏/开发'],
        ['/tags/%E6%B8%B8%E6%88%8F/%E5%BC%80%E5%8F%91.html', '游戏/开发'],
        ['/tags/C%2B%2B.html', 'C++'],
        ['/tags/C++.html', 'C++'],
        ['/tags/C%23.html', 'C#'],
        ['/tags/100%25.html', '100%'],
        ['/folders/index.html', '游戏开发'],
        ['/folders/%E6%B8%B8%E6%88%8F%E5%BC%80%E5%8F%91.html', '游戏开发'],
        ['/folders/Game%20AI.html', 'Game AI'],
      ];

      for (const [url, expectedText] of okUrls) {
        const res = await app.request(`http://localhost${url}`);
        expect(res.status, `GET ${url}`).toBe(200);
        expect(await res.text(), `body of ${url}`).toContain(expectedText);
      }

      // 3. 路径穿越仍被拒绝
      const traversalRes = await app.request('http://localhost/tags/../../etc/passwd.html');
      expect(traversalRes.status).toBe(404);
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });

  it('serves /docs/index.html, /docs/<slug>.html|.md with 200 and 301-redirects Stage-1 /posts/<doc-slug>.html|.md', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-docs-static-'));
    try {
      const notes = [
        note({
          slug: 'lumio-quickstart',
          title: '快速开始：Lumio Games',
          source_path: 'Doc/LumioGames/01-quickstart.md',
          body_text: '初始化 LumioTemplate。',
        }),
        note({
          slug: 'devlog-2611',
          title: 'AI Native 程序开发完全闭环',
          source_path: '游戏开发/devlog-2611.md',
          body_text: '博客文章。',
        }),
      ];
      const db = fakeDb(notes);

      await renderSite({ db, out, config });

      const app = new Hono();
      registerPublicRedirects(app, { db, config });
      app.use('/*', serveStatic({
        root: out,
        rewriteRequestPath: rewritePublicRequestPath,
      }));

      const docsSlash = await app.request('http://localhost/docs');
      expect(docsSlash.status).toBe(200);
      expect(await docsSlash.text()).toContain('快速开始：Lumio Games');

      const docsIndex = await app.request('http://localhost/docs/index.html');
      expect(docsIndex.status).toBe(200);
      expect(await docsIndex.text()).toContain('快速开始：Lumio Games');

      // Stage-1 /posts/<doc-slug>.html|.md -> 301 -> /docs/<doc-slug>.html|.md (200)
      const oldHtml = await app.request('http://localhost/posts/lumio-quickstart.html');
      expect(oldHtml.status).toBe(301);
      expect(oldHtml.headers.get('location')).toBe('/docs/lumio-quickstart.html');

      const newHtml = await app.request('http://localhost/docs/lumio-quickstart.html');
      expect(newHtml.status).toBe(200);
      expect(await newHtml.text()).toContain('"@type":"TechArticle"');

      const oldMd = await app.request('http://localhost/posts/lumio-quickstart.md');
      expect(oldMd.status).toBe(301);
      expect(oldMd.headers.get('location')).toBe('/docs/lumio-quickstart.md');

      const newMd = await app.request('http://localhost/docs/lumio-quickstart.md');
      expect(newMd.status).toBe(200);
      expect(await newMd.text()).toContain('- 来源: https://blog.lumio.games/docs/lumio-quickstart.html');

      // Regular blog post stays 200 at /posts/
      const blogPost = await app.request('http://localhost/posts/devlog-2611.html');
      expect(blogPost.status).toBe(200);
      expect(await blogPost.text()).toContain('AI Native 程序开发完全闭环');
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });

  it('serves host-isolated sitemap.xml and robots.txt for blog vs wiki and 301-redirects alias hosts', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-wiki-host-split-'));
    try {
      const splitConfig: SiteConfig = {
        ...config,
        docs: {
          title: 'Vibe Games: All You Need',
          url: 'https://wiki.lumio.games',
          hosts: ['wiki.lumio.games', 'docs.lumio.games', 'doc.lumio.games'],
        } as NonNullable<SiteConfig['docs']>,
      };
      const notes = [
        note({
          slug: 'lumio-quickstart',
          title: 'Quickstart',
          source_path: 'Doc/01-quickstart.md',
        }),
        note({
          slug: 'devlog-2611',
          title: 'Blog Post',
          source_path: 'Posts/devlog-2611.md',
        }),
      ];
      const db = fakeDb(notes);
      await renderSite({ db, out, config: splitConfig });

      const app = new Hono();
      registerPublicRedirects(app, { db, config: splitConfig });
      registerPublicStatic(app, out, splitConfig);

      // Blog host receives blog-only sitemap.xml & robots.txt
      const blogSm = await app.request('http://localhost/sitemap.xml', {
        headers: { 'x-forwarded-host': 'blog.lumio.games' },
      });
      expect(blogSm.status).toBe(200);
      const blogSmBody = await blogSm.text();
      expect(blogSmBody).toContain('<loc>https://blog.lumio.games/posts/devlog-2611.html</loc>');
      expect(blogSmBody).not.toContain('wiki.lumio.games');

      const blogRobots = await app.request('http://localhost/robots.txt', {
        headers: { host: 'blog.lumio.games' },
      });
      expect(blogRobots.status).toBe(200);
      expect(await blogRobots.text()).toContain('Sitemap: https://blog.lumio.games/sitemap.xml');

      // Canonical wiki host receives wiki-only sitemap.xml & robots.txt
      const wikiSm = await app.request('http://localhost/sitemap.xml', {
        headers: { 'x-forwarded-host': 'wiki.lumio.games' },
      });
      expect(wikiSm.status).toBe(200);
      const wikiSmBody = await wikiSm.text();
      expect(wikiSmBody).toContain('<loc>https://wiki.lumio.games/docs/index.html</loc>');
      expect(wikiSmBody).toContain('<loc>https://wiki.lumio.games/docs/lumio-quickstart.html</loc>');
      expect(wikiSmBody).not.toContain('blog.lumio.games');

      const wikiRobots = await app.request('http://localhost/robots.txt', {
        headers: { host: 'wiki.lumio.games' },
      });
      expect(wikiRobots.status).toBe(200);
      const wikiRobotsBody = await wikiRobots.text();
      expect(wikiRobotsBody).toContain('Sitemap: https://wiki.lumio.games/sitemap.xml');
      expect(wikiRobotsBody).toContain('# llms.txt: https://wiki.lumio.games/llms.txt');
      expect(wikiRobotsBody).not.toContain('blog.lumio.games');

      // Blog host gets blog llms.txt; Wiki host gets dedicated wiki llms.txt & llms-full.txt
      const blogLlms = await app.request('http://localhost/llms.txt', {
        headers: { host: 'blog.lumio.games' },
      });
      expect(blogLlms.status).toBe(200);
      const blogLlmsBody = await blogLlms.text();
      expect(blogLlmsBody.split('\n')[0]).toBe('# Lumio Blog');
      expect(blogLlmsBody).toContain('https://wiki.lumio.games/llms.txt');

      const wikiLlms = await app.request('http://localhost/llms.txt', {
        headers: { host: 'wiki.lumio.games' },
      });
      expect(wikiLlms.status).toBe(200);
      expect(wikiLlms.headers.get('vary')).toContain('X-Forwarded-Host');
      const wikiLlmsBody = await wikiLlms.text();
      expect(wikiLlmsBody.split('\n')[0]).toBe('# Lumio Games 文档 · Vibe Games: All You Need');
      expect(wikiLlmsBody).not.toContain('Lumio Blog');
      expect(wikiLlmsBody).not.toContain('blog.lumio.games');
      expect(wikiLlmsBody).toContain('https://wiki.lumio.games/docs/lumio-quickstart.html');
      expect(wikiLlmsBody).not.toContain('/posts/devlog-2611.html');

      const wikiLlmsFull = await app.request('http://localhost/llms-full.txt', {
        headers: { host: 'wiki.lumio.games' },
      });
      expect(wikiLlmsFull.status).toBe(200);
      expect(wikiLlmsFull.headers.get('vary')).toContain('X-Forwarded-Host');
      const wikiLlmsFullBody = await wikiLlmsFull.text();
      expect(wikiLlmsFullBody.split('\n')[0]).toBe('# Lumio Games 文档 — 全文合集');
      expect(wikiLlmsFullBody).not.toContain('blog.lumio.games');
      expect(wikiLlmsFullBody).not.toContain('Blog Post');

      // Alias hosts 301-redirect to canonical wiki host preserving path & query
      for (const alias of ['docs.lumio.games', 'doc.lumio.games']) {
        const rootRes = await app.request('http://localhost/', { headers: { host: alias } });
        expect(rootRes.status, alias).toBe(301);
        expect(rootRes.headers.get('location')).toBe('https://wiki.lumio.games/');

        const docRes = await app.request('http://localhost/docs/lumio-quickstart.html?lang=en', {
          headers: { 'x-forwarded-host': alias },
        });
        expect(docRes.status, alias).toBe(301);
        expect(docRes.headers.get('location')).toBe('https://wiki.lumio.games/docs/lumio-quickstart.html?lang=en');
      }
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });

  it('301-redirects missing default-locale /posts and /tags to /zh fallback when zh exists, and serves 200 once en exists', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-i18n-fallback-301-'));
    try {
      const multiConfig: SiteConfig = {
        ...config,
        site: { ...config.site, language: 'en' },
        docs: { url: 'https://wiki.lumio.games', hosts: ['wiki.lumio.games'] },
        i18n: {
          default_locale: 'en',
          locales: {
            en: { label: 'English', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en' },
            ja: { label: '日本語', html_lang: 'ja', og_locale: 'ja_JP', path_prefix: '/ja', content_lang: 'ja' },
            zh: { label: '中文', html_lang: 'zh', og_locale: 'zh_CN', path_prefix: '/zh', content_lang: 'zh-CN' },
            'zh-CN': {
              label: '简体中文',
              html_lang: 'zh-CN',
              og_locale: 'zh_CN',
              path_prefix: '',
              content_lang: 'zh-CN',
              external_origin: 'https://blog.lumiogames.cn',
            },
          },
        },
      };

      await mkdir(join(out, 'posts'), { recursive: true });
      await mkdir(join(out, 'tags'), { recursive: true });
      await mkdir(join(out, 'zh', 'posts'), { recursive: true });
      await mkdir(join(out, 'zh', 'tags'), { recursive: true });
      await mkdir(join(out, 'ja'), { recursive: true });
      await writeFile(join(out, '404.html'), 'en-404');
      await writeFile(join(out, 'ja', '404.html'), 'ja-404');
      await writeFile(join(out, 'posts', 'translated-post.html'), 'en-translated');
      await writeFile(join(out, 'zh', 'posts', 'translated-post.html'), 'zh-translated');
      await writeFile(join(out, 'zh', 'posts', 'lgui-launch.html'), 'zh-lgui-html');
      await writeFile(join(out, 'zh', 'posts', 'lgui-launch.md'), '# zh-lgui-md');
      await writeFile(join(out, 'zh', 'tags', 'LumioGames.html'), 'zh-tag-lumio');
      await writeFile(join(out, 'zh', 'tags', '游戏开发.html'), 'zh-tag-gamedev');
      await writeFile(join(out, 'zh', 'tags', 'C%2B%2B.html'), 'zh-tag-cpp');

      const app = new Hono();
      registerPublicStatic(app, out, multiConfig);

      // Existing English post returns 200 directly (never redirected)
      const enPost = await app.request('http://blog.lumio.games/posts/translated-post.html');
      expect(enPost.status).toBe(200);
      expect(await enPost.text()).toBe('en-translated');

      // Missing English historical post (.html & .md) 301-redirects to canonical /zh/ preserving query string
      const legacyHtml = await app.request('http://blog.lumio.games/posts/lgui-launch.html?ref=devto');
      expect(legacyHtml.status).toBe(301);
      expect(legacyHtml.headers.get('location')).toBe('https://blog.lumio.games/zh/posts/lgui-launch.html?ref=devto');

      const legacyHead = await app.request('http://blog.lumio.games/posts/lgui-launch.html', { method: 'HEAD' });
      expect(legacyHead.status).toBe(301);
      expect(legacyHead.headers.get('location')).toBe('https://blog.lumio.games/zh/posts/lgui-launch.html');

      const legacyMd = await app.request('http://blog.lumio.games/posts/lgui-launch.md');
      expect(legacyMd.status).toBe(301);
      expect(legacyMd.headers.get('location')).toBe('https://blog.lumio.games/zh/posts/lgui-launch.md');

      // Wiki host does not trigger blog legacy 301 fallback
      const wikiLegacy = await app.request('http://wiki.lumio.games/posts/lgui-launch.html');
      expect(wikiLegacy.status).toBe(404);

      // Missing English tag pages (ASCII, Chinese percent-encoded, reserved C++) 301-redirect to /zh/tags/
      const tagRes = await app.request('http://blog.lumio.games/tags/LumioGames.html');
      expect(tagRes.status).toBe(301);
      expect(tagRes.headers.get('location')).toBe('https://blog.lumio.games/zh/tags/LumioGames.html');

      const zhTagRes = await app.request('http://blog.lumio.games/tags/%E6%B8%B8%E6%88%8F%E5%BC%80%E5%8F%91.html');
      expect(zhTagRes.status).toBe(301);
      expect(zhTagRes.headers.get('location')).toBe('https://blog.lumio.games/zh/tags/%E6%B8%B8%E6%88%8F%E5%BC%80%E5%8F%91.html');

      const cppTagRes = await app.request('http://blog.lumio.games/tags/C++.html');
      expect(cppTagRes.status).toBe(301);
      expect(cppTagRes.headers.get('location')).toBe('https://blog.lumio.games/zh/tags/C++.html');

      // Once English translation is added later, root immediately returns 200 English
      await writeFile(join(out, 'posts', 'lgui-launch.html'), 'en-lgui-now-live');
      const promoted = await app.request('http://blog.lumio.games/posts/lgui-launch.html');
      expect(promoted.status).toBe(200);
      expect(await promoted.text()).toBe('en-lgui-now-live');

      // Non-existent slugs and non-default locale paths stay 404 (and traversal stays 404)
      expect((await app.request('http://blog.lumio.games/posts/does-not-exist.html')).status).toBe(404);
      expect((await app.request('http://blog.lumio.games/tags/NoSuchTag.html')).status).toBe(404);
      expect((await app.request('http://blog.lumio.games/ja/posts/lgui-launch.html')).status).toBe(404);
      expect((await app.request('http://blog.lumio.games/posts/../../etc/passwd.html')).status).toBe(404);
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });
});

const config: SiteConfig = {
  site: {
    title: 'Lumio Blog',
    url: 'https://blog.lumio.games',
    description: 'Lumio notes',
    language: 'zh-CN',
  },
  author: { name: 'Lumio' },
  paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
};

function note(overrides: Partial<NoteRow> = {}): NoteRow {
  const now = '2026-06-01T00:00:00.000Z';
  return {
    slug: overrides.slug ?? 'slug',
    title: overrides.title ?? 'Title',
    summary: overrides.summary ?? '',
    body_html: overrides.body_html ?? '<p>Body</p>',
    body_text: overrides.body_text ?? 'Body',
    visibility: overrides.visibility ?? 'public',
    searchable: overrides.searchable ?? 1,
    seo_indexable: overrides.seo_indexable ?? 1,
    rss_includable: overrides.rss_includable ?? 1,
    featured_on_home: overrides.featured_on_home ?? 0,
    short_id: overrides.short_id ?? null,
    source_path: overrides.source_path ?? `Posts/${overrides.slug ?? 'slug'}.md`,
    created_at: overrides.created_at ?? now,
    updated_at: overrides.updated_at ?? now,
    published_at: overrides.published_at ?? now,
    scheduled_at: overrides.scheduled_at ?? null,
    word_count: overrides.word_count ?? 100,
    reading_minutes: overrides.reading_minutes ?? 1,
    cover: overrides.cover ?? null,
    hash: overrides.hash ?? 'hash',
  };
}

function fakeDb(
  notes: NoteRow[],
  tags: Array<{ slug: string; tag: string }> = [],
): Database {
  const bySlug = new Map(notes.map((n) => [n.slug, n]));
  return {
    prepare(sql: string) {
      return {
        all() {
          if (sql.includes('FROM notes') && sql.includes('ORDER BY updated_at')) return notes;
          if (sql.includes('FROM tags')) return tags;
          return [];
        },
        get(slug: string) {
          if (sql.includes('FROM notes WHERE slug = ?')) return bySlug.get(slug);
          return undefined;
        },
      };
    },
  } as unknown as Database;
}
