import { queryLocale, type SiteConfig } from '@opennote/core';
/**
 * WS-G2 — Search API
 *
 * Endpoints:
 * - GET /api/search?q=&type=&section=&from=&to=&tags=&limit=&offset= → SearchResponse
 * - GET /api/search/suggest?q=&limit= → string[]
 *
 * 都是 public,无需鉴权。
 */
import type { Hono } from 'hono';
import type { Database } from 'better-sqlite3';
import { NoteRepo } from '@opennote/db';
import type { SearchHit, SearchResponse, SearchType } from '@opennote/core';

export interface SearchDeps {
  db: Database;
  config?: SiteConfig;
}

const VALID_TYPES: SearchType[] = ['post', 'note', 'tag', 'media'];
type Section = 'docs' | 'posts';
type RepoHit = SearchHit & { section?: Section };
type SearchOptions = NonNullable<Parameters<NoteRepo['searchFTS']>[1]> & {
  section?: Section;
  limit: number;
  offset: number;
};

function withSection(hit: RepoHit) {
  const section: Section = hit.section ?? (hit.url?.includes('/docs/') ? 'docs' : 'posts');
  return { ...hit, section };
}

function searchPage(repo: NoteRepo, q: string, opts: SearchOptions) {
  const page: RepoHit[] = repo.searchFTS(q, opts);
  const matches = (rows: RepoHit[]) => rows.map(withSection).filter((h) => !opts.section || h.section === opts.section);
  // Older repositories paginate the mixed feed. Apply the requested offset to section matches.
  if (opts.section && page.some((hit) => !hit.section) && (opts.offset || page.length === opts.limit)) {
    const found: ReturnType<typeof withSection>[] = [];
    const batchSize = 100;
    for (let offset = 0; found.length < opts.offset + opts.limit; offset += batchSize) {
      const batch = repo.searchFTS(q, { ...opts, offset, limit: batchSize });
      found.push(...matches(batch));
      if (batch.length < batchSize) break;
    }
    return found.slice(opts.offset, opts.offset + opts.limit);
  }
  return matches(page);
}

export function register(app: Hono, deps: SearchDeps): void {
  const repo = new NoteRepo(deps.db);

  app.get('/api/search', (c) => {
    const locale = queryLocale(deps.config, c.req.query('lang'), c.req.query('prefix'));
    if (!locale) return c.json({ error: { code: 'unknown_locale' } }, 400);
    const q = (c.req.query('q') ?? '').trim();
    const limit = clampInt(c.req.query('limit'), 30, 1, 100);
    const offset = clampInt(c.req.query('offset'), 0, 0, 10_000);
    const typeRaw = c.req.query('type');
    const sectionRaw = c.req.query('section');
    const section = sectionRaw === 'docs' || sectionRaw === 'posts' ? sectionRaw : undefined;
    const fromDate = c.req.query('from');
    const toDate = c.req.query('to');
    const tagsRaw = c.req.query('tags');

    const type =
      typeRaw && VALID_TYPES.includes(typeRaw as SearchType)
        ? (typeRaw as SearchType)
        : undefined;

    const tags = tagsRaw
      ? tagsRaw.split(',').map((t) => t.trim()).filter((t) => t.length > 0)
      : undefined;

    const hits = !q ? [] : searchPage(repo, q, {
      ...(locale.lang && { lang: locale.lang }),
      ...(locale.config && { config: locale.config }),
      ...(type !== undefined ? { type } : {}),
      ...(section ? { section } : {}),
      ...(tags !== undefined ? { tags } : {}),
      ...(fromDate !== undefined ? { fromDate } : {}),
      ...(toDate !== undefined ? { toDate } : {}),
      limit,
      offset,
      visibility: ['public'], // 公开端点只返回 public
    });

    // facets — 简单从 hits 内统计
    const typeFacet: Record<SearchType, number> = {
      post: 0,
      note: 0,
      tag: 0,
      media: 0,
    };
    const tagFacet: Record<string, number> = {};
    const sectionFacet = { docs: 0, posts: 0 };
    for (const h of hits) {
      sectionFacet[h.section]++;
      typeFacet[h.type] = (typeFacet[h.type] ?? 0) + 1;
      for (const t of h.tags ?? []) {
        tagFacet[t] = (tagFacet[t] ?? 0) + 1;
      }
    }

    const facets = { type: typeFacet, tags: tagFacet, section: sectionFacet };
    const resp: SearchResponse = {
      query: q,
      total: hits.length,
      hits,
      facets,
    };
    return c.json(resp);
  });

  app.get('/api/search/suggest', (c) => {
    const locale = queryLocale(deps.config, c.req.query('lang'), c.req.query('prefix'));
    if (!locale) return c.json({ error: { code: 'unknown_locale' } }, 400);
    const q = (c.req.query('q') ?? '').trim();
    const limit = clampInt(c.req.query('limit'), 10, 1, 50);
    if (!q) return c.json([]);
    return c.json(repo.searchSuggest(q, limit, locale.lang));
  });
}

function clampInt(raw: string | undefined, def: number, min: number, max: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}
