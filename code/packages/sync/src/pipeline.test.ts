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

  it('falls back to same-language frontmatter url_slug/slug for wikilinks while keeping stem priority', async () => {
    const { mkdir, writeFile } = await import('node:fs/promises');
    tmp = mkdtempSync(join(tmpdir(), 'opennote-wikilink-slug-'));
    const vault = join(tmp, 'vault');
    const db = openDb(':memory:');
    const opts = { db, vault, out: join(tmp, 'out') };
    const repo = new NoteRepo(db);
    try {
      for (const folder of ['Doc', 'en/Doc', 'ja/Doc']) await mkdir(join(vault, folder), { recursive: true });
      await writeFile(
        join(vault, 'Doc/02-publishing-guide.md'),
        '---\ntitle: 发布指南\nslug: lumio-publishing-guide\nvisibility: public\n---\nCN guide.\n',
      );
      await writeFile(
        join(vault, 'Doc/01-index.md'),
        '---\ntitle: 索引\nslug: cn-index\nvisibility: public\n---\n参见 [[lumio-publishing-guide|发布指南]]。\n',
      );
      await writeFile(
        join(vault, 'en/Doc/02-publishing-guide.md'),
        '---\ntitle: Publishing Guide\nurl_slug: lumio-publishing-guide\nvisibility: public\n---\nEN guide.\n',
      );
      const enIndex = join(vault, 'en/Doc/01-index.md');
      await writeFile(
        enIndex,
        '---\ntitle: Index\nurl_slug: en-index\nvisibility: public\n---\nSee [[lumio-publishing-guide|Publishing Guide]] and [[stem-priority|Stem]].\n',
      );
      // Stem collision in EN: file stem `stem-priority.md` must beat another note's `url_slug: stem-priority`
      await writeFile(
        join(vault, 'en/Doc/stem-priority.md'),
        '---\ntitle: Stem Target\nurl_slug: stem-target-slug\nvisibility: public\n---\nStem wins.\n',
      );
      await writeFile(
        join(vault, 'en/Doc/99-slug-clash.md'),
        '---\ntitle: Slug Target\nurl_slug: stem-priority\nvisibility: public\n---\nSlug loses to stem.\n',
      );
      // JA has no note with stem or slug `lumio-publishing-guide`, so it must remain unresolved (no cross-lang leak)
      await writeFile(
        join(vault, 'ja/Doc/01-index.md'),
        '---\ntitle: 目次\nurl_slug: ja-index\nvisibility: public\n---\n参照 [[lumio-publishing-guide|公開ガイド]]。\n',
      );

      await syncAll(opts);

      const cnIndexRow = repo.getBySlug('cn-index')!;
      expect(cnIndexRow.body_html).not.toContain('is-unresolved');
      expect(cnIndexRow.body_html).toContain('href="/posts/lumio-publishing-guide.html"');
      expect(repo.outlinks('cn-index').map((l) => l.dst_slug)).toEqual(['lumio-publishing-guide']);

      const enIndexRow = repo.getBySlug('en--en-index')!;
      expect(enIndexRow.body_html).not.toContain('is-unresolved');
      expect(enIndexRow.body_html).toContain('href="/posts/en--lumio-publishing-guide.html"');
      expect(enIndexRow.body_html).toContain('href="/posts/en--stem-target-slug.html"');
      expect(repo.outlinks('en--en-index').map((l) => l.dst_slug)).toEqual([
        'en--lumio-publishing-guide',
        'en--stem-target-slug',
      ]);

      const jaIndexRow = repo.getBySlug('ja--ja-index')!;
      expect(jaIndexRow.body_html).toContain('is-unresolved');
      expect(jaIndexRow.body_html).not.toContain('/posts/lumio-publishing-guide.html');
      expect(jaIndexRow.body_html).not.toContain('/posts/en--lumio-publishing-guide.html');

      // Incremental syncOne must keep resolving url_slug via repo.allSourceMappings()
      await writeFile(
        enIndex,
        '---\ntitle: Index\nurl_slug: en-index\nvisibility: public\n---\nUpdated [[lumio-publishing-guide|Publishing Guide]].\n',
      );
      await syncOne(enIndex, opts);
      const enUpdated = repo.getBySlug('en--en-index')!;
      expect(enUpdated.body_html).not.toContain('is-unresolved');
      expect(enUpdated.body_html).toContain('href="/posts/en--lumio-publishing-guide.html"');
      expect(repo.outlinks('en--en-index').map((l) => l.dst_slug)).toEqual(['en--lumio-publishing-guide']);
    } finally { db.close(); }
  });
});
