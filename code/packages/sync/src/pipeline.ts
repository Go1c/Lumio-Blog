import { join, relative, dirname } from 'node:path';
import {
  type LinkEdge,
  type NormalizedNote,
  type SiteConfig,
  VAULT_DEFAULT_LANG,
  publicSlug,
  type NoteRow,
  type NoteKind,
  type SyncEvent,
  type SyncStats,
  generateUniqueShortId,
  nowIso,
  slugify,
} from '@opennote/core';
import { NoteRepo, ShortLinkRepo, type DbHandle } from '@opennote/db';
import {
  buildVaultIndex,
  walkVault,
  type VaultAsset,
  type VaultNoteRef,
} from '@opennote/obsidian';
import { parseFile } from './parse.js';
import { normalize } from './normalize.js';
import { applyPublicationOverrides } from './publication-state.js';
import { createRenderContext, renderNote, type RenderContext } from './render.js';

/** 一次同步收集到的、可被外部 inspect 的结构化诊断信息。 */
export interface SyncDiagnostics {
  /** 扫到 .md 文件总数 */
  files_scanned: number;
  /** parse 失败被丢弃的文件 */
  parse_failed: { source_path: string; message: string }[];
  /** normalize 出 warning 的文件(不影响入库) */
  normalize_warnings: { source_path: string; message: string }[];
  /** desiredSlug 撞车,被改写成了 finalSlug 的文件 */
  slug_conflicts: { source_path: string; desired: string; final: string }[];
  /** processNote 阶段抛错的文件 */
  process_failed: { source_path: string; slug: string; message: string }[];
  /** vault 删了所以从 db 摘掉的旧 slug */
  removed_slugs: string[];
}

/** 渲染完每篇笔记后,可外部插入的钩子(WS-G4 用于扫 media ref) */
export interface PostRenderHook {
  /** slug + 渲染好的 body_html → 由实现去解析 url 并写 media_refs */
  (slug: string, bodyHtml: string): void | Promise<void>;
}

export interface SyncOptions {
  vault: string;
  config?: Pick<SiteConfig, 'i18n'>;
  db: DbHandle;
  /** 静态产物输出目录 — Obsidian 资源会被复制到 <out>/_attachments/ */
  out: string;
  onEvent?: (e: SyncEvent) => void;
  onLog?: (level: 'info' | 'warn' | 'error', msg: string, meta?: unknown) => void;
  /** 每篇笔记 render 完之后调用一次。失败不影响主流程,只 warn。 */
  onNoteRendered?: PostRenderHook;
  /** 全量同步结束后,把诊断信息回吐(用于 /api/admin/sync/diagnostics)。 */
  onDiagnostics?: (diag: SyncDiagnostics) => void;
  /** 强制重处理所有笔记,忽略 hash 缓存。用于默认值变更后的全量刷新。 */
  forceAll?: boolean;
}

/** 单文件处理用的上下文。slug 解析表是 db 全量映射 + 本批新增的合并。 */
interface ProcessCtx {
  noteRepo: NoteRepo;
  shortRepo: ShortLinkRepo;
  /** vault 索引 + 资源 pipeline,渲染所有笔记共用 */
  render: RenderContext;
  db: DbHandle;
  onEvent?: SyncOptions['onEvent'];
  onLog?: SyncOptions['onLog'];
  onNoteRendered?: SyncOptions['onNoteRendered'];
}

/**
 * 把一份 parsed 笔记 normalize → render → 写库。返回是否真的改变了行（hash diff）。
 * 写库时按 hash 跳过 no-op。
 */
async function processNote(
  parsed: ReturnType<typeof normalize>['note'],
  ctx: ProcessCtx,
  existing?: NoteRow,
): Promise<{ changed: boolean; isNew: boolean; row: NoteRow; rawTargets: string[] }> {
  const isNew = !existing;
  const changed = !existing || existing.slug !== parsed.slug || existing.hash !== parsed.hash || existing.source_path !== parsed.source_path ||
    existing.lang !== parsed.lang || existing.url_slug !== parsed.url_slug || existing.translation_key !== parsed.translation_key;
  if (!changed) {
    return { changed: false, isNew: false, row: existing, rawTargets: [] };
  }

  const kind: NoteKind = parsed.kind ?? 'markdown';
  const rendered = await renderNote(
    { kind, body: parsed.body, source_path: parsed.source_path },
    ctx.render,
  );
  const html = rendered.html;
  const text = rendered.text;
  const links = rendered.links;
  // canvas / html 走自己的 word_count(基于渲染后的 plain text)
  let wordCount = parsed.word_count;
  let readingMinutes = parsed.reading_minutes;
  if (kind !== 'markdown' && text) {
    const cjk = (text.match(/[一-鿿]/g) ?? []).length;
    const ascii = text.replace(/[一-鿿]/g, ' ').match(/\b\w+\b/g) ?? [];
    wordCount = cjk + ascii.length;
    readingMinutes = Math.max(1, Math.round(wordCount / 300));
  }

  // 短链：分配/复用
  const publication = applyPublicationOverrides(parsed, existing);

  let shortId = parsed.short_id;
  if (!shortId) {
    const active = ctx.shortRepo.getActive(parsed.slug);
    if (active) {
      shortId = active.short_id;
    } else if (publication.visibility === 'link-only' || publication.visibility === 'unlisted') {
      shortId = generateUniqueShortId((id) => ctx.shortRepo.exists(id));
      ctx.shortRepo.create({
        short_id: shortId,
        slug: parsed.slug,
        created_at: nowIso(),
        tombstoned_at: null,
      });
    }
  }

  const summary = parsed.frontmatter.summary ?? autoSummary(text);
  const cover = (parsed.frontmatter.cover as string | undefined) ?? null;
  const media = optionalString(parsed.frontmatter.media);
  const mediaTitle = optionalString(parsed.frontmatter.media_title);

  const row: NoteRow = {
    slug: parsed.slug,
    lang: parsed.lang ?? VAULT_DEFAULT_LANG,
    url_slug: parsed.url_slug ?? parsed.slug,
    translation_key: parsed.translation_key ?? parsed.url_slug ?? parsed.slug,
    title: parsed.title,
    summary,
    body_html: html,
    body_text: text,
    kind,
    visibility: publication.visibility,
    searchable: publication.searchable ? 1 : 0,
    seo_indexable: publication.seo_indexable ? 1 : 0,
    rss_includable: publication.rss_includable ? 1 : 0,
    featured_on_home: publication.featured_on_home ? 1 : 0,
    short_id: shortId,
    source_path: parsed.source_path,
    created_at: existing?.created_at ?? (parsed.frontmatter.created_at as string) ?? nowIso(),
    updated_at: nowIso(),
    published_at:
      (parsed.frontmatter.published_at as string | undefined) ??
      existing?.published_at ??
      (publication.visibility === 'public' ? nowIso() : null),
    scheduled_at: (parsed.frontmatter.scheduled_at as string | undefined) ?? null,
    word_count: wordCount,
    reading_minutes: readingMinutes,
    cover,
    media,
    media_title: mediaTitle,
    hash: parsed.hash,
  };

  if (changed) {
    const linkRows: LinkEdge[] = links.map((l) => ({
      src_slug: parsed.slug,
      dst_slug: l.resolved,
      raw_target: l.raw,
    }));
    ctx.db.transaction(() => {
      const old = ctx.noteRepo.getBySourcePath(row.source_path);
      if (old && old.slug !== row.slug) ctx.noteRepo.delete(old.slug);
      ctx.noteRepo.upsert(row, parsed.tags, linkRows);
    })();

    // WS-G4 hook:扫 body_html 提取 media URL 并写 media_refs
    if (ctx.onNoteRendered) {
      try {
        await ctx.onNoteRendered(parsed.slug, html);
      } catch (e) {
        ctx.onLog?.('warn', 'post.render.hook.failed', {
          slug: parsed.slug,
          err: (e as Error).message,
        });
      }
    }
  }

  return { changed, isNew, row, rawTargets: links.map((l) => l.raw) };
}

/** Allocate stable database keys and public URLs independently. Existing mainland
 * keys belong to short links, comments and analytics even if the public URL changes. */
function allocateIdentities(
  notes: NormalizedNote[], bySource: ReadonlyMap<string, NoteRow>, retained: NoteRow[], diag: SyncDiagnostics,
): void {
  const usedKeys = new Set(retained.map((row) => row.slug));
  const usedUrls = new Set(retained.map((row) => row.lang + '/' + publicSlug(row)));
  const rootKeys = new Map<string, string>();
  const assigned = new Set<NormalizedNote>();
  const parent = (path: string) => slugify(dirname(path).split('/').pop() ?? '');
  function claim(n: NormalizedNote, key: string, url: string) {
    if (key !== n.slug) diag.slug_conflicts.push({ source_path: n.source_path, desired: n.slug, final: key });
    usedKeys.add(key);
    usedUrls.add(n.lang + '/' + url);
    n.slug = key;
    n.url_slug = url;
    n.translation_key = n.frontmatter.translation_key ?? url;
    assigned.add(n);
  }

  for (const n of notes) {
    const old = bySource.get(n.source_path);
    if (!old || old.lang !== n.lang) continue;
    const mainland = n.lang === VAULT_DEFAULT_LANG;
    if (mainland) rootKeys.set(n.source_path, old.slug);
    const previous = publicSlug(old);
    const desired = n.url_slug!;
    const suffix = previous.slice(desired.length);
    const previousCollision = previous === parent(n.source_path) + '-' + desired ||
      (previous.startsWith(desired) && /^-\d+$/.test(suffix));
    // A collision winner and its siblings keep their URLs across ordinary edits.
    if (previous === desired || previousCollision || (mainland && !n.frontmatter.url_slug && n.slug !== old.slug)) {
      claim(n, old.slug, previous);
    }
  }
  for (const key of rootKeys.values()) usedKeys.add(key);
  // A cold build uses the same tie-break on both sites regardless of directory enumeration order.
  const pending = notes.filter((n) => !assigned.has(n)).sort((a, b) =>
    Number(b.lang === VAULT_DEFAULT_LANG) - Number(a.lang === VAULT_DEFAULT_LANG) ||
    (a.source_path < b.source_path ? -1 : a.source_path > b.source_path ? 1 : 0));
  for (const n of pending) {
    const locked = rootKeys.get(n.source_path);
    const prefix = n.lang === VAULT_DEFAULT_LANG ? '' : n.lang + '--';
    const desired = n.url_slug!;
    const folder = parent(n.source_path);
    let url = desired;
    let key = locked ?? n.slug;
    for (let i = 2; (!locked && usedKeys.has(key)) || usedUrls.has(n.lang + '/' + url); i++) {
      url = i === 2 && folder ? folder + '-' + desired : desired + '-' + i;
      key = locked ?? (prefix + url);
    }
    claim(n, key, url);
  }
}

/** Only note targets and transclusions are language-scoped. Attachments are shared. */
function renderContext(
  opts: SyncOptions, notes: VaultNoteRef[], assets: VaultAsset[],
  mappings: Map<string, Pick<NoteRow, 'slug' | 'lang'> & { url_slug?: string | null }>, lang: string,
): RenderContext {
  const local = notes.flatMap((ref) => {
    const note = mappings.get(ref.source_path);
    if (!note || note.lang !== lang) return [];
    const item: VaultNoteRef = { ...ref, slug: note.slug };
    if (note.url_slug) item.url_slug = note.url_slug;
    return [item];
  });
  return createRenderContext({
    index: buildVaultIndex(local, assets), vaultRoot: opts.vault, outRoot: opts.out,
  });
}

/**
 * 全量重建：扫 vault 所有 .md。v0.6 起仅作初次启动 / 手动触发的兜底，
 * 日常变更走 syncOne / syncRemove。
 *
 * v0.7 起加入 slug 冲突解析:不同 source_path 撞同一个 slug 不再静默
 * 互相覆盖,而是后到的用 "父目录-原slug" / "原slug-2" 之类避让。
 * 已经入库的 (slug, source_path) 对会被锁定 → 老链接不破。
 */
export async function syncAll(opts: SyncOptions): Promise<SyncStats> {
  const start = Date.now();
  opts.onEvent?.({ kind: 'sync.started' });

  const stats: SyncStats = { added: 0, modified: 0, removed: 0, failed: 0, duration_ms: 0 };
  const diag: SyncDiagnostics = {
    files_scanned: 0,
    parse_failed: [],
    normalize_warnings: [],
    slug_conflicts: [],
    process_failed: [],
    removed_slugs: [],
  };

  const noteRepo = new NoteRepo(opts.db);
  const shortRepo = new ShortLinkRepo(opts.db);

  // 一次走 vault,产出 索引 + 文件列表(.md/.canvas/.html + 附件)
  const { notes: vaultNotes, assets: vaultAssets } = await walkVault(opts.vault);
  diag.files_scanned = vaultNotes.length;
  const seenSlugs = new Set<string>();

  // 先 parse + normalize 全部，建本批 slug 表
  const parsedAll: ReturnType<typeof normalize>['note'][] = [];
  for (const ref of vaultNotes) {
    const abs = join(opts.vault, ref.source_path);
    const { note, error } = await parseFile(abs, ref.source_path);
    if (error) {
      stats.failed++;
      diag.parse_failed.push(error);
      opts.onLog?.('error', 'parse.failed', error);
      continue;
    }
    if (!note) continue;
    const { note: normalized, warnings } = normalize(note, opts.config?.i18n);
    for (const w of warnings) {
      diag.normalize_warnings.push(w);
      opts.onLog?.('warn', 'normalize.warning', w);
    }
    parsedAll.push(normalized);
  }

  // Reserve established identities first, including slugs assigned to old CN collisions.
  const dbExisting = noteRepo.listAll();
  const existing = new Map(dbExisting.map((n) => [n.slug, n]));
  const bySource = new Map(dbExisting.map((n) => [n.source_path, n]));
  for (const { source_path } of diag.parse_failed) {
    const previous = bySource.get(source_path);
    if (previous) seenSlugs.add(previous.slug);
  }
  allocateIdentities(parsedAll, bySource, [...seenSlugs].map((key) => existing.get(key)!), diag);

  const mappings = new Map(parsedAll.map((n) => [n.source_path, n]));
  const changedLanguages = new Set<string>();
  for (const n of [...dbExisting, ...parsedAll]) {
    const old = bySource.get(n.source_path);
    const next = mappings.get(n.source_path);
    const oldUrl = old ? publicSlug(old) : undefined;
    const nextUrl = next ? publicSlug(next) : undefined;
    if (old?.slug !== next?.slug || oldUrl !== nextUrl || old?.lang !== next?.lang) changedLanguages.add(n.lang!);
  }
  const contexts = new Map<string, RenderContext>();

  for (const n of parsedAll) {
    seenSlugs.add(n.slug);
    try {
      const ex = bySource.get(n.source_path) ?? existing.get(n.slug);
      const lang = n.lang!;
      let render = contexts.get(lang);
      if (!render) {
        render = renderContext(opts, vaultNotes, vaultAssets, mappings, lang);
        contexts.set(lang, render);
      }
      const ctx = { ...opts, render, noteRepo, shortRepo };
      const existingArg = ((opts.forceAll || changedLanguages.has(lang)) && ex) ? { ...ex, hash: '__force__' } : ex;
      const { changed, isNew, row } = await processNote(n, ctx, existingArg);
      if (!changed) continue;
      if (isNew) {
        stats.added++;
        opts.onEvent?.({ kind: 'note.published', slug: n.slug, visibility: row.visibility });
      } else {
        stats.modified++;
        opts.onEvent?.({ kind: 'note.updated', slug: n.slug });
      }
    } catch (e) {
      const old = bySource.get(n.source_path);
      if (old) seenSlugs.add(old.slug);
      stats.failed++;
      diag.process_failed.push({
        source_path: n.source_path,
        slug: n.slug,
        message: (e as Error).message,
      });
      opts.onLog?.('error', 'process.failed', { slug: n.slug, err: (e as Error).message });
    }
  }

  // 删 vault 里没了的笔记
  for (const [slug] of existing) {
    if (!seenSlugs.has(slug)) {
      noteRepo.delete(slug);
      stats.removed++;
      diag.removed_slugs.push(slug);
      opts.onEvent?.({ kind: 'note.unpublished', slug, reason: 'source removed' });
    }
  }

  stats.duration_ms = Date.now() - start;
  opts.onEvent?.({ kind: 'sync.completed', stats });
  opts.onLog?.('info', 'sync.completed', stats);
  opts.onDiagnostics?.(diag);
  return stats;
}

/** Ordinary edits render one note. Identity changes reconcile the vault so inbound
 * wikilinks, collisions and renames use exactly the same rules as a cold sync. */
export async function syncOne(absPath: string, opts: SyncOptions): Promise<void> {
  const source = relative(opts.vault, absPath);
  if (source.startsWith('..') || !/\.(md|markdown|canvas|html?)$/i.test(source)) return;
  const repo = new NoteRepo(opts.db);
  const { note, error } = await parseFile(absPath, source);
  if (!note) { opts.onLog?.('error', 'parse.failed', error); return; }
  const { note: n, warnings } = normalize(note, opts.config?.i18n);
  for (const warning of warnings) opts.onLog?.('warn', 'normalize.warning', warning);
  const old = repo.getBySourcePath(source);
  if (!old || old.slug !== n.slug || old.lang !== n.lang || old.url_slug !== n.url_slug) {
    await syncAll(opts);
    return;
  }
  if (old.hash === n.hash && !opts.forceAll) return;
  const { notes, assets } = await walkVault(opts.vault);
  const mappings = new Map(repo.allSourceMappings().map((row) => [row.source_path, row]));
  const render = renderContext(opts, notes, assets, mappings, n.lang!);
  await processNote(n, { ...opts, render, noteRepo: repo, shortRepo: new ShortLinkRepo(opts.db) },
    opts.forceAll ? { ...old, hash: '__force__' } : old);
  opts.onEvent?.({ kind: 'note.updated', slug: n.slug });
}

/** 增量：单文件删。按 source_path 找 slug，删掉，发事件。 */
export function syncRemove(absPath: string, opts: SyncOptions): void {
  const sourcePath = relative(opts.vault, absPath);
  if (sourcePath.startsWith('..')) return;
  const noteRepo = new NoteRepo(opts.db);
  const row = noteRepo.getBySourcePath(sourcePath);
  if (!row) return;
  noteRepo.delete(row.slug);
  opts.onEvent?.({ kind: 'note.unpublished', slug: row.slug, reason: 'source removed' });
}

/**
 * 自动摘要:取首段(\n\n 之前)的首句,最多 140 字。
 * 比起裸 slice(0, 200) 更像一段 tagline,而不是被腰斩的正文。
 */
function autoSummary(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  const firstPara = text.split(/\n\s*\n/)[0]?.replace(/\s+/g, ' ').trim() ?? cleaned;
  const sentenceMatch = firstPara.match(/^[\s\S]*?[。！？!?.](?:["'”’」』)\]]*)/);
  let candidate = (sentenceMatch ? sentenceMatch[0] : firstPara).trim();
  if (candidate.length > 140) candidate = candidate.slice(0, 140).trim() + '…';
  return candidate;
}

/** frontmatter 里的可选字符串:非字符串或空白都当作没填。 */
function optionalString(v: unknown): string | null {
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}
