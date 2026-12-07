import { msg, prefix } from '../locale-render.js';
import { encodedSlug, type NoteRow, type SiteConfig } from '@opennote/core';
import { layout, esc } from './layout.js';
import { isoDate } from '../partials/shared.js';

/**
 * 文件夹归档页 — 列出该 vault 顶层文件夹下所有 public 笔记,按年分组。
 *
 * 路由:/folders/<encodeURIComponent(name)>.html
 *
 * 设计上是 tag.ts 的孪生页面;只是数据来源是 source_path 前缀,不是 tag 关联。
 * 复用 .wsa-tag__* CSS 类,语义上是同种「集合归档」。
 */
export function renderFolderPage(
  folder: string,
  notes: NoteRow[],
  allFolders: Array<{ name: string; count: number }>,
  config: SiteConfig,
): string {
  const byYear = new Map<string, NoteRow[]>();
  for (const n of notes) {
    const year = isoDate(n).slice(0, 4);
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year)!.push(n);
  }
  const years = [...byYear.keys()].sort((a, b) => (a < b ? 1 : -1));

  const yearSections = years
    .map((y) => {
      const list = byYear.get(y)!;
      const rows = list
        .map((n) => {
          const iso = isoDate(n);
          const md = iso.length >= 10 ? iso.slice(5, 10) : iso;
          return `
            <article class="wsa-tag__row hf-hover">
              <time datetime="${esc(iso)}" class="wsa-tag__date hf-mono hf-tiny hf-faint">${esc(md)}</time>
              <div class="wsa-tag__main">
                <h3 class="wsa-tag__title"><a href="${prefix()}/posts/${esc(encodedSlug(n))}.html">${esc(n.title)}</a></h3>
                ${n.summary ? `<p class="wsa-tag__sum hf-tiny hf-muted">${esc(n.summary)}</p>` : ''}
                <p class="hf-mono hf-tiny hf-faint" style="margin:4px 0 0">📁 ${esc(n.source_path)}</p>
              </div>
              <div class="wsa-tag__meta hf-mono hf-tiny hf-faint">
                <span aria-label="${msg('readingTime')} ${n.reading_minutes} ${msg('minutes')}">${n.reading_minutes} min</span>
              </div>
            </article>`;
        })
        .join('');
      return `
        <section class="wsa-tag__year" aria-labelledby="wsa-y-${esc(y)}">
          <header class="wsa-tag__year-head">
            <h2 id="wsa-y-${esc(y)}" class="wsa-tag__year-h">${esc(y)}</h2>
            <span class="hf-mono hf-tiny hf-faint">${list.length} ${msg('items')}</span>
          </header>
          ${rows}
        </section>`;
    })
    .join('');

  // 兄弟文件夹(用于侧栏跳转)
  const others = allFolders.filter((f) => f.name !== folder);
  const othersHtml = others
    .map(
      (f) =>
        `<li><a class="ui-tag" href="${prefix()}/folders/${esc(encodeURIComponent(f.name))}.html" style="font-size:11px">📁 ${esc(f.name)}<span class="hf-mono hf-faint" aria-hidden="true" style="margin-left:3px;font-size:10px">${f.count}</span></a></li>`,
    )
    .join('');

  // 文件夹下最新 3 篇
  const top = [...notes]
    .sort((a, b) => (isoDate(a) < isoDate(b) ? 1 : -1))
    .slice(0, 3);
  const topHtml = top
    .map(
      (n, i) => `
        <a class="wsa-tag__hot ${i ? 'wsa-tag__hot--bordered' : ''}" href="${prefix()}/posts/${esc(encodedSlug(n))}.html">
          <div class="wsa-tag__hot-title hf-sm">${esc(n.title)}</div>
          <div class="wsa-tag__hot-meta hf-mono hf-tiny hf-faint">${n.reading_minutes} min · ${n.word_count} ${msg('words')}</div>
        </a>`,
    )
    .join('');

  const totalWords = notes.reduce((s, n) => s + n.word_count, 0);
  const lastUpdated = notes
    .map((n) => isoDate(n))
    .sort((a, b) => (a < b ? 1 : -1))[0];

  const description = `${msg('folderDescription', folder)}`;

  const body = `
    <div class="wsa-tag">
      <header class="wsa-tag__head">
        <div class="hf-blob wsa-tag__blob" aria-hidden="true"></div>
        <div class="wsa-tag__head-inner">
          <div class="hf-mono hf-tiny hf-muted wsa-tag__crumbs"><a href="${prefix()}/">${msg('home')}</a> / <a href="${prefix()}/folders/index.html">${msg('allFolders')}</a> /</div>
          <h1 class="wsa-tag__h"><span aria-hidden="true">📁</span> ${esc(folder)}</h1>
          <p class="wsa-tag__desc">${esc(description)}</p>
          <ul class="wsa-tag__stats" aria-label="${msg('stats')}">
            <li><b class="hf-mono">${notes.length}</b> ${msg('articles')}</li>
            <li aria-hidden="true">·</li>
            <li><b class="hf-mono">${totalWords.toLocaleString('en-US')}</b> ${msg('words')}</li>
            ${lastUpdated ? `<li aria-hidden="true">·</li><li>${msg('recent')} <time datetime="${esc(lastUpdated)}" class="hf-mono">${esc(lastUpdated)}</time></li>` : ''}
            <li class="wsa-tag__stats-spacer" aria-hidden="true"></li>
            <li><a class="ui-btn ui-btn--sm" href="${prefix()}/feed.xml" aria-label="${msg('rss')}">RSS</a></li>
          </ul>
        </div>
      </header>

      <div class="wsa-tag__grid">
        <main class="wsa-tag__main" aria-label="${msg('folderNotes', esc(folder))}">
          ${yearSections || `<p class="hf-muted">${msg('emptyFolder')}</p>`}
        </main>

        <aside class="wsa-tag__side" aria-label="${msg('related')}">
          ${
            othersHtml
              ? `<div class="wsa-side__h hf-mono hf-tiny">▸ ${msg('otherFolders')}</div>
                 <ul class="wsa-tag__related">${othersHtml}</ul>`
              : ''
          }
          ${
            topHtml
              ? `<div class="wsa-side__h hf-mono hf-tiny">▸ ${msg('recent')}</div>
                 <div class="wsa-tag__hot-list">${topHtml}</div>`
              : ''
          }
        </aside>
      </div>
    </div>`;

  return layout({
    title: `📁 ${folder} · ${config.site.title}`,
    description,
    config,
    body,
    path: `/folders/${encodeURIComponent(folder)}.html`,
  });
}

/**
 * 文件夹索引页:列出全部文件夹。
 */
export function renderFolderIndex(
  folders: Array<{ name: string; count: number }>,
  config: SiteConfig,
): string {
  const items = [...folders]
    .sort((a, b) => b.count - a.count)
    .map(
      (f) => {
        const hot = f.count >= 5;
        return `<li><a class="ui-tag${hot ? ' ui-tag--accent' : ''}" href="${prefix()}/folders/${esc(encodeURIComponent(f.name))}.html" aria-label="${msg('folderItems', esc(f.name), f.count)}">📁 ${esc(f.name)} <span class="hf-mono hf-faint" aria-hidden="true" style="margin-left:4px;font-size:11px">${f.count}</span></a></li>`;
      },
    )
    .join('');
  const body = `
    <div class="wsa-tagindex">
      <header class="wsa-tagindex__head">
        <h1 class="wsa-tagindex__title"><span aria-hidden="true">📂</span> ${msg('allFolders')}</h1>
        <p class="hf-muted">${msg('folderCount', folders.length)}</p>
      </header>
      <ul class="wsa-tagindex__list" aria-label="${msg('allFolders')}">${items || `<li>${msg('none')}</li>`}</ul>
    </div>`;
  return layout({
    title: `${msg('folders')} · ${config.site.title}`,
    description: msg('allFolders'),
    config,
    body,
    path: '/folders/index.html',
  });
}
