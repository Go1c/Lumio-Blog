import { jsMessage, msg } from '../locale-render.js';
import { encodedSlug, type NoteRow, type SiteConfig } from '@opennote/core';
import { layout, esc } from './layout.js';
import { collectionEntities } from '../partials/jsonld.js';
import {
  buildLumioArticles,
  categoryCounts,
  renderArticleRow,
  renderEmptyState,
  renderHotTags,
  renderPageHead,
  renderRecentArticles,
} from './lumio-design.js';

export function renderArticles(
  posts: NoteRow[],
  byTag: Map<string, NoteRow[]>,
  config: SiteConfig,
): string {
  const hasPosts = posts.length > 0;
  const ARTICLES_PATH = '/articles/index.html';
  const ARTICLES_DESC = msg('articlesDesc');
  const jsonLd = collectionEntities({
    config,
    path: ARTICLES_PATH,
    name: `${msg('allArticles')} · ${config.site.title}`,
    description: ARTICLES_DESC,
    items: posts.map((p) => ({ title: p.title, path: `/posts/${encodedSlug(p)}.html` })),
  });

  if (!hasPosts) {
    const body = `
    ${renderPageHead('All Articles', msg('articles'), msg('articlesDesc'), 'articles')}
    <main class="page">
      ${renderEmptyState()}
    </main>`;
    return layout({
      title: `${msg('allArticles')} · ${config.site.title}`,
      description: ARTICLES_DESC,
      config,
      body,
      active: 'articles',
      path: ARTICLES_PATH,
      jsonLd,
    });
  }

  const articles = buildLumioArticles(posts, byTag);
  const total = articles.length;
  const counts = categoryCounts(articles);
  const chips = [
    `<button class="chip is-active" type="button" data-filter="${msg('all')}" data-cat="${msg('all')}">${msg('all')}<span class="chip__n">${total}</span></button>`,
    ...counts.map(
      ({ name, count }) =>
        `<button class="chip" type="button" data-filter="${esc(name)}" data-cat="${esc(name)}">${esc(name)}<span class="chip__n">${count}</span></button>`,
    ),
  ].join('');
  const rows = articles.map((article) => renderArticleRow(article)).join('');
  const hotTags = [...byTag.entries()]
    .filter(([, list]) => list.length > 0)
    .map(([name, list]) => ({ name, count: list.length }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-Hans-CN'));

  const body = `
    ${renderPageHead('All Articles', msg('articles'), msg('articlesDesc'), 'articles')}
    <main class="page">
      <div class="layout">
        <div>
          <div class="list-bar">
            <div class="chips" role="toolbar" aria-label="${msg('filterCategory')}">${chips}</div>
            <button class="sortbox" id="article-sort" type="button" aria-label="${msg('sort')}">
              <span id="article-sort-label">${msg('newest')}</span>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"></path></svg>
            </button>
          </div>
          <div class="alist" id="article-list">${rows}</div>
          <p class="lumio-empty" id="article-empty" hidden>${msg('emptyCategory')}</p>
        </div>
        <aside>
          <div class="side-card">
            <div class="side-card__title">${msg('hotTags')}</div>
            <div class="rank">${renderHotTags(hotTags, 8, 'empty')}</div>
          </div>
          <div class="side-card">
            <div class="side-card__title">${msg('recent')}</div>
            <div class="recent">${renderRecentArticles(articles)}</div>
          </div>
        </aside>
      </div>
    </main>
    <script>
      (function(){
        var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
        var list = document.getElementById('article-list');
        var rows = Array.prototype.slice.call(document.querySelectorAll('#article-list .arow'));
        var empty = document.getElementById('article-empty');
        var sort = document.getElementById('article-sort');
        var sortLabel = document.getElementById('article-sort-label');
        var curCat = ${jsMessage('all')};
        var curSort = 'new';
        function views(row){
          var raw = row.getAttribute('data-views') || '0';
          var n = parseFloat(raw);
          if (!isFinite(n)) return 0;
          return /k/i.test(raw) ? n * 1000 : n;
        }
        function render(){
          if (!list) return;
          var visible = 0;
          var sorted = rows.slice().sort(function(a, b){
            if (curSort === 'hot') return views(b) - views(a);
            return (b.getAttribute('data-date') || '').localeCompare(a.getAttribute('data-date') || '');
          });
          sorted.forEach(function(row){
            var show = curCat === ${jsMessage('all')} || row.getAttribute('data-cat') === curCat;
            row.classList.toggle('is-filtered-out', !show);
            if (show) visible += 1;
            list.appendChild(row);
          });
          if (empty) empty.hidden = visible !== 0;
        }
        function apply(cat){
          curCat = cat;
          chips.forEach(function(chip){ chip.classList.toggle('is-active', chip.getAttribute('data-filter') === cat); });
          render();
        }
        chips.forEach(function(chip){
          chip.addEventListener('click', function(){ apply(chip.getAttribute('data-filter') || ${jsMessage('all')}); });
        });
        if (sort) sort.addEventListener('click', function(){
          curSort = curSort === 'new' ? 'hot' : 'new';
          if (sortLabel) sortLabel.textContent = curSort === 'new' ? ${jsMessage('newest')} : ${jsMessage('mostRead')};
          render();
        });
        var initial = new URLSearchParams(location.search).get('cat') || ${jsMessage('all')};
        apply(initial);
      })();
    </script>`;

  return layout({
    title: `${msg('allArticles')} · ${config.site.title}`,
    description: ARTICLES_DESC,
    config,
    body,
    active: 'articles',
    path: ARTICLES_PATH,
    jsonLd,
  });
}
