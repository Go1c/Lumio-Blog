import { unavailableShortLink } from '@opennote/web-public';
import { Hono, type Context, type MiddlewareHandler, type Next } from 'hono';
import { streamSSE } from 'hono/streaming';
import type { Database } from 'better-sqlite3';
import { resolve } from 'node:path';
import { NoteRepo, ShortLinkRepo, SubscribersRepo } from '@opennote/db';
import { forLocale, generateUniqueShortId, localePath, notePath, queryLocale } from '@opennote/core';
import type { FnsSettings, SiteConfig, SyncEvent, Visibility } from '@opennote/core';
import { AuthService, clearSessionCookie, setSessionCookie, getSessionToken } from './auth.js';
import {
  hasValidUnlockCookie,
  hashShortLinkPassword,
  passwordChallengeHtml,
  setUnlockCookie,
  verifyShortLinkPassword,
} from './short-link-password.js';
import { TokenService, requireToken } from './tokens.js';
import { WebhookService } from './webhooks.js';
import { AuditLog } from './audit.js';
import type { EventBus } from './events.js';
import { loadFnsYaml, register as registerSettings } from './routes/settings.js';
import { register as registerSearch } from './routes/search.js';
import { register as registerGraph } from './routes/graph.js';
import { register as registerAnalytics } from './routes/analytics.js';
import * as mediaRoutes from './routes/media.js';
import * as backupRoutes from './routes/backup.js';
import * as ogRoutes from './routes/og.js';
import * as newsletterRoutes from './routes/newsletter.js';
import { register as registerWebhooksAdmin } from './routes/webhooks-admin.js';
import { register as registerTags } from './routes/tags.js';
import { register as registerComments } from './routes/comments.js';
import { register as registerSubscribers } from './routes/subscribers.js';
import {
  buildFolderTree,
  EMPTY_DIAGNOSTICS,
  type SyncDiagnosticsBuffer,
} from './routes/sync-meta.js';
import { createMediaStoreFromEnv, LocalMediaStore, type MediaStore } from './media-store.js';
import type { BackupRunner } from './backup-runner.js';
import { LoginRateLimiter, requestIp } from './login-rate-limit.js';
import { dispatchDigest, getDigestChannelStatus } from './digest-notifier.js';
import { digestScheduleSummary } from './cron/digest-scheduler.js';
import { deleteQqBotGroup, listAllQqBotGroups, registerQqBotWebhook, upsertQqBotGroup } from './qq-bot.js';

export interface RouteDeps {
  db: Database;
  config: SiteConfig;
  bus: EventBus;
  triggerSync: (opts?: { forceAll?: boolean }) => Promise<void>;
  // Optional — main.ts may wire these for full functionality
  vaultDir?: string;
  dbPath?: string;
  dataDir?: string;
  backupRunner?: BackupRunner;
  mediaStore?: MediaStore;
  /** main.ts 注入,用来回吐 syncAll 的诊断给 /api/admin/sync/diagnostics */
  syncDiagnostics?: SyncDiagnosticsBuffer;
  /** DB-only metadata changes only need static regeneration, not a vault rescan. */
  renderSite?: () => Promise<void>;
}

export function buildApp(deps: RouteDeps): Hono {
  const app = new Hono();
  const noteRepo = new NoteRepo(deps.db);
  const shortRepo = new ShortLinkRepo(deps.db);
  const auth = new AuthService(deps.db);
  const tokens = new TokenService(deps.db);
  const hooks = new WebhookService(deps.db);
  const audit = new AuditLog(deps.db);
  const loginLimiter = new LoginRateLimiter();
  const requestStaticRefresh = createStaticRefreshScheduler(deps);

  // 把每个事件投到 webhooks
  deps.bus.subscribe((e) => { void hooks.deliver(e); });

  // ---------- 公开 API ----------
  app.get('/api/health', (c) => {
    const counts = noteRepo.countByVisibility();
    return c.json({
      ok: true,
      note_count: counts.public + counts.unlisted + counts['link-only'] + counts.private,
      visibility_counts: counts,
    });
  });

  app.get('/api/posts', (c) => {
    const limit = Math.min(Number(c.req.query('limit') ?? 50), 200);
    const offset = Number(c.req.query('offset') ?? 0);
    const locale = queryLocale(deps.config, c.req.query('lang'), c.req.query('prefix'));
    if (!locale) return c.json({ error: { code: 'unknown_locale' } }, 400);
    const rows = noteRepo.listPublic(limit, offset, locale.lang);
    return c.json({
      posts: rows.map((r) => ({
        url: localePath(locale.config, notePath(r, locale.config)),
        slug: r.slug,
        title: r.title,
        summary: r.summary,
        published_at: r.published_at,
        reading_minutes: r.reading_minutes,
      })),
    });
  });

  app.get('/api/posts/:slug', (c) => {
    const slug = c.req.param('slug');
    const row = noteRepo.getBySlug(slug);
    if (!row) return c.json({ error: { code: 'not_found' } }, 404);
    if (row.visibility === 'private') return c.json({ error: { code: 'not_found' } }, 404);
    return c.json({ post: row });
  });

  // /api/search is registered by registerSearch (WS-G2) below — provides FTS5 + facets

  app.get('/n/:short_id', async (c) => {
    const sid = c.req.param('short_id');
    return handleShortLinkVisit(c, sid);
  });

  // Password challenge submission — same URL, POST form-encoded.
  app.post('/n/:short_id', async (c) => {
    const sid = c.req.param('short_id');
    const link = shortRepo.getByShortId(sid);
    if (!link || link.tombstoned_at) {
      return c.html(unavailableShortLink(deps.config), 404);
    }
    if (!link.password_hash) {
      // No password — just behave like GET.
      return handleShortLinkVisit(c, sid);
    }
    let password = '';
    try {
      const form = await c.req.formData();
      password = (form.get('password') as string | null) ?? '';
    } catch {
      password = '';
    }
    const ok = await verifyShortLinkPassword(password, link.password_hash);
    if (!ok) {
      return c.html(passwordChallengeHtml({ shortId: sid, language: shortLinkLocale(noteRepo.getByShortId(sid)?.lang)?.site.language ?? deps.config.site.language ?? 'zh-CN', invalid: true }), 401);
    }
    setUnlockCookie(c, sid, link.password_hash);
    return handleShortLinkVisit(c, sid);
  });

  function shortLinkLocale(lang?: string): SiteConfig | undefined {
    if (!deps.config.i18n) return deps.config;
    const match = Object.entries(deps.config.i18n.locales)
      .find(([, cfg]) => !cfg.external_origin && cfg.content_lang === lang);
    return match ? forLocale(deps.config, match[0]) : undefined;
  }

  async function handleShortLinkVisit(c: Context, sid: string): Promise<Response> {
    const link = shortRepo.getByShortId(sid);
    if (!link || link.tombstoned_at) {
      return c.html(unavailableShortLink(deps.config), 404);
    }
    const row = noteRepo.getByShortId(sid);
    if (!row) {
      return c.html(unavailableShortLink(deps.config), 404);
    }
    const destination = shortLinkLocale(row.lang);
    if (!destination) return c.notFound();
    if (link.password_hash) {
      if (!hasValidUnlockCookie(c, sid, link.password_hash)) {
        // Render challenge — do NOT count as access until unlocked.
        return c.html(passwordChallengeHtml({ shortId: sid, language: destination.site.language ?? 'zh-CN' }), 401);
      }
    }
    // Unlocked (or no password) → record hit and redirect.
    try {
      shortRepo.recordAccess(sid);
    } catch {
      // counter is best-effort; don't block redirect.
    }
    return c.redirect(localePath(destination, notePath(row, destination)), 302);
  }

  // ---------- Auth ----------
  app.post('/api/auth/login', async (c) => {
    const ip = requestIp((name) => c.req.header(name));
    const currentLimit = loginLimiter.check(ip);
    if (currentLimit.limited) {
      c.header('Retry-After', String(Math.ceil(currentLimit.retryAfterMs / 1000)));
      audit.write({ actor: 'anon', action: 'auth.login.rate_limited', ip });
      return c.json({ error: { code: 'rate_limited' } }, 429);
    }
    const { password } = await c.req.json<{ password: string }>().catch(() => ({ password: '' }));
    if (!auth.verifyPassword(password ?? '')) {
      const limit = loginLimiter.recordFailure(ip);
      audit.write({ actor: 'anon', action: 'auth.login.failed', ip });
      if (limit.limited) c.header('Retry-After', String(Math.ceil(limit.retryAfterMs / 1000)));
      return c.json({ error: { code: 'unauthorized' } }, 401);
    }
    loginLimiter.recordSuccess(ip);
    const token = auth.createSession();
    setSessionCookie(c, token);
    audit.write({ actor: 'owner', action: 'auth.login.ok', ip });
    return c.json({ ok: true });
  });

  app.post('/api/auth/logout', (c) => {
    const token = getSessionToken(c);
    if (token) {
      auth.revokeSession(token);
      audit.write({ actor: 'owner', action: 'auth.logout' });
    }
    clearSessionCookie(c);
    return c.json({ ok: true });
  });

  app.get('/api/auth/me', (c) => {
    const token = getSessionToken(c);
    if (token && auth.isValidSession(token)) {
      return c.json({ authenticated: true, subject: 'owner' });
    }
    return c.json({ authenticated: false });
  });

  // ---------- 通用 actor middleware ----------
  // 接受 cookie session 或 bearer token；把 actor 信息塞到 ctx
  function actorMw(minScope: 'read' | 'write' | 'admin'): MiddlewareHandler {
    return async (c: Context, next: Next) => {
      const cookie = getSessionToken(c);
      if (cookie && auth.isValidSession(cookie)) {
        c.set('actor', 'owner');
        return next();
      }
      // 退化为 bearer
      return requireToken(tokens, minScope)(c, async () => {
        c.set('actor', `token:${c.get('tokenScope')}`);
        await next();
      });
    };
  }

  // ---------- Admin (cookie 或 bearer admin) ----------
  const admin = new Hono();
  admin.use('*', actorMw('admin'));

  admin.get('/digest/status', (c) => {
    return c.json({
      channels: getDigestChannelStatus(deps.db),
      schedule: digestScheduleSummary(deps.db, deps.config),
    });
  });

  admin.post('/digest/qq-groups', async (c) => {
    const body = (await c.req.json().catch(() => null)) as { group_openid?: unknown } | null;
    const openid = typeof body?.group_openid === 'string' ? body.group_openid.trim() : '';
    if (!openid || openid.length > 128 || /\s/.test(openid)) {
      return c.json({ error: { code: 'validation_failed', field: 'group_openid' } }, 400);
    }
    upsertQqBotGroup(deps.db, openid, 'admin.manual');
    audit.write({ actor: c.get('actor'), action: 'digest.qq_group.add', target: openid });
    return c.json({ ok: true, groups: listAllQqBotGroups(deps.db) });
  });

  admin.delete('/digest/qq-groups/:openid', (c) => {
    const openid = decodeURIComponent(c.req.param('openid')).trim();
    if (!openid) return c.json({ error: { code: 'validation_failed' } }, 400);
    deleteQqBotGroup(deps.db, openid);
    audit.write({ actor: c.get('actor'), action: 'digest.qq_group.delete', target: openid });
    return c.json({ ok: true, groups: listAllQqBotGroups(deps.db) });
  });

  admin.post('/digest/send', async (c) => {
    const raw = await c.req.text();
    let body: { dryRun?: unknown; since?: unknown; includeAllWikiUpdates?: unknown };
    try {
      body = raw === '' ? {} : JSON.parse(raw);
    } catch {
      return c.json({ error: { code: 'validation_failed' } }, 400);
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)
      || Object.keys(body).some((k) => !['dryRun', 'since', 'includeAllWikiUpdates'].includes(k))
      || (body.dryRun !== undefined && typeof body.dryRun !== 'boolean')
      || (body.includeAllWikiUpdates !== undefined && typeof body.includeAllWikiUpdates !== 'boolean')
      || (body.since !== undefined && (typeof body.since !== 'string' || !Number.isFinite(Date.parse(body.since))))) {
      return c.json({ error: { code: 'validation_failed' } }, 400);
    }
    const result = await dispatchDigest(deps, {
      ...(body.dryRun !== undefined && { dryRun: body.dryRun }),
      ...(body.since !== undefined && { since: body.since }),
      ...(body.includeAllWikiUpdates !== undefined && { includeAllWikiUpdates: body.includeAllWikiUpdates }),
    });
    if ('ok' in result) {
      audit.write({ actor: c.get('actor'), action: 'digest.send',
        diff: JSON.stringify({ items: result.items.length, subscribers: result.subscriberCount, ok: result.ok }) });
      if (!result.ok) return c.json(result, 502);
    }
    return c.json(result);
  });

  admin.post('/auth/password', async (c) => {
    const body = await c.req
      .json<{ current_password?: string; new_password?: string }>()
      .catch((): { current_password?: string; new_password?: string } => ({}));
    const currentPassword = body.current_password ?? '';
    const newPassword = body.new_password ?? '';

    if (!auth.verifyPassword(currentPassword)) {
      audit.write({
        actor: c.get('actor') ?? 'owner',
        action: 'auth.password.change.failed',
        ip: requestIp((name) => c.req.header(name)),
      });
      return c.json(
        { error: { code: 'unauthorized', field: 'current_password', message: '当前密码不正确' } },
        401,
      );
    }
    if (newPassword.length < 8 || newPassword.length > 256) {
      return c.json(
        { error: { code: 'validation_failed', field: 'new_password', message: '新密码长度需在 8-256' } },
        400,
      );
    }

    auth.setPassword(newPassword);
    const token = getSessionToken(c);
    if (token) auth.revokeOtherSessions(token);
    audit.write({
      actor: c.get('actor') ?? 'owner',
      action: 'auth.password.change',
      ip: requestIp((name) => c.req.header(name)),
    });
    return c.json({ ok: true, has_stored_password: auth.hasStoredPassword() });
  });

  admin.get('/notes', (c) => {
    const rows = noteRepo.listSummaries();
    return c.json({
      notes: rows.map((r) => ({
        slug: r.slug, title: r.title,
        visibility: r.visibility, searchable: !!r.searchable,
        short_id: r.short_id, updated_at: r.updated_at, word_count: r.word_count,
        source_path: r.source_path,
      })),
    });
  });

  // 必须在 /notes/:slug 之前,否则 'tree' 会被当 slug
  admin.get('/notes/tree', (c) => {
    const path = c.req.query('path') ?? '';
    return c.json(buildFolderTree(noteRepo, path));
  });

  admin.get('/sync/diagnostics', (c) => {
    const last = deps.syncDiagnostics?.snapshot();
    if (!last) return c.json({ at: null, diag: EMPTY_DIAGNOSTICS });
    return c.json(last);
  });

  admin.get('/notes/:slug', (c) => {
    const slug = c.req.param('slug');
    const note = noteRepo.getBySlug(slug);
    if (!note) return c.json({ error: { code: 'not_found' } }, 404);
    let short_link: {
      short_id: string;
      has_password: boolean;
      access_count: number;
      last_accessed_at: string | null;
    } | null = null;
    if (note.short_id) {
      const link = shortRepo.getByShortId(note.short_id);
      if (link && !link.tombstoned_at) {
        short_link = {
          short_id: link.short_id,
          has_password: !!link.password_hash,
          access_count: link.access_count ?? 0,
          last_accessed_at: link.last_accessed_at ?? null,
        };
      }
    }
    return c.json({
      note: { ...note, tags: noteRepo.tagsForSlug(slug) },
      backlinks: noteRepo.backlinks(slug),
      outlinks: noteRepo.outlinks(slug),
      short_link,
    });
  });

  admin.delete('/notes/:slug', (c) => {
    const slug = c.req.param('slug');
    const note = noteRepo.getBySlug(slug);
    if (!note) return c.json({ error: { code: 'not_found' } }, 404);
    noteRepo.delete(slug);
    audit.write({ actor: c.get('actor') ?? 'owner', action: 'note.delete', target: slug });
    deps.bus.emit({ kind: 'note.unpublished', slug, reason: 'admin.delete' });
    requestStaticRefresh('note.delete');
    return c.json({ ok: true });
  });

  admin.patch('/notes/:slug/meta', async (c) => {
    return patchMeta(c);
  });

  // 仪表盘:统计/列出 N 天未访问的活跃短链。
  admin.get('/short-links/idle', (c) => {
    const days = Math.max(1, Math.min(Number(c.req.query('days') ?? 30), 365));
    const count = shortRepo.countIdle(days);
    const items = shortRepo.listIdle(days, 20).map((s) => ({
      short_id: s.short_id,
      slug: s.slug,
      created_at: s.created_at,
      last_accessed_at: s.last_accessed_at ?? null,
    }));
    return c.json({ count, days, items });
  });

  // 生成或旋转短链 — 同步立即落库,不再依赖下一次 sync
  // POST body { rotate?: boolean } 控制行为(默认 false = 仅在没有时生成)
  admin.post('/notes/:slug/short-link', async (c) => {
    const slug = c.req.param('slug');
    const note = noteRepo.getBySlug(slug);
    if (!note) return c.json({ error: { code: 'not_found' } }, 404);

    let rotate = false;
    try {
      const j = (await c.req.json().catch(() => null)) as { rotate?: boolean } | null;
      if (j && j.rotate === true) rotate = true;
    } catch {
      // ignore — 无 body 也允许
    }

    const existing = shortRepo.getActive(slug);
    if (existing && !rotate) {
      // 已经有了,且不要求旋转 — 直接返回
      return c.json({ ok: true, short_id: existing.short_id, rotated: false });
    }
    if (existing) shortRepo.tombstone(existing.short_id);

    const newId = generateUniqueShortId((id) => shortRepo.exists(id));
    shortRepo.create({
      short_id: newId,
      slug,
      created_at: new Date().toISOString(),
      tombstoned_at: null,
    });
    // 把 notes.short_id 列也更新,这样前台/后台读 NoteRow 立刻就能看到
    noteRepo.setShortId(slug, newId);

    audit.write({
      actor: c.get('actor') ?? 'owner',
      action: rotate ? 'shortlink.rotate' : 'shortlink.create',
      target: slug,
      diff: JSON.stringify({ from: existing?.short_id ?? null, to: newId }),
    });
    // DB 已经立即更新;后台合并重渲染静态页即可,不需要重扫 vault。
    requestStaticRefresh('shortlink.create');
    return c.json({ ok: true, short_id: newId, rotated: rotate && !!existing });
  });

  // 短链元信息(密码状态 + 计数)— 给管理员 UI。
  admin.get('/short-links/:short_id', (c) => {
    const sid = c.req.param('short_id');
    const link = shortRepo.getByShortId(sid);
    if (!link) return c.json({ error: { code: 'not_found' } }, 404);
    return c.json({
      short_id: link.short_id,
      slug: link.slug,
      tombstoned_at: link.tombstoned_at,
      has_password: !!link.password_hash,
      access_count: link.access_count ?? 0,
      last_accessed_at: link.last_accessed_at ?? null,
    });
  });

  // 设置 / 移除短链密码。{ password: string } 设置;{ password: null } 移除。
  admin.post('/short-links/:short_id/password', async (c) => {
    const sid = c.req.param('short_id');
    const link = shortRepo.getByShortId(sid);
    if (!link) return c.json({ error: { code: 'not_found' } }, 404);
    if (link.tombstoned_at) {
      return c.json({ error: { code: 'gone', message: '短链已撤销' } }, 410);
    }
    const body: { password?: string | null } = await c.req
      .json<{ password?: string | null }>()
      .catch(() => ({}));
    if (body.password === null || body.password === undefined || body.password === '') {
      shortRepo.setPasswordHash(sid, null);
      audit.write({
        actor: c.get('actor') ?? 'owner',
        action: 'shortlink.password.clear',
        target: sid,
      });
      return c.json({ ok: true, has_password: false });
    }
    if (typeof body.password !== 'string') {
      return c.json({ error: { code: 'validation_failed', field: 'password' } }, 400);
    }
    if (body.password.length < 4 || body.password.length > 256) {
      return c.json(
        { error: { code: 'validation_failed', field: 'password', message: '密码长度需在 4-256' } },
        400,
      );
    }
    const hash = await hashShortLinkPassword(body.password);
    shortRepo.setPasswordHash(sid, hash);
    audit.write({
      actor: c.get('actor') ?? 'owner',
      action: 'shortlink.password.set',
      target: sid,
    });
    return c.json({ ok: true, has_password: true });
  });

  admin.post('/sync', async (c) => {
    const forceAll = c.req.query('force') === '1' || c.req.query('force') === 'true';
    let fns: FnsSettings;
    try {
      fns = await loadFnsYaml();
    } catch (e) {
      audit.write({
        actor: c.get('actor') ?? 'owner',
        action: 'sync.blocked',
        target: 'fns',
        diff: JSON.stringify({ reason: 'fns_config_load_failed', message: (e as Error).message }),
      });
      return c.json(
        { error: { code: 'fns_config_invalid', message: `FNS 配置读取失败:${(e as Error).message}` } },
        500,
      );
    }
    if (fns?.enabled && fns.last_status !== 'connected') {
      const status = fns.last_status ?? 'unknown';
      audit.write({
        actor: c.get('actor') ?? 'owner',
        action: 'sync.blocked',
        target: 'fns',
        diff: JSON.stringify({ status, last_status_at: fns.last_status_at ?? null }),
      });
      return c.json(
        {
          error: {
            code: 'fns_disconnected',
            message: `FNS 未连接(${status}),无法确认 FastNoteSync 已拉到最新内容。请先在设置里的 FNS 同步重新连接。`,
          },
        },
        409,
      );
    }
    audit.write({ actor: c.get('actor') ?? 'owner', action: forceAll ? 'sync.force' : 'sync.manual' });
    await deps.triggerSync({ forceAll });
    return c.json({ ok: true, forceAll });
  });

  admin.post('/fns/restart', async (c) => {
    const fns = await loadFnsYaml().catch((e) => {
      audit.write({
        actor: c.get('actor') ?? 'owner',
        action: 'fns.restart.failed',
        target: 'fns',
        diff: JSON.stringify({ reason: 'fns_config_load_failed', message: (e as Error).message }),
      });
      return null;
    });
    if (!fns) {
      return c.json({ error: { code: 'fns_config_invalid', message: 'FNS 配置读取失败' } }, 500);
    }
    if (!fns.enabled) {
      return c.json({ error: { code: 'fns_disabled', message: 'FNS 同步未启用' } }, 409);
    }
    if (!fns.api_url || !fns.token) {
      return c.json({ error: { code: 'fns_incomplete', message: 'FNS URL 或 Token 为空' } }, 400);
    }

    audit.write({
      actor: c.get('actor') ?? 'owner',
      action: 'fns.restart',
      target: fns.vault,
      diff: JSON.stringify({ status: fns.last_status ?? 'unknown' }),
    });
    deps.bus.emit({ kind: 'settings.changed', sections: ['fns'] });
    return c.json({ ok: true });
  });

  // Tokens
  admin.get('/tokens', (c) => c.json({ tokens: tokens.list() }));
  admin.post('/tokens', async (c) => {
    const { name, scope, ttl_days } = await c.req.json<{ name: string; scope: 'read' | 'write' | 'admin'; ttl_days?: number }>();
    if (!name || scope !== 'admin') return c.json({ error: { code: 'validation_failed', field: 'scope' } }, 400);
    const r = tokens.create(name, scope, ttl_days ?? 90);
    audit.write({ actor: c.get('actor') ?? 'owner', action: 'token.create', target: String(r.id), diff: JSON.stringify({ name, scope }) });
    return c.json(r);
  });
  admin.delete('/tokens/:id', (c) => {
    const id = Number(c.req.param('id'));
    tokens.revoke(id);
    audit.write({ actor: c.get('actor') ?? 'owner', action: 'token.revoke', target: String(id) });
    return c.json({ ok: true });
  });

  // Webhooks
  admin.get('/webhooks', (c) => c.json({ webhooks: hooks.list() }));
  admin.post('/webhooks', async (c) => {
    const { url, events, secret } = await c.req.json<{ url: string; events?: string[]; secret?: string }>();
    if (!url) return c.json({ error: { code: 'validation_failed' } }, 400);
    const id = hooks.create(url, events ?? [], secret ?? Math.random().toString(36).slice(2));
    audit.write({ actor: c.get('actor') ?? 'owner', action: 'webhook.create', target: String(id), diff: JSON.stringify({ url, events }) });
    return c.json({ id });
  });
  admin.delete('/webhooks/:id', (c) => {
    const id = Number(c.req.param('id'));
    hooks.delete(id);
    audit.write({ actor: c.get('actor') ?? 'owner', action: 'webhook.delete', target: String(id) });
    return c.json({ ok: true });
  });

  admin.get('/audit', (c) => {
    const limit = Math.min(Number(c.req.query('limit') ?? 50), 500);
    return c.json({ entries: audit.recent(limit) });
  });

  // SSE: live event stream
  admin.get('/changes', (c) => {
    return streamSSE(c, async (stream) => {
      let alive = true;
      const unsub = deps.bus.subscribe((e: SyncEvent) => {
        void stream.writeSSE({ event: e.kind, data: JSON.stringify(e) });
      });
      stream.onAbort(() => {
        alive = false;
        unsub();
      });
      try {
        while (alive) {
          await stream.sleep(30_000);
          if (!alive) break;
          await stream.writeSSE({ event: 'ping', data: '{}' });
        }
      } catch {
        // client closed
      } finally {
        unsub();
      }
    });
  });

  app.route('/api/admin', admin);

  // ---------- WS-G register (settings / search / graph / analytics / media / backup / og / newsletter) ----------
  registerSettings(app, deps);
  registerSearch(app, deps);
  registerGraph(app, deps);
  registerAnalytics(app, { db: deps.db });

  const dataDir = deps.dataDir ?? './data';
  const mediaStore = deps.mediaStore ?? createMediaStoreFromEnv({
    localRoot: resolve(dataDir, 'media'),
    urlPrefix: '/static/media',
  });
  mediaRoutes.register(app, {
    db: deps.db,
    store: mediaStore,
    bus: deps.bus,
    ...(deps.vaultDir ? { vaultDir: deps.vaultDir } : {}),
  });
  if (mediaStore instanceof LocalMediaStore) {
    mediaRoutes.registerLocalMediaStatic(app, mediaStore);
  }

  if (deps.backupRunner) {
    backupRoutes.register(app, { db: deps.db, runner: deps.backupRunner });
  }

  ogRoutes.register(app, {
    db: deps.db,
    config: deps.config,
    cacheDir: resolve(dataDir, 'og'),
  });

  // Buttondown 没配 → 把订阅落本地 subscribers 表(避免公开订阅表单 503)
  const subRepo = new SubscribersRepo(deps.db);
  newsletterRoutes.register(app, {
    localFallback: async (email) => subRepo.subscribe({ email: email.trim().toLowerCase(), source: 'newsletter-form' }),
  });

  // 标签 / 评论 / 订阅(本地) / QQ 官方机器人回调
  registerTags(app, { db: deps.db });
  registerComments(app, { db: deps.db });
  registerSubscribers(app, { db: deps.db });
  registerQqBotWebhook(app, { db: deps.db });

  // WS-E:webhooks-admin (deliveries / redeliver) — 必须在 app.route('/api/admin', admin) 之后,
  // 但 Hono 内部 trie 仍能匹配子路径。
  registerWebhooksAdmin(app, deps);

  return app;

  // -------------------------------------------------
  async function patchMeta(c: Context): Promise<Response> {
    const slug = c.req.param('slug');
    if (!slug) return c.json({ error: { code: 'validation_failed', field: 'slug' } }, 400);
    const note = noteRepo.getBySlug(slug);
    if (!note) return c.json({ error: { code: 'not_found' } }, 404);

    interface MetaBody {
      visibility?: string;
      searchable?: boolean;
      seo_indexable?: boolean;
      rss_includable?: boolean;
      featured_on_home?: boolean;
      scheduled_at?: string | null;
    }
    const body: MetaBody = await c.req.json<MetaBody>().catch(() => ({}));
    const allowed: Partial<{
      visibility: Visibility;
      searchable: 0 | 1;
      seo_indexable: 0 | 1;
      rss_includable: 0 | 1;
      featured_on_home: 0 | 1;
      scheduled_at: string | null;
    }> = {};
    const VALID: Visibility[] = ['public', 'unlisted', 'link-only', 'private'];

    if (body.visibility) {
      if (!VALID.includes(body.visibility as Visibility)) {
        return c.json({ error: { code: 'validation_failed', field: 'visibility' } }, 400);
      }
      allowed.visibility = body.visibility as Visibility;
    }
    const effectiveVis = allowed.visibility ?? note.visibility;
    const restricted = effectiveVis === 'link-only' || effectiveVis === 'private';

    const checkFlag = (
      val: boolean | undefined,
      field: 'searchable' | 'seo_indexable' | 'rss_includable' | 'featured_on_home',
    ): Response | null => {
      if (typeof val !== 'boolean') return null;
      if (restricted && val) {
        return c.json(
          { error: { code: 'validation_failed', field, message: `${effectiveVis} 不允许 ${field}=true` } },
          400,
        );
      }
      allowed[field] = val ? 1 : 0;
      return null;
    };
    const errs = [
      checkFlag(body.searchable, 'searchable'),
      checkFlag(body.seo_indexable, 'seo_indexable'),
      checkFlag(body.rss_includable, 'rss_includable'),
      checkFlag(body.featured_on_home, 'featured_on_home'),
    ];
    for (const e of errs) if (e) return e;
    if ('scheduled_at' in body) {
      const sa = body.scheduled_at;
      if (sa !== null && sa !== undefined) {
        const d = new Date(sa);
        if (isNaN(d.getTime())) {
          return c.json({ error: { code: 'validation_failed', field: 'scheduled_at', message: '必须是合法的 ISO 时间字符串' } }, 400);
        }
        allowed.scheduled_at = d.toISOString();
      } else {
        allowed.scheduled_at = null;
      }
    }

    if (Object.keys(allowed).length === 0) {
      return c.json({ error: { code: 'validation_failed', message: 'no fields' } }, 400);
    }

    noteRepo.patchMeta(slug, allowed);
    audit.write({
      actor: c.get('actor') ?? 'owner',
      action: 'note.meta.patch',
      target: slug,
      diff: JSON.stringify(allowed),
    });
    deps.bus.emit({ kind: 'note.updated', slug });

    // 改完可见性 / 索引性等元字段后,静态前台必须重新生成。
    // 这些字段已经落在 DB,只需要合并重渲染,避免每次点击都重扫 vault。
    requestStaticRefresh('note.meta.patch');

    return c.json({ slug, patched: Object.keys(allowed) });
  }
}

declare module 'hono' {
  interface ContextVariableMap {
    actor: string;
  }
}

function createStaticRefreshScheduler(deps: RouteDeps): (reason: string) => void {
  const delayMs = 250;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running = false;
  let queued = false;

  const refresh = deps.renderSite ?? (() => deps.triggerSync());

  const run = async (reason: string): Promise<void> => {
    if (running) return;
    running = true;
    try {
      while (queued) {
        queued = false;
        try {
          await refresh();
        } catch (e) {
          console.warn(`[${reason}] static refresh failed:`, (e as Error).message);
        }
      }
    } finally {
      running = false;
    }
  };

  return (reason: string) => {
    queued = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      void run(reason);
    }, delayMs);
  };
}
