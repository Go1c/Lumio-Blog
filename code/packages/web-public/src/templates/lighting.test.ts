import { describe, expect, it } from 'vitest';
import { forLocale, type SiteConfig } from '@opennote/core';
import { loadLightingCatalog, renderLighting } from './lighting.js';

function cfg(localeKey: string, url: string): SiteConfig {
  const isCn = url.includes('lumiogames.cn');
  const base = {
    site: {
      title: 'Lumio Games Blog',
      url,
      language: isCn ? 'zh-CN' : 'en',
    },
    author: { name: 'Lumio' },
    paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
    i18n: {
      default_locale: isCn ? 'zh-CN' : 'en',
      locales: isCn
        ? {
            en: { label: 'English', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en', vault_prefix: 'en', external_origin: 'https://blog.lumio.games', x_default: true },
            ja: { label: '日本語', html_lang: 'ja', og_locale: 'ja_JP', path_prefix: '/ja', content_lang: 'ja', vault_prefix: 'ja', external_origin: 'https://blog.lumio.games' },
            ko: { label: '한국어', html_lang: 'ko', og_locale: 'ko_KR', path_prefix: '/ko', content_lang: 'ko', vault_prefix: 'ko', external_origin: 'https://blog.lumio.games' },
            zh: { label: '中文', html_lang: 'zh', og_locale: 'zh_CN', path_prefix: '/zh', content_lang: 'zh-CN', vault_prefix: '', external_origin: 'https://blog.lumio.games' },
            'zh-CN': {
              label: '简体中文',
              html_lang: 'zh-CN',
              og_locale: 'zh_CN',
              path_prefix: '',
              content_lang: 'zh-CN',
              vault_prefix: '',
            },
          }
        : {
            en: { label: 'English', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en', vault_prefix: 'en', x_default: true },
            ja: { label: '日本語', html_lang: 'ja', og_locale: 'ja_JP', path_prefix: '/ja', content_lang: 'ja', vault_prefix: 'ja' },
            ko: { label: '한국어', html_lang: 'ko', og_locale: 'ko_KR', path_prefix: '/ko', content_lang: 'ko', vault_prefix: 'ko' },
            zh: { label: '简体中文', html_lang: 'zh', og_locale: 'zh_CN', path_prefix: '/zh', content_lang: 'zh-CN', vault_prefix: '' },
            'zh-CN': { label: '简体中文', html_lang: 'zh-CN', og_locale: 'zh_CN', path_prefix: '', content_lang: 'zh-CN', vault_prefix: '', external_origin: 'https://blog.lumiogames.cn' },
          },
    },
  } as unknown as SiteConfig;
  return forLocale(base, localeKey);
}

describe('renderLighting', () => {
  it('loads all 10 measured lighting presets with exact JSON parity', async () => {
    const catalog = await loadLightingCatalog();
    expect(catalog.presets).toHaveLength(10);
    expect(catalog.presets[2]?.slug).toBe('golden-dusk');
    expect(catalog.presets[2]?.params.sunColor).toBe('#FF6F3D');
    expect(catalog.presets[2]?.params.sunElevationDeg).toBe(6.5);
    expect(catalog.presets[4]?.slug).toBe('neon-rain');
    expect(catalog.presets[4]?.params.bloomStrength).toBe(0.69);
    expect(catalog.presets[4]?.params.fogDensity).toBe(0.049);
  });

  it('pre-renders full SEO/GEO HTML with hreflang, canonical, JSON-LD, all 10 presets and 3 prompt types across 4 locales', async () => {
    const cases: Array<[SiteConfig, string, string, string]> = [
      [cfg('en', 'https://blog.lumio.games'), 'One Scene. Ten Moods.', 'https://blog.lumio.games/lighting/', 'og-en.jpg'],
      [cfg('zh-CN', 'https://blog.lumiogames.cn'), '同一条街，十种光影。', 'https://blog.lumiogames.cn/lighting/', 'og-zh.jpg'],
      [cfg('ja', 'https://blog.lumio.games'), '同じ通り、十の光と空気。', 'https://blog.lumio.games/ja/lighting/', 'og-ja.jpg'],
      [cfg('ko', 'https://blog.lumio.games'), '같은 거리, 열 가지 빛.', 'https://blog.lumio.games/ko/lighting/', 'og-ko.jpg'],
    ];

    for (const [siteCfg, expectedTitle, expectedCanonical, expectedOg] of cases) {
      const html = await renderLighting(siteCfg);
      expect(html).toContain(expectedTitle);
      expect(html).toContain(`<link rel="canonical" href="${expectedCanonical}">`);
      expect(html).toContain('hreflang="en" href="https://blog.lumio.games/lighting/"');
      expect(html).toContain('hreflang="zh-CN" href="https://blog.lumiogames.cn/lighting/"');
      expect(html).toContain('hreflang="ja" href="https://blog.lumio.games/ja/lighting/"');
      expect(html).toContain('hreflang="ko" href="https://blog.lumio.games/ko/lighting/"');
      expect(html).toContain('hreflang="x-default" href="https://blog.lumio.games/lighting/"');
      expect(html).toContain(expectedOg);
      expect(html).toContain('application/ld+json');
      expect(html).toContain('Lighting Only Prompt (EN)');
      expect(html).toContain('AI Image Prompt');
      expect(html).toContain('AI Coding Prompt');
      expect(html).toContain('#FF6F3D');
      expect(html).toContain('#78CBFF');
      expect(html).toContain('Three.js / WebGL 2');
      // Lazy-loading contract: Three.js runtime must NOT be eagerly included on first paint
      expect(html).not.toContain('three-runtime.js');
    }
  });
});
