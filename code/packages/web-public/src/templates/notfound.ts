import { msg, prefix } from '../locale-render.js';
import { encodedSlug, type NoteRow, type SiteConfig } from '@opennote/core';
import { layout, esc } from './layout.js';
import { isoDate } from '../partials/shared.js';

export type NotFoundReason = 'missing' | 'private' | 'short-revoked' | 'expired';

export interface NotFoundData {
  /** 4 种 404 场景 */
  reason: NotFoundReason;
  /** 用户尝试访问的 slug 或 short_id(用于诊断卡片) */
  attempted?: string;
  /** 已 resolve 的内部 ID(可选,用于诊断展示) */
  resolvedId?: string;
  /** 推荐文章 — 比如 popular_posts */
  popular?: NoteRow[];
}

/**
 * 404 页 — 4 种场景区分
 * 对应设计稿: doc/prototype/hf-extras.jsx §5 HFNotFound
 */
export function renderNotFound(data: NotFoundData, config: SiteConfig): string {
  const { reason, attempted, resolvedId, popular = [] } = data;

  const TITLES: Record<NotFoundReason, string> = {
    missing: msg('missing'),
    private: msg('restricted'),
    'short-revoked': msg('revoked'),
    expired: msg('expired'),
  };

  const SUBTITLES: Record<NotFoundReason, string> = {
    missing: msg('missingDesc'),
    private: msg('privateDesc'),
    'short-revoked': msg('revokedDesc'),
    expired: msg('expiredDesc'),
  };

  // 诊断卡 — 按 reason 分流
  const diag = diagnosticRows(reason, attempted, resolvedId)
    .map(
      (row) => `
        <div class="wsa-404__diag-row">
          <span class="wsa-404__diag-key" style="color:var(--${row.color})">${esc(row.icon)} ${esc(row.label)}</span>
          <span class="hf-muted">${row.value}</span>
        </div>`,
    )
    .join('');

  const popularHtml = popular
    .slice(0, 3)
    .map((n) => {
      const iso = isoDate(n);
      return `
        <li>
          <a class="wsa-404__alt hf-hover" href="${prefix()}/posts/${esc(encodedSlug(n))}.html">
            <div class="wsa-404__alt-title">${esc(n.title)}</div>
            <div class="wsa-404__alt-meta hf-tiny hf-muted">
              <time datetime="${esc(iso)}">${esc(iso)}</time>
              <span aria-hidden="true"> · </span>
              <span aria-label="${msg('readingTime')} ${n.reading_minutes} ${msg('minutes')}">${n.reading_minutes} min</span>
            </div>
          </a>
        </li>`;
    })
    .join('');

  const body = `
    <div class="wsa-404">
      <div class="wsa-404__visual" aria-hidden="true">
        <div class="wsa-404__big">4<span style="color:var(--accent)">0</span>4</div>
        <div class="wsa-404__big wsa-404__big--ghost">404</div>
      </div>

      <h1 class="wsa-404__title">${esc(TITLES[reason])}</h1>
      <p class="wsa-404__sub">${esc(SUBTITLES[reason])}</p>

      <section class="wsa-404__diag" aria-label="${msg('diagnostics')}">
        <div class="wsa-side__h hf-mono hf-tiny">▸ ${msg('diagnosis')}</div>
        <div class="wsa-404__diag-body hf-mono">${diag}</div>
      </section>

      <div class="wsa-404__cta">
        <a class="ui-btn ui-btn--primary" href="${prefix()}/"><span aria-hidden="true">⌂</span> ${msg('backHome')}</a>
        <a class="ui-btn" href="${prefix()}/tags/index.html"><span aria-hidden="true">#</span> ${msg('browseTags')}</a>
        ${
          config.author.email
            ? `<a class="ui-btn" href="mailto:${esc(config.author.email)}">${msg('contact')}</a>`
            : ''
        }
      </div>

      ${
        popularHtml
          ? `<section class="wsa-404__alts" aria-labelledby="wsa-404-alts-h">
              <div id="wsa-404-alts-h" class="wsa-side__h hf-mono hf-tiny">▸ ${msg('lookingFor')}</div>
              <ul class="wsa-404__alts-list">${popularHtml}</ul>
            </section>`
          : ''
      }
    </div>`;

  return layout({
    title: `404 · ${config.site.title}`,
    description: msg('notFound'),
    config,
    body,
    noindex: true,
    path: '/404.html',
  });
}

interface DiagRow {
  icon: string;
  label: string;
  color: string;
  value: string;
}

function diagnosticRows(
  reason: NotFoundReason,
  attempted: string | undefined,
  resolvedId: string | undefined,
): DiagRow[] {
  const target = attempted ? esc(attempted) : 'unknown';
  switch (reason) {
    case 'missing':
      return [
        { icon: '✗', label: 'not found', color: 'danger-text', value: `slug = "${target}"` },
        { icon: '·', label: 'hint', color: 'ink-4', value: msg('checkUrl') },
      ];
    case 'private':
      return [
        { icon: '✓', label: 'resolved', color: 'ok-text', value: `slug = "${target}"` },
        ...(resolvedId
          ? [{ icon: '✓', label: 'found', color: 'ok-text', value: `note id = ${esc(resolvedId)}` }]
          : []),
        {
          icon: '✗',
          label: 'blocked',
          color: 'danger-text',
          value: `visibility = <b style="color:var(--danger-text)">private</b>`,
        },
        { icon: '·', label: 'hint', color: 'ink-4', value: msg('ownerHint') },
      ];
    case 'short-revoked':
      return [
        { icon: '✓', label: 'resolved', color: 'ok-text', value: `short_id = "${target}"` },
        {
          icon: '✗',
          label: 'revoked',
          color: 'danger-text',
          value: msg('revokedHint'),
        },
        { icon: '·', label: 'hint', color: 'ink-4', value: msg('findCanonical') },
      ];
    case 'expired':
      return [
        { icon: '✓', label: 'resolved', color: 'ok-text', value: `slug = "${target}"` },
        { icon: '✗', label: 'expired', color: 'danger-text', value: msg('expiredHint') },
        { icon: '·', label: 'hint', color: 'ink-4', value: msg('tryHome') },
      ];
    default:
      return [];
  }
}
