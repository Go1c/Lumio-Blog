import { msg, prefix } from '../locale-render.js';
import { encodedSlug, type NoteRow } from '@opennote/core';
import { esc } from '../templates/layout.js';

/** ISO 日期 (YYYY-MM-DD) */
export function isoDate(n: NoteRow): string {
  return (n.published_at ?? n.updated_at).slice(0, 10);
}

/** 短日期 (MM-DD) */
export function shortDate(iso: string): string {
  return iso.length >= 10 ? iso.slice(5, 10) : iso;
}

/** 取得文章主标签(用于"系列") */
export function pickPrimaryTag(byTag: Map<string, NoteRow[]>, slug: string): string | null {
  for (const [tag, notes] of byTag) {
    if (notes.some((n) => n.slug === slug)) return tag;
  }
  return null;
}

/** 渲染单个标签 chip(链接) */
export function tagChip(tag: string, opts: { hot?: boolean; size?: 'sm' } = {}): string {
  const cls = `ui-tag${opts.hot ? ' ui-tag--accent' : ''}`;
  const style = opts.size === 'sm' ? ' style="font-size:11px"' : '';
  return `<a class="${cls}" href="${prefix()}/tags/${esc(encodeURIComponent(tag))}.html"${style}>#${esc(tag)}</a>`;
}

/** 文章卡片 — 横排紧凑列表(home / tag 复用) */
export function compactArticleRow(n: NoteRow): string {
  const iso = isoDate(n);
  return `
    <article class="wsa-row">
      <time datetime="${esc(iso)}" class="wsa-row__date hf-mono hf-tiny hf-faint">${esc(shortDate(iso))}</time>
      <div class="wsa-row__main">
        <h3 class="wsa-row__title"><a href="${prefix()}/posts/${esc(encodedSlug(n))}.html">${esc(n.title)}</a></h3>
        ${n.summary ? `<p class="wsa-row__sum">${esc(n.summary)}</p>` : ''}
      </div>
      <div class="wsa-row__meta hf-mono hf-tiny hf-faint" aria-hidden="true">
        ${n.reading_minutes} min<br>${n.word_count} ${msg('words')}
      </div>
      <span class="sr-only">${msg('readingTime')} ${n.reading_minutes} ${msg('minutes')}, ${n.word_count} ${msg('words')}</span>
    </article>`;
}

/** 安全获取 NoteRow 标签集合(从 byTag map 倒查) */
export function tagsForSlug(byTag: Map<string, NoteRow[]>, slug: string): string[] {
  const out: string[] = [];
  for (const [tag, notes] of byTag) {
    if (notes.some((n) => n.slug === slug)) out.push(tag);
  }
  return out;
}

/**
 * 按句边界将超长文章 description 截断到 maxLen（默认 160）字以内。
 * 优先取最后一个落入 [minLen, maxLen] 的完整句子（中文 `。！？` 及随附闭合引号，
 * 或英文 `.!?` 后接空白/结尾，避免在域名或版本号的小数点处截断）；
 * 无合适句边界时退回子句标点或词边界并补省略号，保证结果长度 <= maxLen。
 */
export function truncateDescription(raw: string, maxLen = 160): string {
  const text = raw.replace(/\s+/g, ' ').trim();
  if (!text || text.length <= maxLen) return text;

  const minLen = Math.min(40, Math.floor(maxLen * 0.35));
  const windowText = text.slice(0, maxLen);

  // 1. 优先按完整句边界截断
  let sentenceEnd = -1;
  const sentenceRe = /(?:[。！？][”’」』）》】]?|[!?](?=\s|$)|\.(?=\s|$))/g;
  let match: RegExpExecArray | null;
  while ((match = sentenceRe.exec(windowText)) !== null) {
    const end = match.index + match[0].length;
    if (end <= maxLen) sentenceEnd = end;
  }
  if (sentenceEnd >= minLen) {
    return windowText.slice(0, sentenceEnd).trim();
  }

  // 2. 无句边界时按子句标点截断并补省略号
  const ellipsisLimit = Math.max(1, maxLen - 1);
  const clauseWindow = text.slice(0, ellipsisLimit);
  let clauseEnd = -1;
  const clauseRe = /[；，;,:：]/g;
  while ((match = clauseRe.exec(clauseWindow)) !== null) {
    if (match.index >= minLen) clauseEnd = match.index;
  }
  if (clauseEnd >= minLen) {
    return `${clauseWindow.slice(0, clauseEnd).trimEnd()}…`;
  }

  // 3. 英文词边界兜底，避免在单词中间截断
  const lastSpace = clauseWindow.lastIndexOf(' ');
  if (lastSpace >= minLen) {
    return `${clauseWindow.slice(0, lastSpace).trimEnd()}…`;
  }

  return `${clauseWindow.trimEnd()}…`;
}
