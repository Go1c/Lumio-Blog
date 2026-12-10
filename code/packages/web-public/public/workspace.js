// Shared controls for the statically rendered Blog and Wiki.
export const sectionOf = hit => hit.section === 'docs' || hit.url?.includes('/docs/') ? 'docs' : 'posts';

export function resultPath(hit, prefix) {
  if (typeof hit.url === 'string' && hit.url.startsWith('/')) {
    try {
      const url = new URL(hit.url, location.origin);
      if (url.origin === location.origin) return url.pathname + url.search + url.hash;
    } catch { /* Fall back to the published slug. */ }
  }
  const section = hit.type === 'tag' ? 'tags' : sectionOf(hit);
  return prefix + '/' + section + '/' + encodeURIComponent(hit.slug) + '.html';
}

// Even indices are text nodes, odd indices become <mark> nodes. Other markup stays text.
export function highlightParts(text, query, markedSnippet) {
  const needle = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return markedSnippet && /<mark>/i.test(text)
    ? text.split(/<mark>(.*?)<\/mark>/gis)
    : needle ? text.split(new RegExp('(' + needle + ')', 'gi')) : [text];
}

export function createSearchRequest(localeParams, publish) {
  let timer;
  let request;
  function cancel() {
    clearTimeout(timer);
    request?.abort();
  }
  function update(query) {
    cancel();
    publish(query ? 'searching' : 'startSearch', []);
    if (!query) return;
    const controller = new AbortController();
    request = controller;
    timer = setTimeout(async () => {
      const params = new URLSearchParams({ q: query });
      for (const [key, value] of localeParams()) params.set(key, value);
      try {
        const response = await fetch('/api/search?' + params, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!controller.signal.aborted) publish('', Array.isArray(result.hits) ? result.hits : []);
      } catch {
        if (!controller.signal.aborted) publish('searchFailed', []);
      }
    }, 180);
  }
  return { update, cancel };
}

export async function subscribeEmail(email, source) {
  const response = await fetch('/api/subscribe', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, source })
  });
  if (!response.ok || !(await response.json()).ok) throw new Error('Subscription failed');
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch { /* Fall through to legacy textarea copy. */ }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  try {
    return document.execCommand('copy');
  } finally {
    ta.remove();
  }
}

export function mountCodeCopy(root, translate) {
  if (!root?.querySelectorAll) return 0;
  const label = (key, fallback) => {
    try { return translate?.(key) || fallback; } catch { return fallback; }
  };
  const copyLabel = label('copy', 'Copy');
  const copiedLabel = label('copied', 'Copied');
  const iconSvg =
    '<svg class="code-copy__icon" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"></rect><path d="M10.5 5.5V3.5A1.5 1.5 0 0 0 9 2H3.5A1.5 1.5 0 0 0 2 3.5V9a1.5 1.5 0 0 0 1.5 1.5h2"></path></svg>' +
    '<svg class="code-copy__check" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"></path></svg>';
  let count = 0;
  for (const pre of root.querySelectorAll('.hf-prose pre')) {
    if (pre.classList.contains('mermaid') || pre.closest('.code-wrap')) continue;
    const raw = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
    if (!raw.trim()) continue;
    const parent = pre.parentNode;
    if (!parent) continue;
    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    parent.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.setAttribute('aria-label', copyLabel);
    btn.innerHTML = iconSvg;
    const txt = document.createElement('span');
    txt.className = 'code-copy__txt';
    txt.textContent = copyLabel;
    btn.appendChild(txt);
    let timer = 0;
    btn.addEventListener('click', async () => {
      const text = (pre.querySelector('code')?.textContent ?? pre.textContent ?? '').replace(/\n$/, '');
      const ok = await copyText(text).catch(() => false);
      if (!ok) return;
      btn.classList.add('is-copied');
      btn.setAttribute('aria-label', copiedLabel);
      txt.textContent = copiedLabel;
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.setAttribute('aria-label', copyLabel);
        txt.textContent = copyLabel;
      }, 1800);
    });
    wrap.appendChild(btn);
    count += 1;
  }
  return count;
}

export function rewriteWikiHostLinks(root, currentOrigin, script) {
  if (!script?.dataset?.wikiOrigin || !script.dataset.blogHome) return 0;
  if (currentOrigin !== script.dataset.wikiOrigin) return 0;
  const tabs = root.querySelectorAll('[data-nav-tab="blog"]');
  tabs.forEach(tab => { tab.href = script.dataset.blogHome; });
  return tabs.length;
}

function mountWorkspace() {
  const root = document.documentElement;
  const nav = document.querySelector('.ui-public__nav.nav');
  const syncHeight = () => root.style.setProperty('--nav-h', Math.ceil(nav.getBoundingClientRect().height) + 'px');
  syncHeight();
  if (window.ResizeObserver) new ResizeObserver(syncHeight).observe(nav);
  else window.addEventListener('resize', syncHeight);

  // The Wiki host serves the Wiki index at /. The Tech Blog tabs (topbar + mobile drawer) still lead to the blog home.
  // The brand logo always points to the main Lumio Games platform homepage and is never rewritten.
  rewriteWikiHostLinks(document, location.origin, document.querySelector('script[data-wiki-origin]'));

  function openDialog(dialog) {
    if (dialog.open) return;
    document.querySelector('dialog[open]')?.close();
    dialog.showModal();
  }
  document.querySelectorAll('dialog.lumio-dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target.closest?.('[data-close-dialog]')) return dialog.close();
      const box = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
    });
  });

  const { t, params, prefix } = window.lumioI18n;
  const search = document.getElementById('lumio-search-modal');
  const field = search.querySelector('[data-unified-query]');
  const status = search.querySelector('[data-search-status]');
  const list = search.querySelector('[data-search-hits]');
  const tabs = Array.from(search.querySelectorAll('[data-search-scope]'));
  let scope = 'all';
  let hits = [];
  let state = 'startSearch';

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function highlighted(text, query, markedSnippet) {
    const fragment = document.createDocumentFragment();
    const parts = highlightParts(text, query, markedSnippet);
    parts.forEach((part, index) => {
      if (index % 2) fragment.append(element('mark', part));
      else fragment.append(part);
    });
    return fragment;
  }
  function paintSearch() {
    const docs = hits.filter(hit => sectionOf(hit) === 'docs').length;
    const counts = { all: hits.length, docs, posts: hits.length - docs };
    tabs.forEach(tab => {
      tab.setAttribute('aria-pressed', String(scope === tab.dataset.searchScope));
      tab.querySelector('[data-count]').textContent = counts[tab.dataset.searchScope];
    });
    list.replaceChildren();
    status.textContent = state ? t(state) : counts[scope] ? t('resultCount', counts[scope]) : t('noSearchMatches');
    const query = field.value.trim();
    for (const hit of hits) {
      const section = sectionOf(hit);
      if (scope !== 'all' && section !== scope) continue;
      const row = element('a', '', 'search-hit');
      row.href = resultPath(hit, prefix);
      const badge = element('span', section === 'docs' ? '📘 ' + t('wikiResults') : '📝 ' + t('blogResults'), 'hit-badge');
      const copy = element('span', '', 'search-hit__copy');
      const title = element('strong');
      title.append(highlighted(hit.title || t('untitled'), query, false));
      copy.append(title);
      const snippet = hit.snippets?.at(-1) || hit.summary || '';
      if (snippet) {
        const description = element('span');
        description.append(highlighted(snippet, query, true));
        copy.append(description);
      }
      row.append(badge, copy);
      list.append(row);
    }
  }
  const searchRequest = createSearchRequest(params, (nextState, results) => {
    state = nextState;
    hits = results;
    paintSearch();
  });
  const findHits = () => searchRequest.update(field.value.trim());
  const trigger = nav.querySelector('.search-trigger');
  function openSearch(event) {
    event.preventDefault();
    if (!search.open) {
      scope = 'all';
      field.value = trigger.elements.q.value;
      openDialog(search);
      findHits();
    }
    field.focus();
  }
  trigger.addEventListener('click', openSearch);
  trigger.addEventListener('submit', openSearch);
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') openSearch(event);
  });
  field.addEventListener('input', findHits);
  search.addEventListener('close', searchRequest.cancel);
  tabs.forEach(tab => tab.addEventListener('click', () => {
    scope = tab.dataset.searchScope;
    paintSearch();
  }));

  const sub = document.getElementById('lumio-sub-modal');
  function selectChannel(channel) {
    sub.querySelectorAll('[data-bot-tab]').forEach(tab => {
      const selected = tab.dataset.botTab === channel;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    sub.querySelectorAll('[data-bot-panel]').forEach(panel => { panel.hidden = panel.dataset.botPanel !== channel; });
  }
  selectChannel('wechat');
  document.addEventListener('click', event => {
    const opener = event.target.closest?.('[data-open-subscribe]');
    if (opener) {
      selectChannel(opener.dataset.openSubscribe || 'wechat');
      openDialog(sub);
    }
    const tab = event.target.closest?.('[data-bot-tab]');
    if (tab) selectChannel(tab.dataset.botTab);
  });
  // Arrow navigation for tab sets inside dialogs (channels and the mobile drawer).
  document.addEventListener('keydown', event => {
    const tab = event.target.closest?.('dialog [role="tab"]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const options = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 :
      (options.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length;
    event.preventDefault();
    options[next].click();
    options[next].focus();
  });
  document.querySelectorAll('[data-subscribe-form]').forEach(form => {
    const button = form.querySelector('button');
    const email = form.querySelector('input');
    const output = form.querySelector('output');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (button.disabled || !form.reportValidity()) return;
      button.disabled = true;
      output.textContent = '';
      form.classList.remove('is-sent');
      try {
        await subscribeEmail(email.value.trim(), form.dataset.source);
        form.reset();
        form.classList.add('is-sent');
        output.textContent = t('subscribeSent');
      } catch {
        output.textContent = t('subFailed');
      } finally {
        button.disabled = false;
      }
    });
  });

  const popover = document.querySelector('.cite-popover');
  function preview(event) {
    const cite = event.target.closest?.('.fs-cite[data-preview-title]');
    if (!cite) return;
    for (const part of ['Title', 'Desc', 'Path']) {
      popover.querySelector('[data-cite-' + part.toLowerCase() + ']').textContent = cite.dataset['preview' + part] || '';
    }
    popover.hidden = false;
    const rect = cite.getBoundingClientRect();
    const top = rect.bottom + 8 + popover.offsetHeight > innerHeight ? rect.top - popover.offsetHeight - 8 : rect.bottom + 8;
    popover.style.top = Math.max(8, top) + 'px';
    popover.style.left = Math.max(8, Math.min(innerWidth - popover.offsetWidth - 8, rect.left)) + 'px';
  }
  function hidePreview() { popover.hidden = true; }
  document.addEventListener('mouseover', preview);
  document.addEventListener('focusin', preview);
  document.addEventListener('mouseout', event => {
    const cite = event.target.closest?.('.fs-cite');
    if (cite && !cite.contains(event.relatedTarget)) hidePreview();
  });
  document.addEventListener('focusout', hidePreview);
  window.addEventListener('scroll', hidePreview, { passive: true });
  window.addEventListener('resize', hidePreview);

  mountCodeCopy(document, t);
}

if (typeof document !== 'undefined') mountWorkspace();
