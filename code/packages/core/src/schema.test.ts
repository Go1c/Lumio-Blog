import { describe, expect, it } from 'vitest';
import { forLocale } from './locales.js';
import type { SiteConfig } from './types.js';
import { defaultFeatures, docsConfigSchema, frontmatterSchema, platformGamesSchema, siteConfigSchema } from './schema.js';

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

describe('wiki configuration and frontmatter', () => {
  it('round-trips wiki settings and preserves extra config keys', () => {
    const docs = {
      url: 'https://wiki.lumiogames.cn', space_badge: 'V',
      promo_ad: {
        enabled: false, badge: '活动', title: '创作中心', body: '发布游戏',
        cta_label: '进入', cta_href: '/studio/', campaign: 'welcome',
      },
      channels: {
        wechat_title: '微信', wechat_desc: '更新', wechat_qr: '/wechat.png',
        qq_title: 'QQ', qq_desc: '玩家群', qq_url: 'https://example.org/qq',
        feishu_url: 'https://example.org/feishu', discord_url: 'https://example.org/discord',
      },
      custom_setting: true,
    };
    expect(docsConfigSchema.parse(docs)).toEqual({ ...docs, folder: 'Doc' });
    expect(docsConfigSchema.parse({
      url: 'http://localhost:8787', promo_ad: { title: 'Play', cta_href: '/' }, channels: {},
    })).toMatchObject({ url: 'http://localhost:8787', channels: {} });
  });

  it.each([
    { url: 'ftp://example.org' }, { url: '/wiki' }, { url: 'https://' },
    { space_badge: 7 }, { promo_ad: { title: 'Play' } }, { promo_ad: { cta_href: '/' } },
    { promo_ad: { title: 'Play', cta_href: '/', enabled: 'yes' } }, { channels: { wechat_qr: 5 } },
  ])('rejects invalid wiki settings %j', (docs) => {
    expect(docsConfigSchema.safeParse(docs).success).toBe(false);
  });

  it('preserves parent slug, custom status and digest metadata', () => {
    const fields = { doc_parent: 'welcome', doc_status: '实测通过', notify: false, changelog: '更新了平台列表' };
    expect(frontmatterSchema.parse(fields)).toEqual(fields);
    expect(frontmatterSchema.parse({})).toEqual({});
  });

  it.each([{ doc_parent: 1 }, { doc_status: false }, { notify: 'false' }, { changelog: [] }])(
    'rejects invalid wiki frontmatter %j', (fields) => {
      expect(frontmatterSchema.safeParse(fields).success).toBe(false);
    },
  );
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

  it('overrides docs.promo_ad per locale via docs_promo_ad without leaking default-locale copy', () => {
    const parsed = siteConfigSchema.parse({
      site: { title: 'Blog', url: 'https://blog.test' },
      author: { name: 'Lumio' },
      paths: { vault: 'vault', out: 'out', db: 'db' },
      docs: {
        promo_ad: {
          enabled: true,
          badge: 'FEATURED',
          title: 'English Promo',
          cta_label: 'Open',
          cta_href: 'https://lumio.games/studio/',
        },
      },
      i18n: {
        default_locale: 'en',
        locales: {
          en: locale,
          zh: {
            ...locale,
            label: '简体中文',
            html_lang: 'zh',
            og_locale: 'zh_CN',
            content_lang: 'zh-CN',
            path_prefix: '/zh',
            docs_promo_ad: {
              enabled: true,
              badge: '精选',
              title: '中文推广',
              cta_label: '进入创作中心',
              cta_href: 'https://lumio.games/studio/',
            },
          },
        },
      },
    });
    const siteCfg = parsed as SiteConfig;
    expect(forLocale(siteCfg, 'en').docs?.promo_ad?.title).toBe('English Promo');
    expect(forLocale(siteCfg, 'zh').docs?.promo_ad?.title).toBe('中文推广');
    expect(forLocale(siteCfg, 'zh').docs?.promo_ad?.badge).toBe('精选');
  });
});
