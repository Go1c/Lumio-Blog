import Database from 'better-sqlite3';
import type { Database as DB } from 'better-sqlite3';
import { runMigrations } from './migrate.js';

export type DbHandle = DB;

const WAL_SIZE_LIMIT_BYTES = 8 * 1024 * 1024; // 8 MiB

export function checkpointWal(db: DbHandle): void {
  try {
    db.pragma('wal_checkpoint(TRUNCATE)');
  } catch {
    // ignore on read-only, :memory:, or transient SQLITE_BUSY
  }
}

export function openDb(path: string): DbHandle {
  const db = new Database(path);
  db.pragma('journal_mode = WAL');
  db.pragma(`journal_size_limit = ${WAL_SIZE_LIMIT_BYTES}`);
  db.pragma('foreign_keys = ON');
  db.pragma('synchronous = NORMAL');
  runMigrations(db);
  checkpointWal(db);
  return db;
}
