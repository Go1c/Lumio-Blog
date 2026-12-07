import { describe, expect, it } from 'vitest';
import { defaultFeatures, frontmatterSchema, platformGamesSchema, siteConfigSchema } from './schema.js';

describe('siteConfigSchema', () => {
  it('preserves render-facing home, theme, and seo settings from config.yaml', () => {
    const parsed = siteConfigSchema.parse({
      site: { title: 'Lumio Blog', url: 'https://blog.lumio.games', description: 'desc' },
      author: { name: 'Lumio', bio: 'bio' },
      paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
      theme: { accent: '#0066ff' },
      seo: { twitter_card: 'summary_large_image' },
      home: { hero_title_md: 'Lumio dev notes', hero_cta_primary: '读最新文章' },
    });

    expect(parsed.theme?.accent).toBe('#0066ff');
    expect(parsed.seo?.twitter_card).toBe('summary_large_image');
    expect(parsed.home?.hero_title_md).toBe('Lumio dev notes');
  });

  it('preserves other renderer-facing config fields instead of stripping them', () => {
    const parsed = siteConfigSchema.parse({
      site: { title: 'Lumio Blog', url: 'https://blog.lumio.games', locale: 'zh-CN' },
      author: { name: 'Lumio', bio_md: '**maker** notes' },
      paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
      features: { post_summary: true },
    });

    expect(parsed.site.locale).toBe('zh-CN');
    expect(parsed.author.bio_md).toBe('**maker** notes');
    expect(parsed.features?.post_summary).toBe(true);
  });

  it('keeps platform_games as-is so a bad value cannot break the site config', () => {
    const parsed = siteConfigSchema.parse({
      site: { title: 'Lumio Blog', url: 'https://blog.lumio.games' },
      author: { name: 'Lumio' },
      paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
      platform_games: { enabled: true, source: 'nope' },
    });
    expect(parsed.platform_games).toEqual({ enabled: true, source: 'nope' });
  });

  it('accepts a blank media key in frontmatter instead of failing the note', () => {
    expect(frontmatterSchema.safeParse({ title: 'T', media: null, media_title: null }).success).toBe(true);
    expect(frontmatterSchema.safeParse({ title: 'T', media: '/a.mp3' }).success).toBe(true);
  });

  it('treats a blank platform_games key as not configured', () => {
    const parsed = siteConfigSchema.parse({
      site: { title: 'Lumio Blog', url: 'https://blog.lumio.games' },
      author: { name: 'Lumio' },
      paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
      platform_games: null,
    });
    expect(parsed.platform_games).toBeUndefined();
  });

  it('fills platform_games defaults', () => {
    expect(platformGamesSchema.parse({ enabled: true, blocked: ['g-vxidb3apsj'] })).toEqual({
      enabled: true,
      source: 'hot',
      limit: 3,
      pinned: [],
      blocked: ['g-vxidb3apsj'],
      link: 'detail',
      locale: 'zh-CN',
      base_url: 'https://lumiogames.cn',
      utm: { source: 'blog', medium: 'left_rail', campaign: 'platform_games' },
    });
  });

  it('defaults local workflow features to the CLI entrypoint only', () => {
    expect(defaultFeatures().workflow).toEqual({ cli_enabled: true });
    expect(defaultFeatures()).not.toHaveProperty('agent');
  });

  it('validates optional doc_order and doc_group in frontmatterSchema', () => {
    expect(
      frontmatterSchema.safeParse({
        title: '快速开始',
        doc_order: 1,
        doc_group: '入门指南',
      }),
    ).toMatchObject({
      success: true,
      data: { title: '快速开始', doc_order: 1, doc_group: '入门指南' },
    });
    expect(frontmatterSchema.safeParse({ title: 'Bad', doc_order: 1.5 }).success).toBe(false);
    expect(frontmatterSchema.safeParse({ title: 'Bad', doc_order: '1' }).success).toBe(false);
  });

  it('accepts optional docs config in siteConfigSchema with default folder Doc', () => {
    const parsed = siteConfigSchema.parse({
      site: { title: 'Lumio Blog', url: 'https://blog.lumio.games' },
      author: { name: 'Lumio' },
      paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
      docs: { title: '开发者文档', description: '开发指南' },
    });
    expect(parsed.docs).toEqual({
      folder: 'Doc',
      title: '开发者文档',
      description: '开发指南',
    });

    const withNull = siteConfigSchema.parse({
      site: { title: 'Lumio Blog', url: 'https://blog.lumio.games' },
      author: { name: 'Lumio' },
      paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
      docs: null,
    });
    expect(withNull.docs).toBeUndefined();
  });
});

describe('locale configuration', () => {
  const locale = { label: 'English', html_lang: 'en', og_locale: 'en_US', content_lang: 'en', path_prefix: '' };
  const cfg = (locales: Record<string, unknown>) => siteConfigSchema.safeParse({
    site: { title: 'Blog', url: 'https://blog.test' }, author: { name: 'Lumio' },
    paths: { vault: 'vault', out: 'out', db: 'db' }, i18n: { default_locale: 'en', locales },
  });
  it('validates BCP-47, distinct local addresses and existing public namespaces', () => {
    expect(frontmatterSchema.safeParse({ lang: 'zh-TW', url_slug: '開始', translation_key: 'guide' }).success).toBe(true);
    expect(frontmatterSchema.safeParse({ lang: 'en_US' }).success).toBe(false);
    expect(frontmatterSchema.safeParse({ url_slug: '../unsafe' }).success).toBe(false);
    expect(cfg({ en: { ...locale, external_origin: 'https://peer.test' } }).success).toBe(false);
    for (const path_prefix of ['', '/docs', '/../other', '/api/v2']) {
      expect(cfg({ en: locale, fr: { ...locale, path_prefix } }).success).toBe(false);
    }
    expect(cfg({ en: locale, de: { ...locale, path_prefix: '/de' },
      'zh-TW': { ...locale, path_prefix: '', external_origin: 'https://peer.test' } }).success).toBe(true);
  });
});
