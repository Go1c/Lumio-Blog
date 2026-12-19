import type { Database } from 'better-sqlite3';
import type { NoteRow, SiteConfig } from '@opennote/core';
import { describe, expect, it } from 'vitest';
import { Hono } from 'hono';
import { registerPublicRedirects } from './public-redirects.js';

function fakeDbBySlug(rows: NoteRow[]): Database {
  const map = new Map(rows.map((r) => [r.slug, r]));
  return {
    prepare() {
      return {
        get(slug: string) {
          return map.get(slug);
        },
      };
    },
  } as unknown as Database;
}

function makeNote(overrides: Partial<NoteRow> = {}): NoteRow {
  const now = '2026-12-04T00:00:00.000Z';
  return {
    slug: 'slug',
    title: 'Title',
    summary: '',
    body_html: '<p>Body</p>',
    body_text: 'Body',
    kind: 'markdown',
    visibility: 'public',
    searchable: 1,
    seo_indexable: 1,
    rss_includable: 0,
    featured_on_home: 0,
    short_id: null,
    source_path: 'Doc/LumioGames/01-quickstart.md',
    created_at: now,
    updated_at: now,
    published_at: now,
    scheduled_at: null,
    word_count: 100,
    reading_minutes: 1,
    cover: null,
    hash: 'hash',
    ...overrides,
  };
}

describe('registerPublicRedirects', () => {
  it.each([
    ['blog.lumiogames.cn', '/posts/last-elevator.html', '/zh'],
    ['blog.lumiogames.cn', '/posts/last-elevator', '/zh'],
    ['blog.lumio.games', '/posts/last-elevator.html', ''],
    ['blog.lumio.games', '/zh/posts/last-elevator.html', '/zh'],
    ['blog.lumio.games', '/ja/posts/last-elevator.html', '/ja'],
    ['blog.lumio.games', '/ko/posts/last-elevator.html', '/ko'],
  ])('permanently moves %s%s to its exact guide before other redirects', async (host, path, prefix) => {
    const app = new Hono();
    registerPublicRedirects(app, { isDocSlug: () => true });
    for (const method of ['GET', 'HEAD']) {
      const res = await app.request(`https://${host}${path}?utm_source=launch`, { method });
      expect(res.status).toBe(301);
      expect(res.headers.get('location')).toBe(`https://webplayguide.com${prefix}/guides/last-elevator.html`);
    }
  });

  it('uses the proxy host and leaves design posts, other hosts and near matches alone', async () => {
    const app = new Hono();
    registerPublicRedirects(app);
    app.all('*', c => c.text('served'));
    const forwarded = await app.request('/posts/last-elevator.html', {
      headers: { host: 'internal', 'x-forwarded-host': 'BLOG.LUMIOGAMES.CN:443, proxy' },
    });
    expect(forwarded.status).toBe(301);
    expect(forwarded.headers.get('location')).toBe('https://webplayguide.com/zh/guides/last-elevator.html');
    expect(forwarded.headers.get('vary')).toContain('X-Forwarded-Host');
    for (const url of [
      'https://blog.lumiogames.cn/posts/elevator-design.html',
      ...['', '/zh', '/ko', '/ja'].map(prefix => `https://blog.lumio.games${prefix}/posts/elevator-design.html`),
      'https://blog.lumiogames.cn/zh/posts/last-elevator.html',
      'https://blog.lumio.games/posts/last-elevator',
      'https://blog.lumio.games/posts/last-elevator.md',
      'https://blog.lumio.games/posts/last-elevator.html/',
      'https://blog.lumio.games/fr/posts/last-elevator.html',
      'https://blog.lumio.games/docs/last-elevator.html',
      'https://wiki.lumio.games/posts/last-elevator.html',
      'https://blog.lumio.games.example/posts/last-elevator.html',
      'http://localhost/posts/last-elevator.html',
    ]) {
      const res = await app.request(url);
      expect(res.status, url).toBe(200);
      expect(res.headers.get('location'), url).toBeNull();
    }
    expect((await app.request('https://blog.lumio.games/posts/last-elevator.html', { method: 'POST' })).status).toBe(200);
  });

  it('sends /home to the homepage with 301', async () => {
    const app = new Hono();
    registerPublicRedirects(app);

    const res = await app.request('/home');
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('/');
  });

  it('also redirects the trailing-slash variant', async () => {
    const app = new Hono();
    registerPublicRedirects(app);

    const res = await app.request('/home/');
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('/');
  });

  it('redirects the Stage-1 /folders/Doc.html to /docs/index.html with 301', async () => {
    const app = new Hono();
    registerPublicRedirects(app);

    const res = await app.request('/folders/Doc.html');
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('/docs/index.html');

    // Non-doc folder falls through cleanly
    const otherFolder = await app.request('/folders/GameDev.html');
    expect(otherFolder.status).toBe(404);
  });

  it('dynamically redirects Stage-1 /posts/<doc-slug>.html and .md to /docs/ via DB lookup without affecting blog posts or private docs', async () => {
    const db = fakeDbBySlug([
      makeNote({
        slug: 'lumio-quickstart',
        source_path: 'Doc/LumioGames/01-quickstart.md',
        visibility: 'public',
        seo_indexable: 1,
      }),
      makeNote({
        slug: 'lumio-unlisted-doc',
        source_path: 'Doc/LumioGames/98-unlisted.md',
        visibility: 'unlisted',
        seo_indexable: 0,
      }),
      makeNote({
        slug: 'lumio-private-doc',
        source_path: 'Doc/LumioGames/99-private.md',
        visibility: 'private',
        seo_indexable: 0,
      }),
      makeNote({
        slug: 'render-devlog',
        source_path: 'GameDev/render-devlog.md',
        visibility: 'public',
        seo_indexable: 1,
      }),
    ]);

    const app = new Hono();
    registerPublicRedirects(app, { db });
    app.get('/posts/:file', (c) => c.text(`fallback:${c.req.param('file')}`, 200));

    // Public doc: both .html and .md redirect with 301
    const docHtml = await app.request('/posts/lumio-quickstart.html');
    expect(docHtml.status).toBe(301);
    expect(docHtml.headers.get('location')).toBe('/docs/lumio-quickstart.html');

    const docMd = await app.request('/posts/lumio-quickstart.md');
    expect(docMd.status).toBe(301);
    expect(docMd.headers.get('location')).toBe('/docs/lumio-quickstart.md');

    // Unlisted doc: .html redirects, .md does not (no .md generated for unlisted/noindex)
    const unlistedHtml = await app.request('/posts/lumio-unlisted-doc.html');
    expect(unlistedHtml.status).toBe(301);
    expect(unlistedHtml.headers.get('location')).toBe('/docs/lumio-unlisted-doc.html');

    const unlistedMd = await app.request('/posts/lumio-unlisted-doc.md');
    expect(unlistedMd.status).toBe(200);
    expect(await unlistedMd.text()).toBe('fallback:lumio-unlisted-doc.md');

    // Private doc: never confirm existence via redirect
    const privateHtml = await app.request('/posts/lumio-private-doc.html');
    expect(privateHtml.status).toBe(200);
    expect(await privateHtml.text()).toBe('fallback:lumio-private-doc.html');

    // Regular blog post: never redirected
    const blogHtml = await app.request('/posts/render-devlog.html');
    expect(blogHtml.status).toBe(200);
    expect(await blogHtml.text()).toBe('fallback:render-devlog.html');

    const blogMd = await app.request('/posts/render-devlog.md');
    expect(blogMd.status).toBe(200);
    expect(await blogMd.text()).toBe('fallback:render-devlog.md');
  });

  it('respects a custom config.docs.folder when resolving doc redirects', async () => {
    const db = fakeDbBySlug([
      makeNote({ slug: 'custom-guide', source_path: 'Guides/01-intro.md' }),
      makeNote({ slug: 'legacy-doc', source_path: 'Doc/old.md' }),
    ]);
    const config: SiteConfig = {
      site: { title: 'Lumio Blog', url: 'https://blog.lumiogames.cn' },
      author: { name: 'Lumio' },
      paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
      docs: { folder: 'Guides' },
    };

    const app = new Hono();
    registerPublicRedirects(app, { db, config });

    const guideRes = await app.request('/posts/custom-guide.html');
    expect(guideRes.status).toBe(301);
    expect(guideRes.headers.get('location')).toBe('/docs/custom-guide.html');

    const folderRes = await app.request('/folders/Guides.html');
    expect(folderRes.status).toBe(301);
    expect(folderRes.headers.get('location')).toBe('/docs/index.html');

    const legacyRes = await app.request('/posts/legacy-doc.html');
    expect(legacyRes.status).toBe(404);
  });
});
