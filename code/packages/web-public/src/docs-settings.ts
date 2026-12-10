import type { DocsSettings, SiteConfig } from '@opennote/core';

interface WikiChannels {
  wechat_mp_title?: string;
  wechat_mp_desc?: string;
  wechat_mp_qr?: string;
  wechat_title?: string;
  wechat_desc?: string;
  wechat_qr?: string;
  qq_title?: string;
  qq_desc?: string;
  qq_url?: string;
  feishu_title?: string;
  feishu_desc?: string;
  feishu_url?: string;
  discord_title?: string;
  discord_desc?: string;
  discord_url?: string;
}

interface WikiPromo {
  enabled?: boolean;
  badge?: string;
  title?: string;
  body?: string;
  cta_label?: string;
  cta_href?: string;
}

// Older core declarations only describe folder, title and description.
export function wikiSettings(config: SiteConfig) {
  return config.docs as (DocsSettings & {
    url?: string;
    space_badge?: string;
    channels?: WikiChannels;
    promo_ad?: WikiPromo;
  }) | undefined;
}

export function webUrl(value: unknown, allowSitePath = false): string | undefined {
  if (typeof value !== 'string') return undefined;
  const url = value.trim();
  if (allowSitePath && /^\/(?!\/)/.test(url) && !/[\\\s]/.test(url)) return url;
  if (!/^https?:\/\//i.test(url)) return undefined;
  try { return new URL(url).href; } catch { return undefined; }
}

export function wikiOrigin(config: SiteConfig): string | undefined {
  const url = webUrl(wikiSettings(config)?.url);
  return url ? new URL(url).origin : undefined;
}
