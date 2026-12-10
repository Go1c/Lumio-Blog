import { describe, expect, it } from 'vitest';
import type { SiteConfig } from '@opennote/core';
import { renderRssReader } from './rss-reader.js';

describe('renderRssReader source-of-truth boundary', () => {
  it('only lists feed formats that are actually generated', () => {
    const html = renderRssReader(config());

    expect(html).toContain('/feed.xml');
    expect(html).toContain('RSS 2.0');
    expect(html).not.toContain('Atom 1.0');
    expect(html).not.toContain('JSON Feed');
    expect(html).not.toContain('atom.xml');
    expect(html).not.toContain('feed.json');
    expect(html).toContain('https://app.folo.is/add?url=');
  });

  it('lists both Blog RSS and Wiki RSS when docs are configured', () => {
    const cfg = { ...config(), docs: { folder: 'Doc', url: 'https://wiki.lumio.games' } };
    const html = renderRssReader(cfg);
    expect(html).toContain('https://blog.lumio.games/feed.xml');
    expect(html).toContain('https://wiki.lumio.games/feed.xml');
  });
});

function config(): SiteConfig {
  return {
    site: {
      title: 'Lumio Blog',
      url: 'https://blog.lumio.games',
      description: 'Game tech notes',
    },
    author: { name: 'Lumio' },
    paths: {
      vault: '/vault',
      out: '/out',
      db: '/tmp/opennote.db',
    },
  };
}
