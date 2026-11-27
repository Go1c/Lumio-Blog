import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDb } from './db.js';

let tmp: string | null = null;

afterEach(() => {
  if (tmp) {
    rmSync(tmp, { recursive: true, force: true });
    tmp = null;
  }
});

describe('openDb WAL pragmas', () => {
  it('enables WAL mode with an 8 MiB journal_size_limit', () => {
    tmp = mkdtempSync(join(tmpdir(), 'opennote-db-'));
    const db = openDb(join(tmp, 'index.db'));
    try {
      expect(db.pragma('journal_mode', { simple: true })).toBe('wal');
      expect(db.pragma('journal_size_limit', { simple: true })).toBe(8 * 1024 * 1024);
    } finally {
      db.close();
    }
  });
});
