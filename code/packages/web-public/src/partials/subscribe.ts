import { localePath, platformLinks, type SiteConfig } from '@opennote/core';
import { escHtml as esc, translator } from '@opennote/ui/ssg';
import { webUrl, wikiSettings } from '../docs-settings.js';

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

export function renderSubscribeModal(config: SiteConfig): string {
  const t = translator(config.site.language);
  const channels = wikiSettings(config)?.channels;
  const labels = channelLabels(t);
  const community = platformLinks(config).community;
  const panels = {
    wechat: { title: channels?.wechat_title, desc: channels?.wechat_desc, qr: webUrl(channels?.wechat_qr, true) },
    qq: { title: channels?.qq_title, desc: channels?.qq_desc, href: webUrl(channels?.qq_url, true) },
    feishu: { href: webUrl(channels?.feishu_url, true) },
    discord: { href: webUrl(channels?.discord_url ?? community, true) },
  };
  const tabs = (Object.keys(labels) as Channel[]).map((key) =>
    `<button type="button" role="tab" id="bot-tab-${key}" data-bot-tab="${key}" aria-controls="bot-${key}" aria-selected="${key === 'wechat'}">${esc(labels[key])}</button>`).join('');
  const details = (Object.keys(labels) as Channel[]).map((key) => {
    const info: { title?: string | undefined; desc?: string | undefined; qr?: string | undefined; href?: string | undefined } = panels[key];
    return `<div class="sub-channel" id="bot-${key}" data-bot-panel="${key}" role="tabpanel" aria-labelledby="bot-tab-${key}"${key !== 'wechat' ? ' hidden' : ''}>
      ${info.qr ? `<img class="sub-channel__qr" src="${esc(info.qr)}" alt="${esc(t('wechatGroup'))} QR">` : ''}
      <div><strong>${esc(info.title || labels[key])}</strong>
      ${info.desc ? `<p>${esc(info.desc)}</p>` : ''}
      ${info.href ? `<a href="${esc(info.href)}" target="_blank" rel="noopener">${esc(t('joinGroup'))} →</a>` : ''}
      ${key === 'discord' ? `<a href="${localePath(config, '/feed.xml')}">RSS ↗</a>` : !info.qr && !info.href && !info.desc ? `<p>${esc(t('channelUnavailable'))}</p>` : ''}
      </div></div>`;
  }).join('');
  return `<dialog id="lumio-sub-modal" class="lumio-dialog sub-modal" aria-labelledby="sub-title">
    <header class="dialog-head"><h2 id="sub-title">🔔 ${esc(t('subscribeTitle'))}</h2>
      <button type="button" class="icon-btn" data-close-dialog aria-label="${esc(t('dismiss'))}">×</button></header>
    <p>${esc(t('subscribeDesc'))}</p>${emailForm(config, 'modal')}
    <h3>${esc(t('botChannelsLabel'))}</h3><div class="sub-channels" role="tablist">${tabs}</div>${details}
  </dialog>`;
}
