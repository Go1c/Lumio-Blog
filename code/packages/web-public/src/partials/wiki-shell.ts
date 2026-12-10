import { platformLinks, type SiteConfig } from '@opennote/core';
import { escHtml as esc } from '@opennote/ui/ssg';
import { msg, prefix } from '../locale-render.js';
import { webUrl, wikiSettings } from '../docs-settings.js';
import { getPlatformGames } from '../templates/layout.js';
import { homeAdsFromConfig } from '../templates/lumio-design.js';
import { renderHubPlay } from './hub.js';
import { stripIndexNodes, treeBranch, treeHtml, type DocTreeNode } from './doc-tree.js';
import { wikiToc, pageOutline } from './wiki-toc.js';

function promoCard(config: SiteConfig): string {
  const custom = wikiSettings(config)?.promo_ad;
  if (custom?.enabled === false) return '';
  const ad = custom ?? homeAdsFromConfig(config).find(a => webUrl(a.cta_href, true));
  const href = webUrl(ad?.cta_href, true);
  if (!ad?.title || !href) return '';
  const ctaLabel = (ad.cta_label || msg('more')).replace(/\s*→+\s*$/, '').trim();
  return `<section class="wiki-ad-card">
    <span class="wiki-ad-card__badge">${esc(custom?.badge || msg('sponsored'))}</span>
    <h3>${esc(ad.title)}</h3>${ad.body ? `<p>${esc(ad.body)}</p>` : ''}
    <a href="${esc(href)}" rel="noopener sponsored" target="_blank">${esc(ctaLabel)} →</a>
  </section>`;
}

export function wikiShell(config: SiteConfig, title: string, nodes: DocTreeNode[], branch: DocTreeNode[],
  article: string, outline: ReturnType<typeof pageOutline>['headings'], isIndex = branch.length === 0): string {
  const links = platformLinks(config);
  const badge = wikiSettings(config)?.space_badge || Array.from(title)[0] || 'V';
  const navNodes = stripIndexNodes(nodes);
  const currentSlug = branch.at(-1)?.doc?.slug;
  const navBranch = isIndex ? [] : currentSlug ? treeBranch(navNodes, currentSlug) : branch;
  const space = `<div class="wiki-space-head"><span class="wiki-space-badge">${esc(badge)}</span>
    <a class="wiki-space-title" href="${prefix()}/docs/index.html" title="${esc(title)}">${esc(title)}</a></div>`;
  const homeEntry = `<a class="wiki-tree__home${isIndex ? ' is-active' : ''}" href="${prefix()}/docs/index.html"${isIndex ? ' aria-current="page"' : ''} title="${esc(title)}"><span aria-hidden="true">🏠</span><span>${esc(msg('home'))} · ${esc(title)}</span></a>`;
  const tree = `<div class="wiki-left__panel"><label class="wiki-filter"><span aria-hidden="true">⌕</span>
    <input type="search" data-tree-filter placeholder="${esc(msg('filterTree'))}" aria-label="${esc(msg('filterTree'))}"></label>
    <nav class="wiki-tree" aria-label="${msg('wikiDirectory')}">${homeEntry}${treeHtml(navNodes, navBranch, isIndex)}</nav></div>`;
  const studioBar = `<a class="wiki-studio-bar" href="${esc(links.studio)}" target="_blank" rel="noopener"><span class="wiki-studio-bar__lead">${esc(msg('wikiStudioLead'))}</span><span class="wiki-studio-bar__dot" aria-hidden="true">·</span><span class="wiki-studio-bar__cta">${esc(msg('studio'))} →</span></a>`;
  const drawerModuleSwitch = `<nav class="drawer-module-switch" aria-label="${msg('mainNav')}"><a class="drawer-module-switch__tab is-active" data-nav-tab="wiki" href="${prefix()}/docs/index.html" aria-current="page">📘 ${msg('wikiTab')}</a><a class="drawer-module-switch__tab" data-nav-tab="blog" href="${prefix()}/">📝 ${msg('techBlog')}</a></nav>`;
  const drawerOfficialLinks = `<div class="drawer-official-links"><a href="${esc(links.platform)}/" target="_blank" rel="noopener">${esc(msg('gamesHome'))}</a><span aria-hidden="true">·</span><a href="${esc(links.platform)}/rank?section=live" target="_blank" rel="noopener">${esc(msg('liveLobby'))}</a><span aria-hidden="true">·</span><a href="${esc(links.platform)}/rank" target="_blank" rel="noopener">${esc(msg('leaderboard'))}</a></div>`;
  return `<div class="wiki-grid">
    <aside class="wiki-left" aria-label="${msg('docNav')}">
      ${space}${tree}${studioBar}
      <div class="wiki-resizer" role="separator" tabindex="0" aria-orientation="vertical" aria-label="${msg('wikiDirectory')}"
        aria-valuemin="220" aria-valuemax="500" aria-valuenow="306" data-wiki-resizer></div>
      <button type="button" class="wiki-edge-toggle" data-toggle-tree aria-expanded="true"
        data-collapse="${esc(msg('collapseTree'))}" data-expand="${esc(msg('expandTreeShort'))}" title="${esc(msg('collapseTree'))}" aria-label="${esc(msg('collapseTree'))}">
        <span class="wiki-edge-toggle__txt">${msg('expandTreeShort')}</span><span class="wiki-edge-toggle__arrow" aria-hidden="true">‹</span></button>
    </aside>
    <article class="wiki-main doc-article">${article}</article>
    <aside class="wiki-right" aria-label="${msg('pageInfo')}">
      ${wikiToc(outline)}${renderHubPlay(getPlatformGames(), 'left_rail')}${promoCard(config)}
    </aside>
  </div>
  <dialog id="wiki-drawer" class="lumio-dialog wiki-drawer" aria-label="${msg('wikiDirectory')}">
    <header class="dialog-head drawer-top">${drawerModuleSwitch}<button type="button" class="icon-btn" data-close-dialog aria-label="${msg('dismiss')}">×</button></header>
    ${space}
    <div class="drawer-tabs" role="tablist">
      <button type="button" role="tab" data-drawer-tab="tree" id="drawer-tree-tab" aria-controls="drawer-tree" aria-selected="true">📚 ${msg('wikiDirectory')}</button>
      <button type="button" role="tab" data-drawer-tab="toc" id="drawer-toc-tab" aria-controls="drawer-toc" aria-selected="false" tabindex="-1">📑 ${msg('pageOutline')}</button>
    </div>
    <div role="tabpanel" id="drawer-tree" aria-labelledby="drawer-tree-tab">${tree}</div>
    <div role="tabpanel" id="drawer-toc" aria-labelledby="drawer-toc-tab" hidden>${wikiToc(outline, true)}</div>
    <footer class="drawer-foot">${studioBar}${drawerOfficialLinks}</footer>
  </dialog>`;
}
