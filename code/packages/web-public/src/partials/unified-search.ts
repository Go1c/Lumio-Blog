import type { SiteConfig } from '@opennote/core';
import { escHtml as esc, translator } from '@opennote/ui/ssg';

export function renderSearchModal(config: SiteConfig): string {
  const t = translator(config.site.language);
  const labels = { all: t('allResults'), docs: '📘 ' + t('wikiResults'), posts: '📝 ' + t('blogResults') };
  const tabs = Object.entries(labels).map(([scope, label]) =>
    `<button type="button" data-search-scope="${scope}" aria-pressed="${scope === 'all'}">${esc(label)} <b data-count>0</b></button>`).join('');
  return `<dialog class="lumio-dialog search-modal" id="lumio-search-modal" aria-label="${esc(t('searchBothHint'))}">
    <div class="dialog-head"><input data-unified-query type="search" enterkeyhint="search" autocomplete="off" aria-label="${esc(t('searchBothHint'))}" placeholder="${esc(t('searchBothHint'))}">
      <button type="button" class="icon-btn" data-close-dialog aria-label="${esc(t('dismiss'))}">×</button></div>
    <div class="search-scopes" role="group" aria-label="${esc(t('contentType'))}">${tabs}</div>
    <p class="search-status" role="status" data-search-status>${esc(t('startSearch'))}</p>
    <div class="search-hits" data-search-hits></div>
  </dialog>`;
}
