import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NoteRepo, openDb } from '@opennote/db';
import * as renderMod from './render.js';
import { syncAll, syncOne } from './pipeline.js';

let tmp: string | null = null;

afterEach(() => {
  vi.restoreAllMocks();
  if (tmp) {
    rmSync(tmp, { recursive: true, force: true });
    tmp = null;
  }
});

describe('syncAll hash short-circuit', () => {
  it('skips renderNote when note hash is unchanged and re-renders when forceAll is true', async () => {
    tmp = mkdtempSync(join(tmpdir(), 'opennote-sync-'));
    const vault = join(tmp, 'vault');
    const out = join(tmp, 'out');
    const db = openDb(join(tmp, 'index.db'));

    // create vault with one markdown note
    const { mkdirSync } = await import('node:fs');
    mkdirSync(vault, { recursive: true });
    writeFileSync(
      join(vault, 'hello.md'),
      '---\ntitle: Hello\nslug: hello\nvisibility: public\n---\n\nBody content.\n',
    );

    const renderSpy = vi.spyOn(renderMod, 'renderNote');

    const first = await syncAll({ vault, db, out });
    expect(first.added).toBe(1);
    expect(renderSpy).toHaveBeenCalledTimes(1);

    // Second sync with unchanged file should NOT call renderNote at all
    renderSpy.mockClear();
    const second = await syncAll({ vault, db, out });
    expect(second.added).toBe(0);
    expect(second.modified).toBe(0);
    expect(renderSpy).toHaveBeenCalledTimes(0);

    // forceAll bypasses hash short-circuit
    renderSpy.mockClear();
    const forced = await syncAll({ vault, db, out, forceAll: true });
    expect(forced.modified).toBe(1);
    expect(renderSpy).toHaveBeenCalledTimes(1);

    db.close();
  });
});

describe('reconciling identities and inbound links', () => {
  it('preserves a mainland identity and scopes renames, moves, deletes and malformed edits by language', async () => {
    const { mkdir, rename, unlink, writeFile } = await import('node:fs/promises');
    tmp = mkdtempSync(join(tmpdir(), 'opennote-translations-'));
    const vault = join(tmp, 'vault');
    const db = openDb(':memory:');
    const opts = { db, vault, out: join(tmp, 'out') };
    const repo = new NoteRepo(db);
    const raw = (slug: string, body: string) => '---\nslug: ' + slug + '\nvisibility: public\n---\n' + body;
    try {
      for (const folder of ['Posts', 'en/Posts', 'ja/Doc']) await mkdir(join(vault, folder), { recursive: true });
      const cn = join(vault, 'Posts/Sample.md');
      const en = join(vault, 'en/Posts/Sample.md');
      const ref = join(vault, 'en/Posts/Ref.md');
      await writeFile(cn, raw('sample', 'Mainland.'));
      await writeFile(en, raw('en--sample', 'English.'));
      await writeFile(ref, raw('ref', 'See [[Sample]].'));
      await syncAll(opts);
      expect(repo.getBySourcePath('en/Posts/Sample.md')).toMatchObject({ slug: 'en--sample', url_slug: 'sample' });
      db.prepare("INSERT INTO short_links (short_id,slug,created_at) VALUES ('abcde','sample','2020')").run();
      db.prepare("INSERT INTO comments (slug,author,body,created_at) VALUES ('sample','Reader','Comment','2020')").run();
      await writeFile(en, raw('renamed', 'Edited.'));
      await syncOne(en, opts);
      expect(repo.getBySlug('en--sample')).toBeUndefined();
      expect(repo.outlinks('en--ref').map((l) => l.dst_slug)).toEqual(['en--renamed']);
      await writeFile(en, '---\nlang: [\n---\n');
      expect((await syncAll(opts)).failed).toBe(1);
      expect(repo.getBySlug('en--renamed')?.url_slug).toBe('renamed');
      await writeFile(en, raw('renamed', 'Recoverable.'));
      const moved = join(vault, 'ja/Doc/Sample.md');
      await rename(en, moved);
      await syncOne(moved, opts);
      expect(repo.getBySlug('en--renamed')).toBeUndefined();
      expect(repo.getBySlug('ja--renamed')?.lang).toBe('ja');
      expect(repo.outlinks('en--ref')).toEqual([{ dst_slug: null, title: null }]);
      expect(repo.getBySlug('en--ref')?.body_html).not.toContain('/posts/sample.html');
      await rename(cn, join(vault, 'Posts/Moved.md'));
      await unlink(moved);
      await syncAll(opts);
      expect(repo.getBySlug('ja--renamed')).toBeUndefined();
      expect(repo.getBySlug('sample')?.source_path).toBe('Posts/Moved.md');
      expect(db.prepare('SELECT short_id,body FROM short_links JOIN comments USING(slug) WHERE tombstoned_at IS NULL').get())
        .toEqual({ short_id: 'abcde', body: 'Comment' });
      expect((await syncAll(opts)).modified).toBe(0);
    } finally { db.close(); }
  });
});
