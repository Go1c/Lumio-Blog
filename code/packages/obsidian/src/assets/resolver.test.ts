import { describe, expect, it } from 'vitest';
import { buildVaultIndex } from './walk.js';
import { resolveNoteTarget } from './resolver.js';
import type { VaultNoteRef } from '../types.js';

function noteRef(overrides: Partial<VaultNoteRef> & Pick<VaultNoteRef, 'source_path' | 'stem' | 'slug'>): VaultNoteRef {
  return {
    basename: `${overrides.stem}.md`,
    kind: 'markdown',
    ...overrides,
  };
}

describe('resolveNoteTarget', () => {
  it('falls back to url_slug and slug when source_path and filename stem do not match', () => {
    const guide = noteRef({
      source_path: 'en/Doc/02-publishing-guide.md',
      stem: '02-publishing-guide',
      slug: 'en--lumio-publishing-guide',
      url_slug: 'lumio-publishing-guide',
    });
    const cnGuide = noteRef({
      source_path: 'Doc/03-sdk.md',
      stem: '03-sdk',
      slug: 'lumio-sdk',
    });
    const index = buildVaultIndex([guide, cnGuide], []);

    // Filename stem still resolves normally
    expect(resolveNoteTarget('02-publishing-guide', index)).toBe(guide);
    // Fallback to url_slug (exact + case-insensitive)
    expect(resolveNoteTarget('lumio-publishing-guide', index)).toBe(guide);
    expect(resolveNoteTarget('Lumio-Publishing-Guide', index)).toBe(guide);
    // Fallback to internal slug when url_slug differs or is omitted
    expect(resolveNoteTarget('en--lumio-publishing-guide', index)).toBe(guide);
    expect(resolveNoteTarget('lumio-sdk', index)).toBe(cnGuide);
    // Path-like target does not spuriously fall back to slug
    expect(resolveNoteTarget('other-folder/lumio-publishing-guide', index)).toBeNull();
  });

  it('keeps filename stem priority strictly higher than slug fallback', () => {
    const byStem = noteRef({
      source_path: 'Doc/lumio-publishing-guide.md',
      stem: 'lumio-publishing-guide',
      slug: 'canonical-by-stem',
      url_slug: 'canonical-by-stem',
    });
    const bySlug = noteRef({
      source_path: 'Doc/02-publishing-guide.md',
      stem: '02-publishing-guide',
      slug: 'lumio-publishing-guide',
      url_slug: 'lumio-publishing-guide',
    });
    const index = buildVaultIndex([bySlug, byStem], []);

    // Stem match wins over slug match regardless of registration order
    expect(resolveNoteTarget('lumio-publishing-guide', index)).toBe(byStem);
    expect(resolveNoteTarget('LUMIO-PUBLISHING-GUIDE', index)).toBe(byStem);
    // The other note is still reachable via its own stem
    expect(resolveNoteTarget('02-publishing-guide', index)).toBe(bySlug);
  });

  it('prefers url_slug over internal slug when both exist in fallback lookup', () => {
    const byInternalSlug = noteRef({
      source_path: 'Doc/01-old.md',
      stem: '01-old',
      slug: 'shared-key',
      url_slug: 'old-public',
    });
    const byPublicUrlSlug = noteRef({
      source_path: 'Doc/02-new.md',
      stem: '02-new',
      slug: 'en--shared-key',
      url_slug: 'shared-key',
    });
    const index = buildVaultIndex([byInternalSlug, byPublicUrlSlug], []);

    expect(resolveNoteTarget('shared-key', index)).toBe(byPublicUrlSlug);
    expect(resolveNoteTarget('old-public', index)).toBe(byInternalSlug);
  });
});
