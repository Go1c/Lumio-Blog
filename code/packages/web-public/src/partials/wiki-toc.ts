import { escHtml as esc } from '@opennote/ui/ssg';
import { slugifyHeading } from '@opennote/obsidian';
import { msg } from '../locale-render.js';

export function stripHeadingAnchors(html: string): string {
  return html.replace(
    /<a\b[^>]*\bclass\s*=\s*(?:"[^"]*\bheading-anchor\b[^"]*"|'[^']*\bheading-anchor\b[^']*')[^>]*>[\s\S]*?<\/a>/gi,
    '',
  );
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    });
}

export function htmlToText(html: string): string {
  const withSpaces = html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|blockquote|pre|tr|dt|dd)>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  return decodeHtmlEntities(withSpaces).replace(/\s+/g, ' ').trim();
}

interface Heading {
  level: 2 | 3;
  id: string;
  text: string;
}

/** Older HTML can have headings without IDs. Give these real, collision-free destinations. */
export function pageOutline(body: string) {
  const headings: Heading[] = [];
  const ids = new Set(Array.from(body.matchAll(/\sid\s*=\s*(["'])(.*?)\1/gi), m => m[2]));
  const html = body.replace(/<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (full, level, attrs, inner) => {
    const text = htmlToText(stripHeadingAnchors(inner));
    if (!text) return full;
    const existing = /\sid\s*=\s*(["'])(.*?)\1/i.exec(attrs)?.[2];
    let id = existing ? decodeHtmlEntities(existing) : '';
    if (!id) {
      const base = slugifyHeading(text);
      let suffix = 1;
      id = base;
      while (ids.has(id)) id = base + '-' + suffix++;
      ids.add(id);
    }
    headings.push({ level: level === '2' ? 2 : 3, id, text });
    return existing ? full : `<h${level}${attrs.replace(/\sid\s*=\s*(["'])\1/i, '')} id="${esc(id)}">${inner}</h${level}>`;
  });
  return { html, headings };
}

export function wikiToc(headings: readonly Heading[], drawer = false): string {
  if (!headings.length) return drawer ? `<p>${msg('noOutline')}</p>` : '';
  const groups: { head: Heading; subs: Heading[] }[] = [];
  for (const h of headings) {
    const previous = groups.at(-1);
    if (h.level === 3 && previous?.head.level === 2) previous.subs.push(h);
    else groups.push({ head: h, subs: [] });
  }
  const link = (h: Heading) => `<a class="toc__link${h.level === 3 ? ' toc__link--sub' : ''}" href="#${esc(h.id)}">${esc(h.text)}</a>`;
  const smart = !drawer && headings.length > 6;
  return `<section class="side-card toc${smart ? ' is-smart-fold' : ''}">
    <div class="toc__head"><strong class="toc__title"><span aria-hidden="true">📑 </span>${msg('pageOutline')}</strong><span class="toc__count">${headings.length}</span>
      ${smart ? `<button type="button" data-toggle-toc data-expand="${esc(msg('expandAllToc'))}" data-fold="${esc(msg('smartFoldToc'))}" aria-expanded="false">${msg('expandAllToc')}</button>` : ''}</div>
    <nav class="toc__list" aria-label="${esc(msg('pageOutline'))}">
    ${groups.map(({ head, subs }, i) => `<div class="toc-group${i === 0 ? ' is-active-group' : ''}">
      <div class="toc-group__h2">${link(head)}${subs.length ? `<span class="toc-group__sub-badge">+${subs.length}</span>` : ''}</div>
      ${subs.length ? `<div class="toc-group__subs">${subs.map(link).join('')}</div>` : ''}</div>`).join('')}
    </nav></section>`;
}
