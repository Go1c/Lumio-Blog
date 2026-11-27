import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openDb } from '@opennote/db';
import * as renderMod from './render.js';
import { syncAll } from './pipeline.js';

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
