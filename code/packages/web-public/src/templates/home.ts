import { msg, prefix } from '../locale-render.js';
import type { NoteRow, SiteConfig } from '@opennote/core';
import { esc, getPlatformGames, layout } from './layout.js';
import { renderHubCard, renderHubPlay } from '../partials/hub.js';
import { authorEntity, organizationEntity, websiteNode } from '../partials/jsonld.js';
import {
  buildLumioArticles,
  renderAdSlot,
  renderArticleCard,
  renderBlogSubnav,
} from './lumio-design.js';

export interface FolderEntry {
  name: string;
  count: number;
}

export interface HomeData {
  posts: NoteRow[];
  byTag: Map<string, NoteRow[]>;
  recentNotes: NoteRow[];
  totalArticles: number;
  totalNotes: number;
  folders: FolderEntry[];
}

export function renderHome(data: HomeData, config: SiteConfig): string {
  const sorted = sortHomePosts(data.posts);
  const articles = buildLumioArticles(sorted, data.byTag);
  const cards = articles.map((article, i) => renderArticleCard(article, '', { pinned: sorted[i]?.featured_on_home === 1 }));
  const adSlot = renderAdSlot(config);
  // 无首页广告时统一放进单一网格，让不同屏宽自然按 4/5/6 列流动；有广告时在首行（4 篇）之后插入
  let articleContent: string;
  if (!cards.length) {
    articleContent = `${renderHomeEmptyState()}${adSlot}`;
  } else if (!adSlot) {
    articleContent = `<div class="grid">${cards.join('')}</div>`;
  } else {
    const firstRow = cards.slice(0, 4).join('');
    const restRows = cards.slice(4).join('');
    articleContent = `<div class="grid grid--lead">${firstRow}</div>${adSlot}${restRows ? `<div class="grid">${restRows}</div>` : ''}`;
  }

  const topTags = [...data.byTag.entries()]
    .filter(([tag, list]) => Boolean(tag.trim()) && list.length > 0)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'zh-Hans-CN'))
    .slice(0, 4);
  const tagTones = [' s-mint', '', ' s-violet', ' s-amber'];
  const quickTags = topTags.length
    ? `<div class="home-quick-tags" aria-label="${msg('filterCategory')}">
        <a class="tag-inline is-current" href="${prefix()}/articles/index.html">${msg('all')}</a>
        ${topTags.map(([tag], idx) => `<a class="tag-inline${tagTones[idx % tagTones.length]}" href="${prefix()}/tags/${esc(encodeURIComponent(tag))}.html">${esc(tag)}</a>`).join('')}
      </div>`
    : '';

  const body = `
    <div class="body">
      <aside class="home-hub" aria-label="${msg('platform')}">
        <h1 class="home-hub__h1">${esc(config.site.title)}</h1>
        <div class="hub-rail home-hub__rail">
          ${renderHubCard('home_rail')}
          ${renderHubPlay(getPlatformGames(), 'home_rail')}
        </div>
      </aside>

      <main class="content">
        <div class="sec-head sec-head--home">
          <div class="sec-head__lead">
            <h2 class="sec-title">${msg('latest')}</h2>
            ${renderBlogSubnav('home')}
          </div>
          <div class="sec-head__actions">
            ${quickTags}
            <a class="sec-more" href="${prefix()}/articles/index.html">${msg('viewAll')}
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h9M8 4l4 4-4 4"></path></svg>
            </a>
          </div>
        </div>
        ${articleContent}
      </main>
    </div>`;

  return layout({
    title: config.site.title,
    description: config.site.description ?? msg('homeDescription'),
    config,
    body,
    active: 'home',
    path: '/',
    jsonLd: [websiteNode(config), organizationEntity(config), authorEntity(config)],
  });
}

/** 首页左栏:创作中心卡 + 平台游戏推荐(替换原来的装饰大图),与文章页左栏同一套组件 */
export const HOME_MOBILE_CSS = `
.sec-title { white-space: nowrap; flex-shrink: 0; }
.body:has(.home-hub) { grid-template-columns: 246px minmax(0, 1fr); }
.home-hub { padding: 30px 0 30px 30px; min-width: 0; }
.home-hub__rail { position: sticky; top: calc(var(--nav-h) + 22px); }
.home-hub__h1 {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}
@media (max-width: 900px) {
  .body:has(.home-hub) { grid-template-columns: minmax(0, 1fr); }
  .home-hub { display: none; }
}
`;

function renderHomeEmptyState(): string {
  return `
        <section class="home-empty" aria-label="${msg('emptyHome')}">
          <h2>${msg('noArticles')}</h2>
          <p>${msg('publishHome')}</p>
        </section>`;
}

function sortHomePosts(posts: NoteRow[]): NoteRow[] {
  return [...posts].sort((a, b) => {
    // 置顶的排最前
    const pinned = Number(b.featured_on_home === 1) - Number(a.featured_on_home === 1);
    if (pinned !== 0) return pinned;
    const quality = Number(isWeakHomePost(a)) - Number(isWeakHomePost(b));
    if (quality !== 0) return quality;
    const date = sortDateMs(b) - sortDateMs(a);
    if (date !== 0) return date;
    return a.slug.localeCompare(b.slug, 'zh-Hans-CN');
  });
}

function isWeakHomePost(n: NoteRow): boolean {
  const title = (n.title ?? '').trim();
  return !title || /^未命名(?:\s+\d+)?$/.test(title) || Number(n.word_count ?? 0) <= 0;
}

/** 按发布时间排:只改标签 / 正文不会让旧文章跑到前面。 */
function sortDateMs(n: NoteRow): number {
  const raw = n.published_at || n.updated_at || n.created_at || '';
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : 0;
}
