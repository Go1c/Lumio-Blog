import { msg, prefix } from '../locale-render.js';
import type { SiteConfig } from '@opennote/core';
import { layout, esc } from './layout.js';
import { authorEntity } from '../partials/jsonld.js';
import { renderPageHead } from './lumio-design.js';

export interface AboutStats {
  articles: number;
  columns: number;
  tags: number;
  years: number;
}

export function renderAbout(config: SiteConfig, stats?: AboutStats): string {
  const description = config.author.bio ?? `${msg('techBlogBy', config.site.title)}`;
  const authorName = config.author.name || 'Lumio';
  const authorInitial = authorName.charAt(0).toUpperCase();
  const bio = config.author.bio
    ?? msg('bio');
  const avatar = renderAuthorAvatar(config.author.avatar, authorInitial);
  const socialLinks = renderSocialLinks(config);
  const statItems = stats
    ? [
        { value: formatStat(stats.articles), label: msg('articles') },
        { value: formatStat(stats.columns), label: msg('columns') },
        { value: formatStat(stats.tags), label: msg('tags') },
        { value: `${Math.max(1, stats.years)}${msg('years')}`, label: msg('writing') },
      ]
    : [
        { value: '128+', label: msg('articles') },
        { value: '24+', label: msg('columns') },
        { value: '15k+', label: msg('readers') },
        { value: `3${msg('years')}+`, label: msg('writing') },
      ];
  const statsHtml = statItems
    .map((item) => `<div class="stat"><div class="stat__n">${esc(item.value)}</div><div class="stat__l">${esc(item.label)}</div></div>`)
    .join('');
  const body = `
    ${renderPageHead('About', msg('aboutLumio'), msg('aboutDesc'), 'about')}
    <main class="page">
      <p class="about-lead">
        ${msg('aboutLead')}
      </p>

      <div class="feat-row">
        <div class="feat">
          <div class="feat__icon i-blue" aria-hidden="true">${uploadIcon()}</div>
          <div class="feat__title">${msg('knowledge')}</div>
          <p class="feat__txt">${msg('knowledgeDesc')}</p>
        </div>
        <div class="feat">
          <div class="feat__icon i-mint" aria-hidden="true">${shieldIcon()}</div>
          <div class="feat__title">${msg('practice')}</div>
          <p class="feat__txt">${msg('practiceDesc')}</p>
        </div>
        <div class="feat">
          <div class="feat__icon i-amber" aria-hidden="true">${usersIcon()}</div>
          <div class="feat__title">${msg('discussion')}</div>
          <p class="feat__txt">${msg('discussionDesc')}</p>
        </div>
        <div class="feat">
          <div class="feat__icon i-violet" aria-hidden="true">${refreshIcon()}</div>
          <div class="feat__title">${msg('updates')}</div>
          <p class="feat__txt">${msg('updatesDesc')}</p>
        </div>
      </div>

      <div class="about-grid">
        <section class="author-card" aria-label="${msg('authorInfo')}">
          <div class="author-card__top">
            <div class="author-card__face" aria-hidden="true">${avatar}</div>
            <div>
              <div class="author-card__name">${esc(authorName)}</div>
              <div class="author-card__role">${msg('indie')}<span class="pip" aria-hidden="true"></span>${msg('writer')}</div>
            </div>
          </div>
          <p class="author-card__bio">${esc(bio)}</p>
          <div class="social" aria-label="${msg('social')}">
            ${socialLinks}
          </div>
        </section>

        <section class="stats" aria-label="${msg('siteStats')}">
          ${statsHtml}
        </section>
      </div>

    </main>`;

  return layout({
    title: `${msg('about')} · ${config.site.title}`,
    description,
    config,
    body,
    active: 'about',
    path: '/about.html',
    jsonLd: [authorEntity(config)],
  });
}

function formatStat(n: number): string {
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}w`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.max(0, n));
}

function renderAuthorAvatar(avatar: string | undefined, fallback: string): string {
  const url = avatar?.trim();
  if (!url) return esc(fallback);
  return `<img src="${escAttr(url)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">`;
}

function renderSocialLinks(config: SiteConfig): string {
  const configured = (config.author.social ?? [])
    .map((link) => ({
      platform: link.platform.trim(),
      url: link.url.trim(),
    }))
    .filter((link) => link.platform && link.url)
    .map((link) => socialAnchor(link.platform, link.url));

  const email = config.author.email?.trim();
  if (email) configured.push(`<a href="mailto:${escAttr(email)}" aria-label="${msg('email')}">${mailIcon()}</a>`);
  if (configured.length > 0) return configured.join('');

  return [
    `<a href="${escAttr(prefix() ? config.site.url.replace(/\/$/, '') + prefix() + '/' : config.site.url)}" aria-label="${msg('blog')}">${docIcon()}</a>`,
    `<a href="${prefix()}/feed.xml" aria-label="RSS">${rssIcon()}</a>`,
  ].join('');
}

function socialAnchor(platform: string, url: string): string {
  const external = /^https?:\/\//i.test(url);
  const rel = external ? ' target="_blank" rel="me noopener noreferrer"' : '';
  return `<a href="${escAttr(url)}" aria-label="${escAttr(platform)}"${rel}>${socialIcon(platform)}</a>`;
}

function socialIcon(platform: string): string {
  const key = platform.toLowerCase();
  if (key.includes('github')) return githubIcon();
  if (key === 'rss' || key.includes('feed')) return rssIcon();
  if (key.includes('mail') || key.includes('email')) return mailIcon();
  if (key.includes('blog') || key.includes('site') || key.includes('web')) return docIcon();
  return linkIcon();
}

function escAttr(value: string): string {
  return esc(value).replace(/"/g, '&quot;');
}

function uploadIcon(): string {
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"></path></svg>';
}

function shieldIcon(): string {
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"></path><path d="M9 12l2 2 4-4"></path></svg>';
}

function usersIcon(): string {
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"></circle><path d="M15 11a3 3 0 1 0 0-6M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5M16 15c2.7.3 5 2 5 5"></path></svg>';
}

function refreshIcon(): string {
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 7M21 3v4h-4"></path></svg>';
}

function githubIcon(): string {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2A10 10 0 0 0 8.8 21.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.5-1.1-4.5-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.5 5 .3.3.6.9.6 1.8v2.7c0 .3.2.6.7.5A10 10 0 0 0 12 2z"></path></svg>';
}

function docIcon(): string {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h11l5 5v11H4z"></path><path d="M14 4v5h5M8 13h8M8 17h6"></path></svg>';
}

function rssIcon(): string {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"></path><circle cx="5" cy="19" r="1.5" fill="currentColor" stroke="none"></circle></svg>';
}

function mailIcon(): string {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"></rect><path d="m4 7 8 5 8-5"></path></svg>';
}

function linkIcon(): string {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14a4 4 0 0 0 6 .5l2-2a4 4 0 0 0-6-6l-1 1"></path><path d="M15 10a4 4 0 0 0-6-.5l-2 2a4 4 0 0 0 6 6l1-1"></path></svg>';
}
