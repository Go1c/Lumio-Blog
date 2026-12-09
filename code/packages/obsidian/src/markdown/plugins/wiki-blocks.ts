import type { Element, Root as HastRoot } from 'hast';
import type { Root } from 'mdast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';

const fence = /^[ \t]*:::[ \t]*(?:(columns)(?:[ \t]+cols=([234]))?|(col|subpages))?[ \t]*(?:\r\n?|\n)?$/;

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
    if (marker.kind === 'columns' || (marker.kind === 'col' && stack.at(-1)?.kind === 'columns')) {
      stack.push(marker);
    } else if (marker.kind === 'close') {
      const open = stack.pop();
      if (open) {
        tags.set(open.line, open.kind === 'col' ? '<div class="fs-col">' : '<div class="fs-columns" data-cols="' + open.cols + '">');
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
