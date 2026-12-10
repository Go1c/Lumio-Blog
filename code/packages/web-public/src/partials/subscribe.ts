import { localePath, platformLinks, type SiteConfig } from '@opennote/core';
import { escHtml as esc, translator } from '@opennote/ui/ssg';
import { webUrl, wikiOrigin, wikiSettings } from '../docs-settings.js';
import { renderContext } from '../locale-render.js';

type Channel = 'wechat' | 'qq' | 'feishu' | 'discord';

function channelLabels(t: ReturnType<typeof translator>): Record<Channel, string> {
  return { wechat: '💬 ' + t('wechatGroup'), qq: '🐧 ' + t('qqGroup'),
    feishu: '🐦 ' + t('feishuGroup'), discord: '👾 Discord · RSS' };
}

function emailForm(config: SiteConfig, source: string): string {
  const t = translator(config.site.language);
  return `<form class="sub-form" data-subscribe-form data-source="${esc(source)}">
    <input type="email" autocomplete="email" required aria-label="${esc(t('emailPlaceholder'))}" placeholder="${esc(t('emailPlaceholder'))}">
    <button type="submit" class="sub-submit-btn">${esc(t('subscribeBtn'))}</button>
    <p class="sub-hint">${esc(t('emailSubHint'))}</p>
    <output role="status" aria-live="polite"></output>
  </form>`;
}

export function renderInlineSubscribeCard(config: SiteConfig, source = 'inline'): string {
  const t = translator(config.site.language);
  const labels = channelLabels(t);
  return `<section class="sub-inline">
    <h2>🔔 ${esc(t('subscribeTitle'))}</h2><p>${esc(t('subscribeDesc'))}</p>
    ${emailForm(config, source)}
    <div class="sub-channels"><span>${esc(t('botChannelsLabel'))}</span>
      ${Object.entries(labels).map(([key, label]) => `<button type="button" data-open-subscribe="${key}">${esc(label)}</button>`).join('')}
    </div>
    <noscript><a href="${localePath(config, '/feed.xml')}">RSS</a></noscript>
  </section>`;
}

function renderQrBlock(qr: string | undefined, alt: string, title: string, desc: string | undefined): string {
  return `<div class="sub-channel__row">
    ${qr ? `<img class="sub-channel__qr" src="${esc(qr)}" alt="${esc(alt)}" loading="lazy">` : ''}
    <div><strong>${esc(title)}</strong>${desc ? `<p>${esc(desc)}</p>` : ''}</div>
  </div>`;
}

export function renderSubscribeModal(config: SiteConfig): string {
  const t = translator(config.site.language);
  const channels = wikiSettings(config)?.channels;
  const labels = channelLabels(t);
  const community = platformLinks(config).community;
  const blogFeedAbs = config.site.url.replace(/\/+$/, '') + localePath(config, '/feed.xml');
  const wikiBase = wikiOrigin(config);
  const wikiFeedHref = wikiBase
    ? wikiBase + localePath(config, '/feed.xml')
    : localePath(config, '/docs/feed.xml');
  const communityPageHref = wikiBase
    ? wikiBase + localePath(config, '/docs/community-and-links.html')
    : localePath(config, '/docs/community-and-links.html');
  const hasCommunityDoc = Object.keys(renderContext()?.alternates('/docs/community-and-links.html') ?? {}).length > 0;
  const foloBlogHref = `https://app.folo.is/add?url=${encodeURIComponent(blogFeedAbs)}`;

  const wechatMpQr = webUrl(channels?.wechat_mp_qr, true);
  const wechatGroupQr = webUrl(channels?.wechat_qr, true);

  const panels: Record<Channel, { title?: string | undefined; desc?: string | undefined; qr?: string | undefined; href?: string | undefined }> = {
    wechat: { title: channels?.wechat_title, desc: channels?.wechat_desc, qr: wechatGroupQr },
    qq: { title: channels?.qq_title, desc: channels?.qq_desc, href: webUrl(channels?.qq_url, true) },
    feishu: { title: channels?.feishu_title, desc: channels?.feishu_desc, href: webUrl(channels?.feishu_url, true) },
    discord: { title: channels?.discord_title, desc: channels?.discord_desc, href: webUrl(channels?.discord_url ?? community, true) },
  };

  const tabs = (Object.keys(labels) as Channel[]).map((key) =>
    `<button type="button" role="tab" id="bot-tab-${key}" data-bot-tab="${key}" aria-controls="bot-${key}" aria-selected="${key === 'wechat'}">${esc(labels[key])}</button>`).join('');

  const details = (Object.keys(labels) as Channel[]).map((key) => {
    const info = panels[key];
    if (key === 'wechat' && wechatMpQr) {
      const blocks = [
        renderQrBlock(wechatMpQr, channels?.wechat_mp_title || t('wechatGroup'), channels?.wechat_mp_title || labels.wechat, channels?.wechat_mp_desc),
        ...(info.qr || info.title || info.desc
          ? [renderQrBlock(info.qr, info.title || t('wechatGroup'), info.title || labels.wechat, info.desc)]
          : []),
      ];
      return `<div class="sub-channel sub-channel--stack" id="bot-wechat" data-bot-panel="wechat" role="tabpanel" aria-labelledby="bot-tab-wechat">${blocks.join('')}${hasCommunityDoc ? `<div class="sub-channel__links"><a href="${esc(communityPageHref)}">${esc(t('allGroupsLink'))} →</a></div>` : ''}</div>`;
    }
    return `<div class="sub-channel" id="bot-${key}" data-bot-panel="${key}" role="tabpanel" aria-labelledby="bot-tab-${key}"${key !== 'wechat' ? ' hidden' : ''}>
      ${info.qr ? `<img class="sub-channel__qr" src="${esc(info.qr)}" alt="${esc(t('wechatGroup'))} QR" loading="lazy">` : ''}
      <div><strong>${esc(info.title || labels[key])}</strong>
      ${info.desc ? `<p>${esc(info.desc)}</p>` : ''}
      ${info.href ? `<a href="${esc(info.href)}" target="_blank" rel="noopener">${esc(t('joinGroup'))} →</a>` : ''}
      ${key === 'discord' ? `<div class="sub-channel__links">
        <a href="${esc(foloBlogHref)}" target="_blank" rel="noopener">🟠 ${esc(t('foloSubscribe'))} ↗</a>
        <a href="${esc(localePath(config, '/feed.xml'))}">${esc(t('blogFeedName'))} ↗</a>
        ${config.docs ? `<a href="${esc(wikiFeedHref)}">${esc(t('wikiFeedLink'))} ↗</a>` : ''}
        <a href="${esc(localePath(config, '/feed/index.html'))}">${esc(t('rssGuideLink'))} →</a>
      </div>` : !info.qr && !info.href && !info.desc ? `<p>${esc(t('channelUnavailable'))}</p>` : ''}
      </div></div>`;
  }).join('');

  return `<dialog id="lumio-sub-modal" class="lumio-dialog sub-modal" aria-labelledby="sub-title">
    <header class="dialog-head"><h2 id="sub-title">🔔 ${esc(t('subscribeTitle'))}</h2>
      <button type="button" class="icon-btn" data-close-dialog aria-label="${esc(t('dismiss'))}">×</button></header>
    <p>${esc(t('subscribeDesc'))}</p>${emailForm(config, 'modal')}
    <h3>${esc(t('botChannelsLabel'))}</h3><div class="sub-channels" role="tablist">${tabs}</div>${details}
  </dialog>`;
}
