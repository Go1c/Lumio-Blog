import { z } from 'zod';

/**
 * 双域镜像 hreflang（GEOSEO D2 / PR-2b）：语言代码 → 镜像站点根地址，例如
 * `{ 'zh-CN': 'https://blog.lumiogames.cn', zh: 'https://blog.lumio.games', 'x-default': 'https://blog.lumio.games' }`。
 * 两个镜像站配置同一组；未配置时只输出自指 hreflang（过渡期行为不变）。
 */
export const hreflangMirrorsSchema = z.record(
  z.string().regex(/^(?:x-default|[a-z]{2,3}(?:-[A-Z]{2})?)$/),
  z.string().url().regex(/^https:\/\/[^/]+\/?$/),
);

export const visibilitySchema = z.enum(['public', 'unlisted', 'link-only', 'private']);

const languageTag = z.string().refine((tag) => {
  try { return Intl.getCanonicalLocales(tag).length === 1; } catch { return false; }
}, 'Expected a BCP-47 language tag');
const webUrl = z.string().url().regex(/^https?:\/\//i);
const platformLinks = {
  platform_url: webUrl.optional(),
  studio_url: webUrl.optional(),
  community_url: webUrl.optional(),
  default_og_image: z.string().min(1).optional(),
};
const vaultFolder = z.string().regex(/^(?:[^./\\][^/\\]*(?:\/[^./\\][^/\\]*)*)?$/);
const originUrl = webUrl.refine((s) => {
  try { return new URL(s).origin === s.replace(/\/$/, ''); } catch { return false; }
}, 'Expected an origin');
const promoAdSchema = z.object({
  enabled: z.boolean().optional(),
  badge: z.string().optional(),
  title: z.string(),
  body: z.string().optional(),
  cta_label: z.string().optional(),
  cta_href: z.string(),
}).passthrough();
const localeSchema = z.object({
  ...platformLinks,
  label: z.string().min(1), short_label: z.string().min(1).optional(), show_in_switcher: z.boolean().optional(),
  html_lang: languageTag, og_locale: z.string().min(1),
  hreflang: languageTag.optional(), content_lang: languageTag,
  path_prefix: z.string().regex(/^(?:\/[a-zA-Z0-9_-]+)*$/),
  vault_prefix: vaultFolder.optional(), docs_folder: vaultFolder.optional(),
  external_origin: originUrl.optional(),
  external_docs_origin: originUrl.optional(),
  x_default: z.boolean().optional(), platform_games_locale: languageTag.optional(),
  site_title: z.string().optional(), site_description: z.string().optional(),
  author_bio: z.string().optional(), docs_title: z.string().optional(), docs_site_title: z.string().optional(), docs_description: z.string().optional(),
  docs_promo_ad: promoAdSchema.optional(),
});
export const i18nSchema = z.object({
  default_locale: languageTag,
  browser_redirect: z.enum(['auto', 'banner', 'off']).optional(),
  locales: z.record(languageTag, localeSchema),
}).superRefine((cfg, ctx) => {
  const root = cfg.locales[cfg.default_locale];
  if (!root || root.external_origin || root.path_prefix !== '') {
    ctx.addIssue({ code: 'custom', message: 'default_locale must be a local locale at the root' });
  }
  const seen = new Set<string>();
  const hreflangs = new Set<string>();
  const pages = /^(?:posts|docs|articles|columns|tags|folders|about|feed|search|graph|newsletter|cli|home|api|admin|n|static|og|_attachments)(?:\/|$)/;
  const entries = Object.entries(cfg.locales);
  for (const [key, locale] of entries) {
    const tag = (locale.hreflang ?? key).toLowerCase();
    if (hreflangs.has(tag)) ctx.addIssue({ code: 'custom', message: 'Duplicate hreflang ' + tag });
    hreflangs.add(tag);
    // Indexes and APIs already own these paths below every local root.
    for (const [, other] of entries) {
      if (other === locale || (locale.external_origin ?? '').replace(/\/$/, '') !== (other.external_origin ?? '').replace(/\/$/, '')) continue;
      const parent = other.path_prefix + '/';
      if (locale.path_prefix.startsWith(parent) && pages.test(locale.path_prefix.slice(parent.length))) {
        ctx.addIssue({ code: 'custom', message: 'Locale path conflicts with a site route: ' + locale.path_prefix });
      }
    }
    const address = (locale.external_origin ?? '').replace(/\/$/, '') + locale.path_prefix;
    if (seen.has(address)) ctx.addIssue({ code: 'custom', message: 'Duplicate locale address ' + address });
    seen.add(address);
  }
});

export const frontmatterSchema = z
  .object({
    title: z.string().optional(),
    slug: z.string().optional(),
    lang: languageTag.optional(),
    url_slug: z.string().min(1).regex(/^[^/\\?#\x00]+$/).optional(),
    translation_key: z.string().min(1).optional(),
    summary: z.string().optional(),
    visibility: visibilitySchema.optional(),
    searchable: z.boolean().optional(),
    seo_indexable: z.boolean().optional(),
    rss_includable: z.boolean().optional(),
    featured_on_home: z.boolean().optional(),
    short_id: z.string().length(5).optional(),
    tags: z.array(z.string()).optional(),
    cover: z.string().optional(),
    // 写了 key 但留空(YAML null)按没填处理,不能让整篇文章同步失败
    media: z.string().nullish(),
    media_title: z.string().nullish(),
    created_at: z.string().optional(),
    published_at: z.string().optional(),
    scheduled_at: z.string().optional(),
    doc_order: z.number().int().optional(),
    doc_group: z.string().optional(),
    doc_parent: z.string().optional(),
    doc_status: z.string().optional(),
    notify: z.boolean().optional(),
    changelog: z.string().optional(),
  })
  .passthrough();

/**
 * 平台游戏推荐(文章页左栏「点开即玩」)— config.yaml 顶层 platform_games,可选。
 * 数据由 server 从 lumiogames.cn 公开接口拉取;enabled !== true 时不拉取、不渲染。
 * pinned / blocked 里的值按 gameKey 或 slug 匹配。
 */
export const platformGamesSchema = z.object({
  enabled: z.boolean().default(false),
  /** hot = 热门榜(近 7 天热度);new = 新作榜(上线 30 天内);feed = 首页推荐流 */
  source: z.enum(['hot', 'new', 'feed']).default('hot'),
  limit: z.number().int().min(1).max(10).default(3),
  /** 置顶,按数组顺序排最前;接口结果里没有的会按 slug 单独补查,查不到跳过 */
  pinned: z.array(z.string().min(1)).default([]),
  /** 屏蔽,优先级高于 pinned */
  blocked: z.array(z.string().min(1)).default([]),
  /** detail = /g/{slug} 详情页;play = /g/{slug}/play 直接进游戏(未实名访客会被防沉迷时段拦住) */
  link: z.enum(['detail', 'play']).default('detail'),
  locale: z.string().min(1).default('zh-CN'),
  /** 必须带 http(s):// —— 「localhost:8787」这类能被 new URL 解析成别的协议,拼链接时会抛错 */
  base_url: z
    .string()
    .url()
    .refine((v) => /^https?:\/\//i.test(v), { message: 'base_url 必须以 http:// 或 https:// 开头' })
    .default('https://lumiogames.cn'),
  utm: z
    .object({
      source: z.string().min(1).default('blog'),
      medium: z.string().min(1).default('left_rail'),
      campaign: z.string().min(1).default('platform_games'),
    })
    .default({}),
});

export const docsConfigSchema = z
  .object({
    folder: z.string().min(1).default('Doc'),
    title: z.string().optional(),
    site_title: z.string().optional(),
    description: z.string().optional(),
    url: webUrl.optional(),
    hosts: z.array(z.string().min(1)).optional(),
    space_badge: z.string().optional(),
    promo_ad: promoAdSchema.optional(),
    channels: z.object({
      wechat_mp_title: z.string().optional(),
      wechat_mp_desc: z.string().optional(),
      wechat_mp_qr: z.string().optional(),
      wechat_title: z.string().optional(),
      wechat_desc: z.string().optional(),
      wechat_qr: z.string().optional(),
      qq_title: z.string().optional(),
      qq_desc: z.string().optional(),
      qq_url: z.string().optional(),
      feishu_title: z.string().optional(),
      feishu_desc: z.string().optional(),
      feishu_url: z.string().optional(),
      discord_title: z.string().optional(),
      discord_desc: z.string().optional(),
      discord_url: z.string().optional(),
    }).passthrough().optional(),
  })
  .passthrough();

export const siteConfigSchema = z.object({
  i18n: i18nSchema.optional(),
  site: z.object({
    ...platformLinks,
    title: z.string(),
    url: z.string().url(),
    description: z.string().optional(),
    timezone: z.string().optional(),
    language: z.string().optional(),
    locale: z.string().optional(),
  }),
  author: z.object({
    name: z.string(),
    email: z.string().email().optional(),
    avatar: z.string().optional(),
    bio: z.string().optional(),
    bio_md: z.string().optional(),
    social: z
      .array(z.object({ platform: z.string(), url: z.string().url() }))
      .optional(),
  }),
  features: z
    .object({
      comments: z.boolean().optional(),
      newsletter: z.boolean().optional(),
      search: z.boolean().optional(),
      graph: z.boolean().optional(),
      post_summary: z.boolean().optional(),
    })
    .optional(),
  theme: z
    .object({
      default: z.enum(['light', 'dark', 'auto']).optional(),
      accent: z.string().optional(),
      font_serif: z.string().optional(),
      font_mono: z.string().optional(),
    })
    .passthrough()
    .optional(),
  seo: z
    .object({
      default_og_template: z.string().optional(),
      twitter_card: z.string().optional(),
      robots: z.string().optional(),
      sitemap: z.boolean().optional(),
      hreflang: hreflangMirrorsSchema.optional(),
    })
    .passthrough()
    .optional(),
  home: z
    .object({
      hero_eyebrow: z.string().optional(),
      hero_title_md: z.string().optional(),
      hero_intro_md: z.string().optional(),
      hero_cta_primary: z.string().optional(),
      hero_cta_secondary: z.string().optional(),
      show_recent_posts: z.number().int().nonnegative().optional(),
      show_categories: z.boolean().optional(),
    })
    .passthrough()
    .optional(),
  /** 这里只保留原样;由 server 用 platformGamesSchema 校验,写错只关掉推荐模块,不影响整站配置加载 */
  // `platform_games:` 下面全注释掉时 YAML 值是 null,按「没配」处理
  platform_games: z
    .object({})
    .passthrough()
    .nullish()
    .transform((v) => v ?? undefined),
  docs: docsConfigSchema
    .nullish()
    .transform((v) => v ?? undefined),
  auth: z
    .object({
      github: z
        .object({
          client_id: z.string(),
          allowed_users: z.array(z.string()),
        })
        .optional(),
    })
    .optional(),
  paths: z.object({
    vault: z.string(),
    out: z.string(),
    db: z.string(),
  }),
});

// =====================================================================
// Settings(WS-G1):config.yaml + features.yaml -> AdminSettings
// =====================================================================

/** 单条社交链接 — config.yaml 里既见 platform/url 也见 kind/handle,二者都接受。 */
export const socialLinkSchema = z
  .object({
    platform: z.string().optional(),
    kind: z.string().optional(),
    url: z.string().url().optional(),
    handle: z.string().optional(),
  })
  .refine((s) => s.platform || s.kind, { message: 'platform or kind required' })
  .refine((s) => s.url || s.handle, { message: 'url or handle required' });

export const siteSectionSchema = z.object({
  ...platformLinks,
  title: z.string().min(1),
  url: z.string().url(),
  description: z.string().optional(),
  timezone: z.string().optional(),
  language: z.string().optional(),
  locale: z.string().optional(),
});

export const authorSectionSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional(),
  avatar: z.string().optional(),
  bio: z.string().optional(),
  bio_md: z.string().optional(),
  social: z.array(socialLinkSchema).optional(),
});

export const themeSectionSchema = z.object({
  default: z.enum(['light', 'dark', 'auto']).optional(),
  accent: z.string().optional(),
  font_serif: z.string().optional(),
  font_mono: z.string().optional(),
});

export const seoSectionSchema = z.object({
  default_og_template: z.string().optional(),
  twitter_card: z.string().optional(),
  robots: z.string().optional(),
  sitemap: z.boolean().optional(),
  hreflang: hreflangMirrorsSchema.optional(),
});

/** 自家广告(HfAd) — 嵌在 home.ad 下,可选。enabled !== true 时不渲染。 */
export const hfAdSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  enabled: z.boolean().default(false),
  variant: z.enum(['hero', 'native']).default('hero'),
  slot: z.enum(['home', 'article', 'column']).default('home').optional(),
  tone: z.enum(['blue', 'mint', 'amber', 'violet', 'sky', 'rose']).optional(),
  emoji: z.string().optional(),
  title: z.string().min(1),
  body: z.string().optional(),
  cta_label: z.string().optional(),
  cta_href: z.string().url().optional(),
  /** CSS 颜色(#hex / rgb()/var(--token)/named),默认 var(--accent) */
  accent: z.string().optional(),
  impressions: z.number().int().nonnegative().optional(),
  clicks: z.number().int().nonnegative().optional(),
});

export const homeSectionSchema = z.object({
  hero_eyebrow: z.string().optional(),
  hero_title_md: z.string().optional(),
  hero_intro_md: z.string().optional(),
  hero_cta_primary: z.string().optional(),
  hero_cta_secondary: z.string().optional(),
  show_recent_posts: z.number().int().nonnegative().optional(),
  show_categories: z.boolean().optional(),
  ads: z.array(hfAdSchema).optional(),
  ad: hfAdSchema.optional(),
});

/** features.yaml 的 schema(PATCH 时 partial,GET 时填默认值) */
export const featuresSchema = z.object({
  content: z.object({
    comments: z.boolean(),
    newsletter: z.boolean(),
    rss: z.boolean(),
    graph: z.boolean(),
    search: z.boolean(),
    short_links: z.boolean(),
    post_summary: z.boolean(),
  }),
  admin: z.object({
    analytics: z.boolean(),
    media_library: z.boolean(),
    api_tokens: z.boolean(),
    webhooks: z.boolean(),
    og_generator: z.boolean(),
  }),
  workflow: z.object({
    cli_enabled: z.boolean(),
  }),
  webhooks: z.array(z.object({ event: z.string(), url: z.string().url() })),
});

/** FNS(FastNoteSync)同步设置 — 单独存,token 是敏感字段 */
export const fnsSettingsSchema = z.object({
  enabled: z.boolean(),
  api_url: z.string().refine((s) => s === '' || /^https?:\/\//.test(s), 'must be http(s) URL or empty'),
  token: z.string(),
  vault: z.string().min(1, 'vault name required'),
  last_status: z.enum(['connected', 'disconnected', 'error', 'unknown']).optional(),
  last_status_at: z.string().optional(),
  last_error: z.string().optional(),
});

/** AdminSettings(GET 返回的形态) — 全字段 */
export const adminSettingsSchema = z.object({
  site: siteSectionSchema,
  author: authorSectionSchema,
  theme: themeSectionSchema,
  seo: seoSectionSchema,
  home: homeSectionSchema,
  features: featuresSchema,
  fns: fnsSettingsSchema.optional(),
});

/** PATCH body — 任何顶层 section 都可省略,被传入的 section 内部仍按全 schema 校验。
 *  TODO: 后续支持 deep partial(目前要求 PATCH 一个 section 时,该 section 是完整对象) */
export const adminSettingsPatchSchema = z
  .object({
    site: siteSectionSchema.partial().optional(),
    author: authorSectionSchema.partial().optional(),
    theme: themeSectionSchema.partial().optional(),
    seo: seoSectionSchema.partial().optional(),
    home: homeSectionSchema.partial().optional(),
    features: featuresSchema.extend({
      content: featuresSchema.shape.content.partial(),
      admin: featuresSchema.shape.admin.partial(),
      workflow: featuresSchema.shape.workflow.partial(),
    }).partial().optional(),
    fns: fnsSettingsSchema.partial().optional(),
  })
  .strict();

/** FNS 缺省 — disabled,空字符串 */
export function defaultFns(): z.infer<typeof fnsSettingsSchema> {
  return {
    enabled: false,
    api_url: '',
    token: '',
    vault: 'notes',
    last_status: 'unknown',
  };
}

/** features.yaml 缺省 — 全 true,webhooks 空数组 */
export function defaultFeatures(): z.infer<typeof featuresSchema> {
  return {
    content: { comments: true, newsletter: true, rss: true, graph: true, search: true, short_links: true, post_summary: false },
    admin: { analytics: true, media_library: true, api_tokens: true, webhooks: true, og_generator: true },
    workflow: { cli_enabled: true },
    webhooks: [],
  };
}

/**
 * 关键约束：link-only / private 笔记的 4 个 visibility 维度必须全是 false
 * (站内搜索 / SEO / RSS / 首页推荐)。在 normalize 阶段强制纠正，违反时记 warning。
 */
export function enforceVisibilityRules(
  visibility: z.infer<typeof visibilitySchema>,
  searchable: boolean,
): { searchable: boolean; warning: string | null } {
  if ((visibility === 'link-only' || visibility === 'private') && searchable) {
    return {
      searchable: false,
      warning: `visibility=${visibility} 不允许 searchable=true，已强制改为 false`,
    };
  }
  return { searchable, warning: null };
}

/** PATCH /api/admin/notes/:slug/meta 接受的字段 */
export const noteMetaPatchSchema = z
  .object({
    visibility: visibilitySchema.optional(),
    searchable: z.boolean().optional(),
    seo_indexable: z.boolean().optional(),
    rss_includable: z.boolean().optional(),
    featured_on_home: z.boolean().optional(),
    scheduled_at: z.string().nullable().optional(),
  })
  .strict();
export type NoteMetaPatch = z.infer<typeof noteMetaPatchSchema>;
