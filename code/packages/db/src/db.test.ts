import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDb } from './db.js';
import { runMigrations } from './migrate.js';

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

describe('migration 014', () => {
  it('backfills a populated v13 database without changing its keys, related rows or FTS results', () => {
    const db = openDb(':memory:');
    try {
      // Recreate the v13 shape, including its real FTS triggers and foreign keys.
      db.exec(`
        DROP INDEX idx_notes_lang_visibility;
        DROP INDEX idx_notes_translation_key;
        ALTER TABLE notes DROP COLUMN lang;
        ALTER TABLE notes DROP COLUMN url_slug;
        ALTER TABLE notes DROP COLUMN translation_key;
        DELETE FROM schema_migrations WHERE version = 14;
        INSERT INTO notes (slug,title,body_html,body_text,visibility,source_path,created_at,updated_at,hash)
          VALUES ('old-id','Existing','<p>Indexed</p>','Indexed','public','Doc/Guide.md','2020','2020','original');
        INSERT INTO tags VALUES ('old-id','legacy');
        INSERT INTO short_links (short_id,slug,created_at) VALUES ('abcde','old-id','2020');
        INSERT INTO comments (slug,author,body,created_at) VALUES ('old-id','Reader','Comment','2020');
      `);
      runMigrations(db);
      runMigrations(db);
      expect(db.prepare('SELECT slug, lang, url_slug, translation_key, hash FROM notes').get()).toEqual({
        slug: 'old-id', lang: 'zh-CN', url_slug: 'old-id', translation_key: 'old-id', hash: 'original',
      });
      expect(db.prepare('SELECT tag, short_id, body FROM tags JOIN short_links USING(slug) JOIN comments USING(slug)').get())
        .toEqual({ tag: 'legacy', short_id: 'abcde', body: 'Comment' });
      expect(db.prepare("SELECT slug FROM notes_fts WHERE notes_fts MATCH 'Indexed'").pluck().get()).toBe('old-id');
      expect(db.prepare("SELECT name FROM pragma_index_info('idx_notes_lang_visibility')").pluck().all()).toEqual(['lang', 'visibility']);
      expect(db.prepare("SELECT name FROM pragma_index_info('idx_notes_translation_key')").pluck().all()).toEqual(['translation_key']);
    } finally { db.close(); }
  });
});
