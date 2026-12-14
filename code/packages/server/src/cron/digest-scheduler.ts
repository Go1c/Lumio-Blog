import type { Database } from 'better-sqlite3';
import type { SiteConfig } from '@opennote/core';
import { dispatchDigest, hasConfiguredDigestChannels, type DigestDeps } from '../digest-notifier.js';

export interface DigestScheduleConfig {
  readonly enabled: boolean;
  readonly schedule: string;
  readonly hour: number;
  readonly minute: number;
  readonly timezone: string;
}

export interface DigestRunRecord {
  run_date: string;
  ran_at: string;
  items_count: number;
  ok: number;
}

export interface DigestSchedulerDeps extends DigestDeps {
  schedule?: string;
  timezone?: string;
  windowMinutes?: number;
  now?: () => Date;
  log?: (level: string, msg: string, meta?: Record<string, unknown>) => void;
}

const ONE_MIN = 60_000;
const MAX_LOOKBACK_MS = 72 * 3600_000;

export function parseDigestSchedule(
  rawSchedule?: string,
  rawTimezone?: string,
  siteTimezone?: string,
): DigestScheduleConfig {
  const scheduleInput = (rawSchedule ?? process.env.DIGEST_SCHEDULE ?? '18:00').trim();
  const tzCandidate = (rawTimezone ?? process.env.DIGEST_TZ ?? siteTimezone ?? 'Asia/Shanghai').trim() || 'Asia/Shanghai';
  let timezone = tzCandidate;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone }).format(new Date());
  } catch {
    timezone = 'Asia/Shanghai';
  }
  if (/^(?:off|false|0|disabled|none)$/i.test(scheduleInput)) {
    return { enabled: false, schedule: 'off', hour: 18, minute: 0, timezone };
  }
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(scheduleInput);
  if (!match) {
    return { enabled: true, schedule: '18:00', hour: 18, minute: 0, timezone };
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const schedule = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  return { enabled: true, schedule, hour, minute, timezone };
}

export function ensureDigestRunsTable(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS digest_schedule_runs (
      run_date TEXT PRIMARY KEY,
      ran_at TEXT NOT NULL,
      items_count INTEGER NOT NULL,
      ok INTEGER NOT NULL
    );
  `);
}

export function getLastDigestRun(db: Database): DigestRunRecord | null {
  ensureDigestRunsTable(db);
  return (
    db
      .prepare<[], DigestRunRecord>(
        'SELECT run_date, ran_at, items_count, ok FROM digest_schedule_runs ORDER BY ran_at DESC LIMIT 1',
      )
      .get() ?? null
  );
}

export function localClockParts(date: Date, timeZone: string): { dateKey: string; hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const hour = Number(pick('hour')) % 24;
  const minute = Number(pick('minute'));
  return {
    dateKey: `${pick('year')}-${pick('month')}-${pick('day')}`,
    hour,
    minute,
  };
}

/**
 * Built-in daily digest scheduler.
 * - Defaults to 18:00 Asia/Shanghai (override via `DIGEST_SCHEDULE=08:00` or `off`, `DIGEST_TZ=Asia/Shanghai`).
 * - Fires once per day inside `[scheduledMinute, scheduledMinute + windowMinutes)` so restarts
 *   and late deploys never blast off-schedule notifications.
 * - Persists daily runs in SQLite `digest_schedule_runs` and stays completely silent when no
 *   delivery channel is configured or no new items exist.
 */
export function startDigestScheduler(deps: DigestSchedulerDeps): { stop: () => void; tick: () => Promise<boolean> } {
  const cfg = parseDigestSchedule(deps.schedule, deps.timezone, deps.config.site.timezone);
  const windowMinutes = Math.max(1, Math.min(deps.windowMinutes ?? 15, 60));
  const nowFn = deps.now ?? (() => new Date());
  const log =
    deps.log ??
    ((level, msg, meta) =>
      console.log(JSON.stringify({ ts: new Date().toISOString(), level, event: msg, ...(meta ?? {}) })));

  ensureDigestRunsTable(deps.db);
  let running = false;

  const tick = async (): Promise<boolean> => {
    if (!cfg.enabled || running) return false;
    if (!hasConfiguredDigestChannels(deps.db)) return false;

    const now = nowFn();
    const { dateKey, hour, minute } = localClockParts(now, cfg.timezone);
    const nowMinutes = hour * 60 + minute;
    const targetMinutes = cfg.hour * 60 + cfg.minute;
    if (nowMinutes < targetMinutes || nowMinutes >= targetMinutes + windowMinutes) return false;

    const existing = deps.db
      .prepare<[string], { run_date: string }>('SELECT run_date FROM digest_schedule_runs WHERE run_date = ?')
      .get(dateKey);
    if (existing) return false;

    running = true;
    try {
      const lastRun = getLastDigestRun(deps.db);
      const fallbackSince = now.getTime() - 86_400_000;
      const lastTs = lastRun ? Date.parse(lastRun.ran_at) : NaN;
      const sinceMs =
        Number.isFinite(lastTs) && lastTs < now.getTime()
          ? Math.max(lastTs, now.getTime() - MAX_LOOKBACK_MS)
          : fallbackSince;
      const sinceIso = new Date(sinceMs).toISOString();

      const result = await dispatchDigest(deps, { since: sinceIso });
      deps.db
        .prepare(
          'INSERT OR REPLACE INTO digest_schedule_runs (run_date, ran_at, items_count, ok) VALUES (?, ?, ?, ?)',
        )
        .run(dateKey, now.toISOString(), result.items.length, result.ok ? 1 : 0);

      log(result.ok ? 'info' : 'warn', 'digest.schedule.completed', {
        date: dateKey,
        schedule: cfg.schedule,
        timezone: cfg.timezone,
        items: result.items.length,
        subscribers: result.subscriberCount,
        ok: result.ok,
        email: result.email,
        bots: result.bots,
      });
      return true;
    } catch (error) {
      log('error', 'digest.schedule.failed', {
        date: dateKey,
        message: error instanceof Error ? error.message : String(error),
      });
      return false;
    } finally {
      running = false;
    }
  };

  if (!cfg.enabled) {
    return { stop: () => {}, tick };
  }

  const timer = setInterval(() => {
    void tick();
  }, ONE_MIN);
  if (typeof timer.unref === 'function') timer.unref();
  void tick();

  return {
    stop: () => clearInterval(timer),
    tick,
  };
}

export function digestScheduleSummary(db: Database, config: SiteConfig): DigestScheduleConfig & { lastRun: DigestRunRecord | null } {
  return {
    ...parseDigestSchedule(undefined, undefined, config.site.timezone),
    lastRun: getLastDigestRun(db),
  };
}
