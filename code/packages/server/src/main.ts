import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, type ServerType } from '@hono/node-server';
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { serveStatic } from '@hono/node-server/serve-static';
import { openDb, MediaRepo } from '@opennote/db';
import { startWatcher, syncAll } from '@opennote/sync';
import { renderSite } from '@opennote/web-public';
import { loadConfig } from './config.js';
import { buildApp } from './routes.js';
import { EventBus } from './events.js';
import { startScheduler } from './scheduler.js';
import { startAnalyticsRollup } from './cron/analytics-rollup.js';
import { startDigestScheduler } from './cron/digest-scheduler.js';
import { BackupRunner } from './backup-runner.js';
import { createMediaStoreFromEnv, LocalMediaStore } from './media-store.js';
import { MediaRefExtractor } from './media-ref-extractor.js';
import { FnsSupervisor, defaultFnsCliDir, defaultFnsConfigOutPath } from './fns-supervisor.js';
import { SyncDiagnosticsBuffer } from './routes/sync-meta.js';
import { loadFeaturesYaml } from './routes/settings.js';
import { applyRuntimeConfig } from './runtime-config.js';
import { securityHeaders } from './security-headers.js';
import { registerPublicRedirects } from './public-redirects.js';
import { rewriteAdminRequestPath } from './admin-static.js';
import { registerPublicStatic } from './public-static.js';
import { createShutdownHandler, runStartupSync, stopRuntime } from './startup.js';
import type { PromoGame } from '@opennote/core';
import { PlatformGamesFeed, platformGamesForLocale } from './platform-games.js';

/**
 * 找 web-admin 的构建产物。优先级：
 * 1. OPENNOTE_ADMIN_DIST 环境变量
 * 2. 同 monorepo 下 packages/web-admin/dist（开发时）
 * 3. 用户 vault 下 .opennote/admin（部署时建议放这里）
 */
function resolveAdminDist(): string | null {
  const env = process.env.OPENNOTE_ADMIN_DIST;
  if (env) {
    const p = resolve(env);
    return existsSync(p) ? p : null;
  }
  // __dirname 在 ESM 下不存在，从 import.meta.url 推
  const here = dirname(fileURLToPath(import.meta.url));
  // dev: <repo>/code/packages/server/src/main.ts → ../../web-admin/dist
  // prod: <repo>/code/packages/server/dist/main.js → ../../web-admin/dist
  const candidates = [
    resolve(here, '../../web-admin/dist'),
    resolve(here, '../web-admin/dist'),
    resolve(process.cwd(), '.opennote/admin'),
  ];
  for (const p of candidates) if (existsSync(p)) return p;
  return null;
}

function closeServer(server: ServerType): Promise<void> {
  return new Promise((resolveClose, rejectClose) => {
    server.close((error?: Error) => {
      if (error) {
        rejectClose(error);
        return;
      }
      resolveClose();
    });
  });
}

async function main(): Promise<void> {
  const cfgPath = process.env.OPENNOTE_CONFIG ?? './config.yaml';
  const config = await loadConfig(cfgPath);

  const cfgDir = dirname(resolve(cfgPath));
  const resolveCfg = (p: string) => (p.startsWith('/') ? p : resolve(cfgDir, p));

  const vault = resolveCfg(config.paths.vault);
  const dbPath = resolveCfg(config.paths.db);
  const out = resolveCfg(config.paths.out);
  await mkdir(vault, { recursive: true });
  await mkdir(dirname(dbPath), { recursive: true });
  await mkdir(out, { recursive: true });

  const db = openDb(dbPath);
  const bus = new EventBus();

  const log = (level: string, msg: string, meta?: unknown): void =>
    console.log(JSON.stringify({ ts: new Date().toISOString(), level, event: msg, ...(meta as object | undefined) }));

  // WS-G4 — media + backup wiring
  const dataDir = resolveCfg('./data');
  const mediaDir = resolveCfg(process.env.OPENNOTE_MEDIA_DIR ?? './data/media');
  await mkdir(dataDir, { recursive: true });
  await mkdir(mediaDir, { recursive: true });

  const mediaStore = createMediaStoreFromEnv({
    localRoot: mediaDir,
    urlPrefix: '/static/media',
  });
  const mediaRefExtractor = new MediaRefExtractor({
    repo: new MediaRepo(db),
    prefixes: [
      '/static/media',
      // Obsidian 附件管线产出的 URL,跟 admin 上传走的 /static/media 同一个 media_refs 表
      '/_attachments',
      ...(mediaStore instanceof LocalMediaStore ? [] : []),
    ],
  });
  const backupRunner = new BackupRunner({
    db, bus, vaultDir: vault, dbPath, outDir: resolve(dataDir, 'backups'),
  });

  const syncDiagnostics = new SyncDiagnosticsBuffer();

  // 文章页左栏「平台游戏推荐」— 读当前 config.platform_games,未开启时 get() 直接返回 []
  const feeds = new Map<string, PlatformGamesFeed>();
  function feed(key: string) {
    let item = feeds.get(key);
    if (item) return item;
    item = new PlatformGamesFeed({
      getSettings: () => platformGamesForLocale(config, key),
      cacheFile: resolve(dataDir, key ? 'platform-games-' + key + '.json' : 'platform-games-cache.json'),
      log,
    });
    item.start({ onChange: requestWatchRender });
    feeds.set(key, item);
    return item;
  }
  let renders = Promise.resolve();
  const renderPublic = (): Promise<void> => {
    const render = async () => {
      const games: Record<string, PromoGame[]> = {};
      const keys = config.i18n ? Object.keys(config.i18n.locales).filter((k) => !config.i18n!.locales[k]!.external_origin) : [''];
      for (const [key, oldFeed] of feeds) {
        if (!keys.includes(key)) { oldFeed.stop(); feeds.delete(key); }
      }
      for (const key of keys) games[key] = await feed(key).get();
      await renderSite({ db, out, config: { ...config, paths: { ...config.paths, vault } }, platformGamesByLocale: games });
    };
    const task = renders.then(render);
    renders = task.catch(() => {});
    return task;
  };

  const triggerSync = async (opts?: { forceAll?: boolean }): Promise<void> => {
    // Reload render-facing settings while keeping boot-time paths stable.
    const freshConfig = await loadConfig(cfgPath).catch(() => null);
    const features = await loadFeaturesYaml().catch(() => null);
    if (freshConfig) {
      applyRuntimeConfig(config, freshConfig, features);
    } else if (features) {
      applyRuntimeConfig(config, config, features);
    }
    await syncAll({
      vault, db, out, config,
      onLog: (lvl, m, meta) => log(lvl, m, meta),
      onEvent: (e) => bus.emit(e),
      onNoteRendered: mediaRefExtractor.hook,
      onDiagnostics: (d) => syncDiagnostics.record(d),
      // exactOptionalPropertyTypes:不能显式传 undefined,只在为 true 时才注入字段
      ...(opts?.forceAll ? { forceAll: true } : {}),
    });
    await renderPublic();
  };

  // 合并短时间内的增量/全量变更事件,避免每次 FNS 推送新文章后还需要手工点「同步」
  let watchRenderTimer: ReturnType<typeof setTimeout> | null = null;
  let watchRenderRunning = false;
  let watchRenderQueued = false;
  const drainWatchRender = async (): Promise<void> => {
    if (watchRenderRunning) return;
    watchRenderRunning = true;
    try {
      while (watchRenderQueued) {
        watchRenderQueued = false;
        await renderPublic().catch((error: unknown) => {
          log('error', 'watch.render.failed', {
            message: error instanceof Error ? error.message : String(error),
          });
        });
      }
    } finally {
      watchRenderRunning = false;
    }
  };
  const requestWatchRender = (): void => {
    watchRenderQueued = true;
    if (watchRenderTimer) clearTimeout(watchRenderTimer);
    watchRenderTimer = setTimeout(() => {
      watchRenderTimer = null;
      void drainWatchRender();
    }, 300);
  };

  const startupSynced = await runStartupSync(triggerSync, log);
  const watcher = startWatcher({
    vault, db, out, config,
    skipInitialSync: startupSynced,
    onLog: (lvl, m, meta) => log(lvl, m, meta),
    onEvent: (e) => {
      bus.emit(e);
      if (
        e.kind === 'sync.completed' ||
        e.kind === 'note.published' ||
        e.kind === 'note.updated' ||
        e.kind === 'note.unpublished'
      ) {
        requestWatchRender();
      }
    },
    onNoteRendered: mediaRefExtractor.hook,
  });

  startScheduler(db, bus, triggerSync);
  startAnalyticsRollup({ db, log });
  const digestScheduler = startDigestScheduler({ db, config, vaultDir: vault, log });

  // FastNoteSync supervisor — 从 fns-config.yaml 启动 Python fns_cli 子进程
  const fnsSupervisor = new FnsSupervisor({
    vaultDir: vault,
    configOutPath: defaultFnsConfigOutPath(),
    cliDir: defaultFnsCliDir(),
    bus,
    log,
  });
  void fnsSupervisor.start();

  const api = buildApp({
    db, config, bus, triggerSync,
    renderSite: renderPublic,
    dataDir, vaultDir: vault, dbPath,
    backupRunner, mediaStore,
    syncDiagnostics,
  });

  const root = new Hono();
  root.use('*', logger());
  root.use('*', securityHeaders());
  registerPublicRedirects(root, { db, config });
  root.route('/', api);

  const adminDist = resolveAdminDist();
  if (adminDist) {
    log('info', 'admin.dist.found', { path: adminDist });
    root.use('/admin/*', serveStatic({
      root: adminDist,
      rewriteRequestPath: rewriteAdminRequestPath,
    }));
    // SPA fallback：/admin 直接命中 index.html
    root.get('/admin', (c) => c.redirect('/admin/'));
  } else {
    log('warn', 'admin.dist.missing', { hint: 'pnpm --filter @opennote/web-admin build' });
  }

  registerPublicStatic(root, out, config);

  const port = Number(process.env.PORT ?? 3000);
  console.log(`opennote v0.5 → http://localhost:${port}`);
  if (adminDist) console.log(`         admin → http://localhost:${port}/admin/`);
  const server = serve({ fetch: root.fetch, port });
  const shutdown = createShutdownHandler({
    log,
    stopRuntime: () => stopRuntime({
      stopBackground: async () => {
        if (watchRenderTimer) {
          clearTimeout(watchRenderTimer);
          watchRenderTimer = null;
        }
        for (const item of feeds.values()) item.stop();
        digestScheduler.stop();
        await watcher.stop();
        await fnsSupervisor.stop();
      },
      closeServer: () => closeServer(server),
      log,
    }),
  });
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
