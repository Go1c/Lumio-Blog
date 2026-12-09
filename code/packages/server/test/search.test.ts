/**
 * WS-G2 Search route 端到端测试
 *
 * 覆盖:
 * - GET /api/search happy path + facets
 * - GET /api/search?type=&tags=&from=&to= 过滤
 * - GET /api/search/suggest
 * - 公开端点排除 private/unlisted
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Hono } from 'hono';
import Database from 'better-sqlite3';
import { runMigrations, NoteRepo } from '@opennote/db';
import { register as registerSearch } from '../src/routes/search.js';
import type { NoteRow, SearchHit, SearchResponse } from '@opennote/core';

let db: Database.Database;
let app: Hono;

function freshDb(): Database.Database {
  const d = new Database(':memory:');
  d.pragma('foreign_keys = ON');
  runMigrations(d);
  return d;
}

function makeNote(o: Partial<NoteRow>): NoteRow {
  const now = new Date().toISOString();
  return {
    slug: o.slug ?? 'x',
    title: o.title ?? 'X',
    summary: o.summary ?? null,
    body_html: '<p></p>',
    body_text: o.body_text ?? '',
    visibility: o.visibility ?? 'public',
    searchable: o.searchable ?? 1,
    seo_indexable: o.seo_indexable ?? 1,
    rss_includable: o.rss_includable ?? 1,
    featured_on_home: o.featured_on_home ?? 0,
    short_id: null,
    source_path: o.source_path ?? `posts/${o.slug ?? 'x'}.md`,
    created_at: now,
    updated_at: o.updated_at ?? now,
    published_at: o.published_at ?? now,
    scheduled_at: null,
    word_count: 1,
    reading_minutes: 1,
    cover: null,
    hash: 'h',
  };
}

beforeEach(() => {
  db = freshDb();
  const repo = new NoteRepo(db);
  // seed
  repo.upsert(
    makeNote({
      slug: 'mcts',
      title: 'Monte Carlo tree search',
      body_text: 'Monte Carlo tree search is a heuristic algorithm.',
    }),
    ['ai', 'algorithms'],
    [],
  );
  repo.upsert(
    makeNote({
      slug: 'pasta',
      title: 'Cooking pasta',
      body_text: 'Boil water for the pasta and add salt.',
    }),
    ['food'],
    [],
  );
  repo.upsert(
    makeNote({
      slug: 'priv',
      title: 'Secret monte project',
      body_text: 'monte secret',
      visibility: 'private',
      searchable: 0,
    }),
    [],
    [],
  );
  repo.upsert(
    makeNote({
      slug: 'unlist-monte',
      title: 'Unlisted monte',
      body_text: 'monte unlisted',
      visibility: 'unlisted',
    }),
    [],
    [],
  );
  repo.upsert(
    makeNote({
      slug: 'older-monte',
      title: 'An older monte',
      body_text: 'old monte content',
      published_at: '2023-01-01T00:00:00Z',
    }),
    ['ai'],
    [],
  );

  app = new Hono();
  registerSearch(app, { db });
});

afterEach(() => { vi.restoreAllMocks(); db.close(); });

describe('GET /api/search', () => {
  it('returns SearchResponse on happy path with facets and snippets', async () => {
    const res = await app.request('/api/search?q=Monte');
    expect(res.status).toBe(200);
    const data = (await res.json()) as SearchResponse;
    expect(data.query).toBe('Monte');
    expect(data.hits.length).toBeGreaterThan(0);
    expect(data.total).toBe(data.hits.length);
    expect(data.facets.type.note).toBeGreaterThan(0);
    // facets.tags should include ai (from mcts + older-monte)
    expect(data.facets.tags.ai ?? 0).toBeGreaterThan(0);
    // hits should include mcts but not priv/unlist-monte
    const slugs = data.hits.map((h) => h.slug);
    expect(slugs).toContain('mcts');
    expect(slugs).not.toContain('priv');
    expect(slugs).not.toContain('unlist-monte');
    // snippets — at least body has <mark>
    const someMark = data.hits.some((h) =>
      h.snippets.some((s) => s.includes('<mark>')),
    );
    expect(someMark).toBe(true);
  });

  it('filters by tags', async () => {
    const res = await app.request('/api/search?q=monte&tags=ai');
    expect(res.status).toBe(200);
    const data = (await res.json()) as SearchResponse;
    const slugs = data.hits.map((h) => h.slug);
    expect(slugs).toContain('mcts');
    expect(slugs).toContain('older-monte');
    expect(slugs).not.toContain('pasta');
  });

  it('counts public hits by section alongside the original tag/type facets and filters either section', async () => {
    new NoteRepo(db).upsert(makeNote({ slug: 'manual', title: 'Monte guide', source_path: 'Doc/guide.md' }), ['manual'], []);
    const query = async (extra: string) => (await app.request('/api/search?q=monte' + extra)).json();
    const mixed = await query('');
    expect(mixed.facets).toEqual({
      type: { post: 0, note: 3, tag: 0, media: 0 }, tags: { ai: 2, algorithms: 1, manual: 1 },
      section: { docs: 1, posts: 2 },
    });
    const docs = await query('&section=docs');
    expect(docs.hits).toMatchObject([{ slug: 'manual', section: 'docs' }]);
    expect(docs.facets).toMatchObject({ section: { docs: 1, posts: 0 }, tags: { manual: 1 }, type: { note: 1 } });
    const posts = await query('&section=posts');
    expect(posts.hits.map((h: SearchHit) => h.slug).sort()).toEqual(['mcts', 'older-monte']);
    expect(posts.facets.section).toEqual({ docs: 0, posts: 2 });
    expect((await query('&section=unknown')).facets).toEqual(mixed.facets);
    expect((await (await app.request('/api/search?section=docs')).json()).facets.section).toEqual({ docs: 0, posts: 0 });
  });

  it('forwards section, honors an explicit hit section and paginates URL-derived matches on older repositories', async () => {
    const post: SearchHit = { type: 'note', slug: 'post', title: '', snippets: [], score: 1 };
    const rows = [
      ...Array.from({ length: 102 }, (_, i) => ({ ...post, slug: 'post-' + i })),
      { ...post, slug: 'explicit', section: 'docs' as const, url: '/posts/legacy.html' },
      { ...post, slug: 'inferred', url: '/ja/docs/inferred.html' },
    ];
    const search = vi.spyOn(NoteRepo.prototype, 'searchFTS').mockImplementation((_q, opts = {}) =>
      rows.slice(opts.offset ?? 0, (opts.offset ?? 0) + (opts.limit ?? 30)));
    const res = await app.request('/api/search?q=guide&section=docs&offset=1&limit=1');
    expect(await res.json()).toMatchObject({ hits: [{ slug: 'inferred', section: 'docs' }], total: 1,
      facets: { section: { docs: 1, posts: 0 } } });
    expect(search).toHaveBeenCalledWith('guide', expect.objectContaining({ section: 'docs', visibility: ['public'] }));
  });

  it('filters by from/to date', async () => {
    const res = await app.request('/api/search?q=monte&from=2024-01-01T00:00:00Z');
    const data = (await res.json()) as SearchResponse;
    const slugs = data.hits.map((h) => h.slug);
    expect(slugs).toContain('mcts');
    expect(slugs).not.toContain('older-monte');
  });

  it('returns empty hits for empty q', async () => {
    const res = await app.request('/api/search?q=');
    expect(res.status).toBe(200);
    const data = (await res.json()) as SearchResponse;
    expect(data.hits).toEqual([]);
    expect(data.total).toBe(0);
    expect(data.facets.type.note).toBe(0);
  });

  it('respects limit and offset', async () => {
    const res = await app.request('/api/search?q=monte&limit=1');
    const data = (await res.json()) as SearchResponse;
    expect(data.hits.length).toBe(1);
  });

  it('clamps limit to 100', async () => {
    const res = await app.request('/api/search?q=monte&limit=500');
    expect(res.status).toBe(200);
  });
});

describe('GET /api/search/suggest', () => {
  it('returns title prefix matches', async () => {
    const res = await app.request('/api/search/suggest?q=mont');
    expect(res.status).toBe(200);
    const data = (await res.json()) as string[];
    expect(Array.isArray(data)).toBe(true);
    expect(data.some((t) => t.toLowerCase().includes('monte'))).toBe(true);
  });

  it('returns [] for empty q', async () => {
    const res = await app.request('/api/search/suggest?q=');
    const data = (await res.json()) as string[];
    expect(data).toEqual([]);
  });

  it('respects limit param', async () => {
    const res = await app.request('/api/search/suggest?q=mont&limit=1');
    const data = (await res.json()) as string[];
    expect(data.length).toBeLessThanOrEqual(1);
  });
});
