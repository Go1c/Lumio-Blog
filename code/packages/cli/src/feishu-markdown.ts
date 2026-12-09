import { descendants, elements, plainText, readDocument, type Element, type XmlNode } from './feishu-xml.js';

export interface FeishuCatalogEntry {
  slug: string;
  title: string;
  /** Markdown file relative to the destination directory. */
  targetPath?: string;
  doc_order?: number;
  doc_status?: string;
  doc_parent?: string;
}

export interface FeishuConvertOptions {
  docId?: string;
  catalog?: ReadonlyMap<string, FeishuCatalogEntry>;
  /** Download token, ID or original path mapped to its local SHA-256 filename. */
  assets?: ReadonlyMap<string, string>;
  strict?: boolean;
  /** Exact leading block text or XML template, excluding the document title. */
  stripPromoHeader?: string;
}

export interface FeishuConvertResult {
  markdown: string;
  warnings: string[];
  localizedAssets: string[];
  unresolvedCites: string[];
}

type Document = ReturnType<typeof readDocument>;

function slugify(value: string): string {
  return value.toLowerCase().replace(/['"]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '').slice(0, 80);
}

export function pageMetadata(doc: Document, id?: string, fallbackTitle?: string): FeishuCatalogEntry {
  const title = doc.title || fallbackTitle || id || 'Untitled';
  const slug = doc.slug || slugify(title) || slugify(fallbackTitle || id || 'untitled');
  return { title, slug: slug || 'untitled' };
}

export function isMedia(n: Element): boolean {
  return n.name === 'image' || n.name === 'img' || n.name === 'whiteboard';
}

export function mediaKeys({ attrs }: Element): string[] {
  return [attrs.path, attrs.preview, attrs.src, attrs.token, attrs.id, attrs.url, attrs.href, attrs.name]
    .filter((key): key is string => !!key);
}

interface RenderContext {
  opts: FeishuConvertOptions;
  mediaUrls: Map<string, string>;
  warnings: Set<string>;
  localizedAssets: Set<string>;
  unresolvedCites: Set<string>;
}

function feishuDownload(url: string): boolean {
  return /^https?:\/\/(?:[\w.-]+\.)?feishu\.cn(?::\d+)?\/(?:space\/api\/box\/|(?:open-apis\/)?drive\/v\d+\/medias\/|[^\s?#]*\/download(?:[/?#]|$))/i.test(url);
}

function cleanText(value: string, ctx: RenderContext): string {
  if (!/https?:\/\//i.test(value)) return value;
  for (const [original, local] of ctx.mediaUrls) value = value.replaceAll(original, local);
  return value.replace(/https?:\/\/[^\s<>"'()[\]，。]+/gi, url => feishuDownload(url) ? '' : url);
}

function escapeText(value: string): string {
  return value.replace(/[\\`*_\[\]~]/g, '\\$&').replace(/<(?=[!/?a-z])/gi, '&lt;');
}

function paragraph(n: Element, ctx: RenderContext): string {
  const text = n.children.map(child => inline(child, ctx)).join('').trim();
  // Text demonstrating a Markdown block should remain an ordinary paragraph.
  return text.replace(/^(#{1,6}(?=\s|$)|>|:::(?=\s|$)|[-+](?=\s)|-{3,}$)/gm, '\\$1')
    .replace(/^(\d{1,9})([.)])(?=\s)/gm, '$1\\$2');
}

function colorOf({ attrs }: Element, fallback: string): string {
  const value = attrs['background-color'] || attrs.background_color || attrs.backgroundColor || attrs.background ||
    attrs['bg-color'] || attrs.bg || attrs.color || attrs['border-color'] || attrs['text-color'] || fallback;
  const hue = value.trim().toLowerCase().replace(/^(light|medium|dark)[-_ ]?/, '');
  if (hue === 'yellow' || hue === 'orange') return 'amber';
  if (hue === 'grey') return 'gray';
  if (hue === 'violet') return 'purple';
  return hue;
}

function fence(text: string, minimum: number): string {
  const runs = text.match(/`+/g) ?? [];
  return '`'.repeat(runs.reduce((width, run) => Math.max(width, run.length + 1), minimum));
}

function link(label: string, href: string | undefined, ctx: RenderContext, suffix = ''): string {
  const url = cleanText(href ?? '', ctx).trim();
  if (!url || /[\x00-\x1f\\]/.test(url)) return label;
  if (/^[\w+.-]+:/.test(url) && !/^(https?:|mailto:|tel:)/i.test(url)) return label;
  const dest = url.replace(/[()<>"\s]/gu, c => c === '(' ? '%28' : c === ')' ? '%29' : encodeURIComponent(c));
  return `[${label}](${dest})${suffix}`;
}

function media(n: Element, ctx: RenderContext): string {
  const keys = mediaKeys(n);
  const alt = escapeText(cleanText(n.attrs.alt || n.attrs.caption || n.attrs.name ||
    (n.name === 'whiteboard' ? 'Whiteboard' : 'Image'), ctx).replace(/\s+/g, ' ').trim());
  for (const key of keys) {
    const filename = ctx.opts.assets?.get(key);
    if (!filename) continue;
    if (!/^[a-f0-9]{64}\.[a-z0-9]+$/.test(filename)) throw new Error(`Invalid SHA-256 asset filename: ${filename}`);
    ctx.localizedAssets.add(filename);
    return `![${alt}](/_attachments/${filename})`;
  }
  const identifier = n.attrs.token || n.attrs.id || keys.find(k => !k.includes('://')) || alt;
  ctx.warnings.add(`Missing local ${n.name}: ${identifier}`);
  return alt;
}

function cite(n: Element, ctx: RenderContext): string {
  const id = n.attrs['doc-id'] || n.attrs.doc_id || n.attrs.docId || n.attrs['document-id'] ||
    n.attrs['doc-token'] || n.attrs.token || n.attrs.id;
  const entry = id && ctx.opts.catalog?.get(id);
  if (entry) return `[[${entry.slug}|${cleanText(entry.title, ctx).replace(/\s+/g, ' ')}]]`;
  ctx.unresolvedCites.add(id || '(missing doc-id)');
  ctx.warnings.add(`Unresolved document cite: ${id || '(missing doc-id)'}`);
  return escapeText(cleanText(n.attrs.title || plainText(n.children) || id || 'Document', ctx));
}

function inline(n: XmlNode, ctx: RenderContext): string {
  if (typeof n === 'string') return escapeText(cleanText(n, ctx).replace(/[\t\n ]+/g, ' '));
  if (isMedia(n)) return media(n, ctx);
  if (n.name === 'mention-doc' || (n.name === 'cite' && (!n.attrs.type || n.attrs.type === 'doc'))) return cite(n, ctx);
  if (n.name === 'br') return '  \n';
  if (n.name === 'code' || n.name === 'inline-code') {
    const value = cleanText(plainText(n.children), ctx).replace(/\n/g, ' ');
    const mark = fence(value, 1);
    const pad = /^`|`$|^ .* $/.test(value) ? ' ' : '';
    return mark + pad + value + pad + mark;
  }
  const inner = n.children.map(child => inline(child, ctx)).join('');
  switch (n.name) {
    case 'b': case 'bold': case 'strong': return `**${inner}**`;
    case 'i': case 'italic': case 'em': return `*${inner}*`;
    case 'del': case 's': return `~~${inner}~~`;
    case 'a': return link(inner || escapeText(cleanText(n.attrs.href ?? '', ctx)), n.attrs.href, ctx);
    case 'button': {
      const hue = colorOf(n, 'primary');
      const style = ['green', 'blue', 'amber', 'outline'].includes(hue) ? hue : 'primary';
      return link(n.attrs.text ? escapeText(cleanText(n.attrs.text, ctx)) : inner.trim(), n.attrs.href || n.attrs.url || n.attrs.src,
        ctx, `{.btn .btn-${style}}`);
    }
    default: return inner;
  }
}

function quote(value: string): string {
  return value.split('\n').map(line => line ? '> ' + line : '>').join('\n');
}

function callout(n: Element, ctx: RenderContext): string {
  const lines = blocks(n.children, ctx).split('\n');
  let title = n.attrs.title ? escapeText(cleanText(n.attrs.title, ctx)) : (lines.shift() ?? '').trim();
  if (lines[0] === '') lines.shift();
  const match = /^(\*{0,3})(\p{Regional_Indicator}{2}|[\d#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*)/u.exec(title);
  const leading = match?.[2];
  const emoji = n.attrs.emoji || n.attrs.icon || leading;
  if (match && leading === emoji) {
    const style = match[1]!;
    const rest = title.slice(match[0].length).trimStart();
    title = style && rest.startsWith(style) ? rest.slice(style.length).trimStart() : style + rest;
  }
  const hue = colorOf(n, 'gray');
  const color = ['purple', 'green', 'blue', 'amber', 'red'].includes(hue) ? hue : 'gray';
  const marker = `[!${color}${emoji ? ' ' + emoji.replace(/[\]\r\n]/g, '') : ''}]`;
  return quote([title ? marker + ' ' + title : marker, ...lines].join('\n'));
}

function list(n: Element, ctx: RenderContext): string {
  const ordered = n.name === 'ol' || n.name === 'ordered-list';
  const start = Number.parseInt(n.attrs.start || n.attrs.seq || '1', 10);
  return elements(n.children).filter(li => li.name === 'li' || li.name === 'list-item').map((li, index) => {
    const marker = ordered ? `${(Number.isFinite(start) ? start : 1) + index}. ` : '- ';
    const [first, ...rest] = blocks(li.children, ctx, true).split('\n');
    return [marker + first, ...rest.map(line => line ? ' '.repeat(marker.length) + line : '')].join('\n');
  }).join('\n');
}

function table(n: Element, ctx: RenderContext): string {
  const rows = elements(n.children).flatMap(child => ['thead', 'tbody', 'tfoot'].includes(child.name)
    ? elements(child.children) : [child]).filter(child => child.name === 'tr');
  const spans: number[] = [];
  const cells = rows.map(row => {
    const values: string[] = [];
    let col = 0;
    for (const cell of elements(row.children).filter(c => c.name === 'td' || c.name === 'th')) {
      while ((spans[col] ?? 0) > 0) values[col++] = '';
      const width = Math.min(1000, Math.max(1, Number.parseInt(cell.attrs.colspan ?? '', 10) || 1));
      const height = Math.max(1, Number.parseInt(cell.attrs.rowspan ?? '', 10) || 1);
      values[col] = blocks(cell.children, ctx).replace(/ *\n+/g, '<br>').replace(/\|/g, '\\|');
      for (let i = 0; i < width; i++) {
        if (i) values[col] = '';
        spans[col++] = height;
      }
    }
    for (let i = 0; i < spans.length; i++) spans[i] = Math.max(0, (spans[i] ?? 0) - 1);
    return values;
  });
  const width = cells.reduce((w, row) => Math.max(w, row.length), 0);
  if (!width) return '';
  cells.splice(1, 0, Array<string>(width).fill('---'));
  return cells.map(row => '| ' + Array.from({ length: width }, (_, i) => row[i] ?? '').join(' | ') + ' |').join('\n');
}

function block(n: Element, ctx: RenderContext): string | undefined {
  if (/^h[1-6]$/.test(n.name) || n.name === 'heading') {
    const level = Number(n.attrs.level || n.name.slice(1));
    return '#'.repeat(Number.isInteger(level) && level >= 1 && level <= 6 ? level : 1) + ' ' + blocks(n.children, ctx);
  }
  switch (n.name) {
    case 'p': case 'paragraph': return paragraph(n, ctx);
    case 'callout': return callout(n, ctx);
    case 'grid': {
      const columns = elements(n.children).filter(c => c.name === 'column');
      const count = columns.length;
      const open = count === 3 || count === 4 ? `::: columns cols=${count}` : '::: columns';
      return [open, ...columns.map(col => ['::: col', blocks(col.children, ctx), ':::'].join('\n')), ':::'].join('\n');
    }
    case 'ul': case 'ol': case 'bullet-list': case 'ordered-list': return list(n, ctx);
    case 'pre': case 'code-block': {
      const code = elements(n.children).find(child => child.name === 'code');
      const value = cleanText(plainText(code?.children ?? n.children), ctx);
      const mark = fence(value, 3);
      const lang = (n.attrs.language || n.attrs.lang || '').replace(/[^\w#+.-]/g, '');
      return mark + lang + '\n' + value + (value.endsWith('\n') ? '' : '\n') + mark;
    }
    case 'table': return table(n, ctx);
    case 'blockquote': return quote(blocks(n.children, ctx));
    case 'hr': return '---';
    case 'sub-page-list': return '::: subpages';
    case 'button': case 'img': case 'image': case 'whiteboard': return inline(n, ctx);
    default: return undefined;
  }
}

/** Buffer adjacent inline nodes so text and cites remain in the same paragraph. */
function blocks(nodes: XmlNode[], ctx: RenderContext, inItem = false): string {
  let output = '';
  let run = '';
  function append(value: string, gap = '\n\n') {
    if (value) output += (output ? gap : '') + value;
  }
  for (const n of nodes) {
    const rendered = typeof n === 'string' ? undefined : block(n, ctx);
    if (rendered === undefined) {
      run += inline(n, ctx);
    } else {
      append(run.trim());
      run = '';
      const nestedList = inItem && typeof n !== 'string' && ['ul', 'ol', 'bullet-list', 'ordered-list'].includes(n.name);
      append(rendered, nestedList ? '\n' : '\n\n');
    }
  }
  append(run.trim());
  return output;
}

export function renderDocument(doc: Document, entry: FeishuCatalogEntry, opts: FeishuConvertOptions): FeishuConvertResult {
  const ctx: RenderContext = { opts, warnings: new Set(), unresolvedCites: new Set(),
    localizedAssets: new Set(), mediaUrls: new Map() };
  for (const n of descendants(doc.body)) {
    if (!isMedia(n)) continue;
    const keys = mediaKeys(n);
    const filename = keys.map(key => opts.assets?.get(key)).find(Boolean);
    for (const key of keys) {
      if (/^https?:\/\//i.test(key)) ctx.mediaUrls.set(key, filename ? '/_attachments/' + filename : '');
    }
  }
  const body = blocks(doc.body, ctx);
  const warnings = [...ctx.warnings];
  if (opts.strict && warnings.length) throw new Error(warnings.join('\n'));
  // JSON-quoted strings are valid YAML scalars, including YAML keywords, quotes and newlines.
  const yaml = ['---', `title: ${JSON.stringify(cleanText(entry.title, ctx))}`, `url_slug: ${JSON.stringify(entry.slug)}`, 'visibility: public'];
  if (entry.doc_order !== undefined) yaml.push(`doc_order: ${entry.doc_order}`);
  if (entry.doc_status !== undefined) yaml.push(`doc_status: ${JSON.stringify(entry.doc_status)}`);
  if (entry.doc_parent !== undefined) yaml.push(`doc_parent: ${JSON.stringify(entry.doc_parent)}`);
  yaml.push('---');
  return { markdown: yaml.join('\n') + (body ? '\n\n' + body : '') + '\n', warnings,
    localizedAssets: [...ctx.localizedAssets], unresolvedCites: [...ctx.unresolvedCites] };
}

/** Compile without reading files, writing assets, or contacting Feishu. */
export function convertFeishuXmlToMarkdown(xml: string, opts: FeishuConvertOptions = {}): FeishuConvertResult {
  const doc = readDocument(xml, opts.stripPromoHeader);
  const id = opts.docId || doc.id;
  const entry = (id ? opts.catalog?.get(id) : undefined) ?? pageMetadata(doc, id);
  return renderDocument(doc, entry, opts);
}
