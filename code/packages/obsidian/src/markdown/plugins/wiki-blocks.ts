import type { Element, ElementContent, Properties, Root as HastRoot } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import type { Root } from 'mdast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';

const fence = /^[ \t]*:::[ \t]*(?:(columns)(?:[ \t]+cols=([234]))?|(col|subpages|gamecards|gamecard))?[ \t]*(?:\r\n?|\n)?$/;

// Ask the Markdown parser where literals are. This also covers longer fences,
// unclosed fences, and fences opened inside lists or blockquotes.
function findLiterals(source: string, tree: Root, lines: Set<number>): boolean {
  let htmlContainsFences = false;
  visit(tree, (node) => {
    const start = node.position?.start.offset;
    if (!node.position || start === undefined) return;
    const fencedCode = node.type === 'code' && (source[start] === '`' || source[start] === '~');
    const literalHtml = node.type === 'html' && /^(?:<(?:pre|script|style|textarea)\b|<!--|<!\[CDATA\[)/i.test(node.value);
    if (fencedCode || literalHtml || node.type === 'inlineCode' || node.type === 'yaml' || node.type === 'math') {
      for (let line = node.position.start.line; line <= node.position.end.line; line++) lines.add(line - 1);
    } else if (node.type === 'html' && node.value.includes(':::')) {
      htmlContainsFences = true;
    }
  });
  return htmlContainsFences;
}

type Fence = { line: number; kind: string; cols: string };

function wikiFenceTags(lines: string[], literals: Set<number>): Map<number, string> {
  const markers: (Fence | undefined)[] = [];
  for (const [line, raw] of lines.entries()) {
    if (!raw.trim()) continue;
    const match = !literals.has(line) && fence.exec(raw);
    markers.push(match ? { line, kind: match[1] ?? match[3] ?? 'close', cols: match[2] ?? '2' } : undefined);
  }
  const tags = new Map<number, string>();
  const stack: Fence[] = [];
  for (let i = 0; i < markers.length; i++) {
    const marker = markers[i];
    if (!marker) continue;
    if (
      marker.kind === 'columns' ||
      (marker.kind === 'col' && stack.at(-1)?.kind === 'columns') ||
      marker.kind === 'gamecards' ||
      (marker.kind === 'gamecard' && stack.at(-1)?.kind !== 'gamecard')
    ) {
      stack.push(marker);
    } else if (marker.kind === 'close') {
      const open = stack.pop();
      if (open) {
        const openTag = open.kind === 'col'
          ? '<div class="fs-col">'
          : open.kind === 'columns'
            ? '<div class="fs-columns" data-cols="' + open.cols + '">'
            : open.kind === 'gamecards'
              ? '<div class="fs-gamecards">'
              : '<div class="fs-gamecard" data-wiki-gamecard="1">';
        tags.set(open.line, openTag);
        tags.set(marker.line, '</div>');
      }
    } else if (marker.kind === 'subpages') {
      tags.set(marker.line, '<div class="fs-subpages-slot" data-wiki-subpages="1"></div>');
      if (markers[i + 1]?.kind !== 'close') continue;
      // A standalone slot at the end of a column needs its following closer
      // for the column. Consume an optional slot closer only if one is spare.
      let next = i + 1;
      while (markers[next]?.kind === 'close') next++;
      const remainingDepth = stack.length - (next - i - 1);
      const inColumns = stack[remainingDepth - 1]?.kind === 'columns';
      const fits = remainingDepth >= 0 && (next === markers.length
        ? remainingDepth === 0 : inColumns === (markers[next]?.kind === 'col'));
      if (!fits) {
        i++;
        tags.set(markers[i]!.line, '');
      }
    }
  }
  return tags;
}

export const remarkWikiBlocks: Plugin<[], Root> = function () {
  return (tree, file) => {
    const source = String(file);
    if (!source.includes(':::')) return;
    const lines = source.split(/(?<=\n)|(?<=\r)(?!\n)/);
    const literals = new Set<number>();
    if (findLiterals(source, tree, literals)) {
      // An HTML block runs to the next blank line. Probe past that boundary
      // for code in subsequent columns before changing any author text.
      const probe = lines.map((line, i) => !literals.has(i) && fence.test(line)
        ? line.replace(/[^\r\n]+/, '') : line).join('');
      findLiterals(probe, this.parse(probe) as Root, literals);
    }
    const tags = wikiFenceTags(lines, literals);
    if (!tags.size) return;

    // Only isolate matched fences. Parse the whole document together so that
    // blockquotes and lists end cleanly and link definitions work across columns.
    const tagsByOffset = new Map<number, string>();
    let normalized = '';
    for (const [i, line] of lines.entries()) {
      const tag = tags.get(i);
      if (tag === undefined) normalized += line;
      else if (tag === '') normalized += '\n';
      else {
        normalized += '\n\n';
        tagsByOffset.set(normalized.length, tag);
        normalized += line.trim() + '\n\n';
      }
    }
    file.value = normalized;
    const parsed = this.parse(file) as Root;
    for (const [i, node] of parsed.children.entries()) {
      if (node.type !== 'paragraph' || node.position?.start.offset === undefined) continue;
      const html = tagsByOffset.get(node.position.start.offset);
      if (html) parsed.children[i] = { type: 'html', value: html };
    }
    return parsed;
  };
};

const buttonAttributes = /^\{[ \t]*\.btn(?:[ \t]+\.btn-(green|primary|blue|amber|outline))?[ \t]*\}/;

// Before rehype-raw, Markdown links (including reference links) are elements
// with resolved hrefs, while literal HTML is still a raw node.
export const rehypeWikiButtons: Plugin<[], HastRoot> = () => (tree, file) => {
  const source = String(file);
  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'a' || !parent || index === undefined) return;
    const suffix = parent.children[index + 1];
    if (suffix?.type !== 'text') return;
    const match = buttonAttributes.exec(suffix.value);
    const end = node.position?.end.offset;
    if (!match || end === undefined || !source.startsWith(match[0], end)) return;

    node.properties.className = [...classNames(node), 'fs-btn', 'fs-btn--' + (match[1] ?? 'primary')];
    if (/^https?:\/\//i.test(String(node.properties.href))) {
      node.properties.target = '_blank';
      node.properties.rel = ['noopener'];
    }
    suffix.value = suffix.value.slice(match[0].length);
  });
};

function classNames(node: Element): string[] {
  const classes = node.properties.className;
  if (Array.isArray(classes)) return classes.map(String);
  return typeof classes === 'string' ? classes.split(/\s+/).filter(Boolean) : [];
}

export const rehypeWikiTables: Plugin<[], HastRoot> = () => (tree) => {
  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'table' || !parent || index === undefined) return;
    const classes = classNames(node);
    if (!classes.includes('fs-table')) node.properties.className = [...classes, 'fs-table'];
    if (parent.type === 'element' && parent.tagName === 'div' && classNames(parent).includes('fs-table-wrap')) return;
    parent.children[index] = {
      type: 'element', tagName: 'div', properties: { className: ['fs-table-wrap'] }, children: [node],
    };
  });
};

interface GamecardMedia {
  src: string;
  alt: string;
}

interface GamecardFields {
  icon?: GamecardMedia;
  qr?: GamecardMedia;
  title: string;
  url: string;
  statusCode: string;
  statusLabel: string;
  tagline: string;
  cta: string;
  hint: string;
  qrCaption: string;
  hasRecognizedField: boolean;
}

function safeGamecardUrl(raw: unknown): string {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value || value.startsWith('//')) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    return /^https?:\/\//i.test(value) ? value : '';
  }
  return value;
}

function findElement(nodes: readonly ElementContent[], tagName: string): Element | undefined {
  for (const child of nodes) {
    if (child.type !== 'element') continue;
    if (child.tagName === tagName) return child;
    const nested = findElement(child.children, tagName);
    if (nested) return nested;
  }
  return undefined;
}

function nodesText(nodes: readonly ElementContent[]): string {
  return nodes
    .map((child) => (child.type === 'text' ? child.value : child.type === 'element' ? hastToString(child) : ''))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitParagraphRows(children: readonly ElementContent[]): ElementContent[][] {
  const rows: ElementContent[][] = [];
  let current: ElementContent[] = [];
  const flush = () => {
    if (current.length) rows.push(current);
    current = [];
  };
  for (const child of children) {
    if (child.type === 'element' && child.tagName === 'br') {
      flush();
      continue;
    }
    if (child.type === 'text' && /\r?\n/.test(child.value)) {
      const parts = child.value.split(/\r?\n/);
      parts.forEach((part, idx) => {
        if (idx > 0) flush();
        if (part) current.push({ type: 'text', value: part });
      });
      continue;
    }
    current.push(child);
  }
  flush();
  return rows;
}

function extractGamecardRows(node: Element): ElementContent[][] {
  const rows: ElementContent[][] = [];
  for (const child of node.children) {
    if (child.type !== 'element') continue;
    if (child.tagName === 'ul' || child.tagName === 'ol') {
      for (const li of child.children) {
        if (li.type !== 'element' || li.tagName !== 'li') continue;
        const inner = li.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
        if (inner.length === 1 && inner[0]!.type === 'element' && inner[0]!.tagName === 'p') {
          rows.push(...splitParagraphRows(inner[0]!.children));
        } else {
          rows.push(li.children);
        }
      }
    } else if (child.tagName === 'p') {
      rows.push(...splitParagraphRows(child.children));
    }
  }
  return rows;
}

function parseGamecardFields(node: Element): GamecardFields {
  const fields: GamecardFields = {
    title: '',
    url: '',
    statusCode: '',
    statusLabel: '',
    tagline: '',
    cta: '',
    hint: '',
    qrCaption: '',
    hasRecognizedField: false,
  };

  for (const row of extractGamecardRows(node)) {
    const firstNonEmpty = row.findIndex((c) => !(c.type === 'text' && !c.value.trim()));
    if (firstNonEmpty < 0) continue;
    const lead = row[firstNonEmpty]!;
    if (lead.type !== 'text') continue;
    const match = /^\s*([a-z][a-z0-9_-]*)\s*[:：]\s*/i.exec(lead.value);
    if (!match) continue;

    const key = match[1]!.toLowerCase();
    const restText = lead.value.slice(match[0].length);
    const valueNodes: ElementContent[] = [
      ...(restText ? [{ type: 'text' as const, value: restText }] : []),
      ...row.slice(firstNonEmpty + 1),
    ];

    if (key === 'icon' || key === 'qr' || key === 'qr_image') {
      fields.hasRecognizedField = true;
      const img = findElement(valueNodes, 'img');
      const src = safeGamecardUrl(img?.properties.src);
      if (src) {
        const media: GamecardMedia = { src, alt: String(img?.properties.alt ?? '').trim() };
        if (key === 'icon') fields.icon = media;
        else fields.qr = media;
      }
    } else if (key === 'title') {
      fields.hasRecognizedField = true;
      const link = findElement(valueNodes, 'a');
      if (link) {
        fields.title = hastToString(link).trim();
        const href = safeGamecardUrl(link.properties.href);
        if (href) fields.url = href;
      } else {
        fields.title = nodesText(valueNodes);
      }
    } else if (key === 'url') {
      fields.hasRecognizedField = true;
      const link = findElement(valueNodes, 'a');
      const href = safeGamecardUrl(link ? link.properties.href : nodesText(valueNodes));
      if (href && !fields.url) fields.url = href;
    } else if (key === 'status') {
      fields.hasRecognizedField = true;
      const raw = nodesText(valueNodes);
      const pipe = raw.indexOf('|');
      if (pipe >= 0) {
        fields.statusCode = raw.slice(0, pipe).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
        fields.statusLabel = raw.slice(pipe + 1).trim();
      } else if (/^(?:live|prereg|demo|rejected|paused|reviewing|suspended)$/i.test(raw)) {
        fields.statusCode = raw.toLowerCase();
      } else {
        fields.statusLabel = raw;
      }
    } else if (key === 'tagline') {
      fields.hasRecognizedField = true;
      fields.tagline = nodesText(valueNodes);
    } else if (key === 'cta') {
      fields.hasRecognizedField = true;
      const link = findElement(valueNodes, 'a');
      if (link) {
        fields.cta = hastToString(link).trim();
        const href = safeGamecardUrl(link.properties.href);
        if (href && !fields.url) fields.url = href;
      } else {
        fields.cta = nodesText(valueNodes);
      }
    } else if (key === 'hint') {
      fields.hasRecognizedField = true;
      fields.hint = nodesText(valueNodes);
    } else if (key === 'qr_caption') {
      fields.hasRecognizedField = true;
      fields.qrCaption = nodesText(valueNodes);
    }
  }

  return fields;
}

function gamecardLinkProps(url: string): Properties {
  const props: Properties = { href: url };
  if (/^https?:\/\//i.test(url)) {
    props.target = '_blank';
    props.rel = ['noopener'];
  }
  return props;
}

function linkOrDiv(
  className: string[],
  url: string,
  children: ElementContent[],
  extra: Properties = {},
): Element {
  if (url) {
    return {
      type: 'element',
      tagName: 'a',
      properties: { className, ...gamecardLinkProps(url), ...extra },
      children,
    };
  }
  return {
    type: 'element',
    tagName: 'div',
    properties: { className, ...extra },
    children,
  };
}

function buildGamecardChildren(fields: GamecardFields): ElementContent[] {
  const leftChildren: ElementContent[] = [];

  if (fields.icon?.src) {
    leftChildren.push(
      linkOrDiv(['fs-gamecard__icon'], fields.url, [
        {
          type: 'element',
          tagName: 'img',
          properties: {
            src: fields.icon.src,
            alt: fields.icon.alt || fields.title,
            loading: 'lazy',
            decoding: 'async',
          },
          children: [],
        },
      ]),
    );
  } else if (fields.title) {
    const glyph = fields.title.replace(/[《》『』"'“”‘’【】[\]\s]/g, '').slice(0, 1) || 'G';
    leftChildren.push(
      linkOrDiv(
        ['fs-gamecard__icon', 'fs-gamecard__icon--fallback'],
        fields.url,
        [
          {
            type: 'element',
            tagName: 'span',
            properties: { ariaHidden: 'true' },
            children: [{ type: 'text', value: glyph }],
          },
        ],
        fields.url ? { ariaLabel: fields.title } : { ariaHidden: 'true' },
      ),
    );
  }

  const metaChildren: ElementContent[] = [];

  const headChildren: ElementContent[] = [];
  if (fields.title) {
    if (fields.url) {
      const titleChildren: ElementContent[] = [{ type: 'text', value: fields.title }];
      if (!fields.title.endsWith('↗')) {
        titleChildren.push({
          type: 'element',
          tagName: 'span',
          properties: { className: ['fs-gamecard__arrow'], ariaHidden: 'true' },
          children: [{ type: 'text', value: '↗' }],
        });
      }
      headChildren.push({
        type: 'element',
        tagName: 'a',
        properties: { className: ['fs-gamecard__title'], ...gamecardLinkProps(fields.url) },
        children: titleChildren,
      });
    } else {
      headChildren.push({
        type: 'element',
        tagName: 'div',
        properties: { className: ['fs-gamecard__title', 'fs-gamecard__title--static'] },
        children: [{ type: 'text', value: fields.title }],
      });
    }
  }
  if (fields.statusLabel) {
    headChildren.push({
      type: 'element',
      tagName: 'span',
      properties: { className: ['fs-gamecard__status'] },
      children: [{ type: 'text', value: fields.statusLabel }],
    });
  }
  if (headChildren.length) {
    metaChildren.push({
      type: 'element',
      tagName: 'div',
      properties: { className: ['fs-gamecard__head'] },
      children: headChildren,
    });
  }

  if (fields.tagline) {
    metaChildren.push({
      type: 'element',
      tagName: 'div',
      properties: { className: ['fs-gamecard__tagline'], title: fields.tagline },
      children: [{ type: 'text', value: fields.tagline }],
    });
  }

  const actionChildren: ElementContent[] = [];
  if (fields.url && fields.cta) {
    actionChildren.push({
      type: 'element',
      tagName: 'a',
      properties: { className: ['fs-gamecard__cta'], ...gamecardLinkProps(fields.url) },
      children: [{ type: 'text', value: fields.cta }],
    });
  }
  if (fields.hint) {
    actionChildren.push({
      type: 'element',
      tagName: 'span',
      properties: { className: ['fs-gamecard__hint'] },
      children: [{ type: 'text', value: fields.hint }],
    });
  }
  if (actionChildren.length) {
    metaChildren.push({
      type: 'element',
      tagName: 'div',
      properties: { className: ['fs-gamecard__actions'] },
      children: actionChildren,
    });
  }

  leftChildren.push({
    type: 'element',
    tagName: 'div',
    properties: { className: ['fs-gamecard__meta'] },
    children: metaChildren,
  });

  const cardChildren: ElementContent[] = [
    {
      type: 'element',
      tagName: 'div',
      properties: { className: ['fs-gamecard__left'] },
      children: leftChildren,
    },
  ];

  if (fields.qr?.src) {
    const qrChildren: ElementContent[] = [
      {
        type: 'element',
        tagName: 'span',
        properties: { className: ['fs-gamecard__qr-box'] },
        children: [
          {
            type: 'element',
            tagName: 'img',
            properties: {
              src: fields.qr.src,
              alt: fields.qr.alt || fields.qrCaption || fields.title,
              loading: 'lazy',
              decoding: 'async',
            },
            children: [],
          },
        ],
      },
    ];
    if (fields.qrCaption) {
      qrChildren.push({
        type: 'element',
        tagName: 'span',
        properties: { className: ['fs-gamecard__qr-cap'] },
        children: [{ type: 'text', value: fields.qrCaption }],
      });
    }
    const qrTitle = fields.url ? (fields.qrCaption || fields.qr.alt || fields.title) : '';
    cardChildren.push(
      linkOrDiv(
        ['fs-gamecard__qr-side'],
        fields.url,
        qrChildren,
        qrTitle ? { title: qrTitle } : {},
      ),
    );
  }

  return cardChildren;
}

export const rehypeWikiGamecards: Plugin<[], HastRoot> = () => (tree) => {
  visit(tree, 'element', (node) => {
    if (node.tagName !== 'div' || !classNames(node).includes('fs-gamecard')) return;
    if (node.properties.dataWikiGamecard !== '1') return;
    delete node.properties.dataWikiGamecard;

    const fields = parseGamecardFields(node);
    if (!fields.hasRecognizedField) return;
    if (fields.statusCode) node.properties.dataStatus = fields.statusCode;
    node.children = buildGamecardChildren(fields);
  });
};
