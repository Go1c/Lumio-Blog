import { describe, expect, it } from 'vitest';
import type { Element, Root } from 'hast';
import { fromHtml } from 'hast-util-from-html';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { renderMarkdown } from './pipeline.js';

async function render(body: string) {
  const result = await renderMarkdown({
    body, resolveLink: ({ target }) => ({ kind: 'note', slug: target, title: target }),
  });
  return { ...result, tree: fromHtml(result.html, { fragment: true }) };
}

function children(parent: Pick<Root, 'children'>): Element[] {
  return parent.children.filter((child): child is Element => child.type === 'element');
}

function elements(parent: Root | Element, tag: string) {
  const matches: Element[] = [];
  visit(parent, 'element', (node) => { if (node.tagName === tag) matches.push(node); });
  return matches;
}

describe('wiki callouts', () => {
  it.each([
    ['purple', 'purple', '💡'], ['green', 'green', '🎮'], ['blue', 'blue', '👩🏽‍💻'],
    ['amber', 'amber', '⚠️'], ['yellow', 'amber', '⭐'], ['red', 'red', '🚫'],
    ['gray', 'gray', '📝'], ['grey', 'gray', '🗒️'],
  ])('renders %s with a custom icon or a fallback SVG', async (tag, color, emoji) => {
    const { tree } = await render('> [!' + tag + ' ' + emoji + ']- 标题\n> 正文\n\n> [!' + tag + ']');
    const [custom, fallback] = elements(tree, 'aside');
    expect(custom!.properties).toMatchObject({
      className: ['callout', 'callout--' + color, 'is-foldable', 'is-collapsed'], dataCallout: tag,
    });
    const icon = elements(custom!, 'span')[0]!;
    expect(icon.properties).toMatchObject({ className: ['callout__icon', 'callout__icon--emoji'], ariaHidden: 'true' });
    expect(toString(icon)).toBe(emoji);
    expect(elements(custom!, 'svg')).toHaveLength(0);
    expect(toString(custom!)).toContain('标题');
    expect(toString(custom!)).toContain('正文');
    expect(elements(fallback!, 'svg')).toHaveLength(1);
  });

  it('escapes icon text and keeps legacy titles, folding and generic callout icons', async () => {
    const { tree } = await render([
      '> [!note]', '> [!warning] Title', '> [!tip]+', '> [!custom-unknown]',
      '> [!unknown Icon]', '> [!blue &lt;star&gt;] Escaped icon',
    ].join('\n\n'));
    const asides = elements(tree, 'aside');
    expect(asides.map((a) => toString(elements(a, 'span')[1]!))).toEqual([
      'Note', 'Title', 'Tip', 'Custom-unknown', 'Unknown icon', 'Escaped icon',
    ]);
    expect(asides.slice(0, 5).map((a) => elements(a, 'svg').length)).toEqual([1, 1, 1, 1, 1]);
    expect(asides[2]!.properties.className).toEqual(['callout', 'callout--tip', 'is-foldable']);
    expect(asides[3]!.properties).toMatchObject({ className: ['callout', 'callout--note'], dataCallout: 'custom-unknown' });
    expect(elements(asides[5]!, 'span')[0]!.children).toMatchObject([{ type: 'text', value: '<star>' }]);
  });

  it('omits literal color label when a Feishu color callout has no inline title', async () => {
    const { tree, html } = await render('> [!purple 💡]\n> **省流提示**\n> 直接复制给 AI');
    const aside = elements(tree, 'aside')[0]!;
    expect(aside.properties.className).toEqual(['callout', 'callout--purple', 'callout--untitled']);
    expect(html).not.toContain('Purple');
    expect(toString(aside)).toContain('💡');
    expect(toString(aside)).toContain('省流提示');
  });
});

describe('wiki blocks in the Markdown pipeline', () => {
  it('renders both Vibe Games welcome columns with nested Markdown and action links', async () => {
    const { tree, links, html } = await render([
      '欢迎来到 Vibe Games', '::: columns', '::: col',
      '> [!green 🎮] 我是玩家 · 看游戏攻略与帮助', '> **从这里开始**', '>',
      '> - [玩家指南](/docs/player.html)', '> - [[faq|常见问题]]', '',
      '[前往官网在线玩游戏](https://lumiogames.cn/){.btn .btn-green}',
      ':::', '::: col',
      '> [!blue 💡]+ 我是开发者', '> 开始发布游戏。', '',
      '1. 阅读指南', '2. 准备素材', '',
      '~~~text', '::: col', '~~~',
      '[进入创作中心](/studio/){.btn}', ':::', ':::', '下一节',
    ].join('\n'));
    const [before, grid, after] = children(tree);
    expect([toString(before!), toString(after!)]).toEqual(['欢迎来到 Vibe Games', '下一节']);
    expect(grid!.properties).toMatchObject({ className: ['fs-columns'], dataCols: '2' });
    const columns = children(grid!);
    expect(columns.map((col) => col.properties.className)).toEqual([['fs-col'], ['fs-col']]);
    const [player, developer] = columns;
    expect(children(player!).map((n) => n.tagName)).toEqual(['aside', 'p']);
    const callout = children(player!)[0]!;
    expect(callout.properties.dataCallout).toBe('green');
    expect(toString(elements(callout, 'strong')[0]!)).toBe('从这里开始');
    expect(elements(callout, 'li').map(toString)).toEqual(['玩家指南', '常见问题']);
    expect(links).toMatchObject([{ kind: 'note', resolved: 'faq' }]);
    const play = elements(player!, 'a').at(-1)!;
    expect(play.properties).toMatchObject({
      href: 'https://lumiogames.cn/', className: ['fs-btn', 'fs-btn--green'], target: '_blank', rel: ['noopener'],
    });
    expect(toString(play)).toBe('前往官网在线玩游戏');
    expect(children(developer!).map((n) => n.tagName)).toEqual(['aside', 'ol', 'pre', 'p']);
    expect(children(developer!)[0]!.properties.className).toContain('is-foldable');
    expect(toString(elements(developer!, 'pre')[0]!).trim()).toBe('::: col');
    expect(elements(developer!, 'a')[0]!.properties).toEqual({ href: '/studio/', className: ['fs-btn', 'fs-btn--primary'] });
    expect(html).not.toContain('{.btn');
  });

  it('recognizes indented, nested grids and explicit column counts with CRLF input', async () => {
    const { tree } = await render([
      '\t:::columns cols=3', ':::col', '::: columns\tcols=4', '::: col', 'nested', ':::', ':::', ':::', ':::',
    ].join('\r\n'));
    const grids = elements(tree, 'div').filter((n) => n.properties.dataCols);
    expect(grids.map((n) => n.properties.dataCols)).toEqual(['3', '4']);
    expect(children(children(grids[0]!)[0]!)[0]).toBe(grids[1]);
  });

  it('closes the grid after a raw HTML block and preserves unrelated paragraphs verbatim', async () => {
    const prose = 'An unmatched delimiter\n:::\nstays in this paragraph.';
    const { html: original } = await render(prose);
    const { tree, html } = await render([
      prose, '', '::: columns', '::: col', '[Read][manual]{.btn}', '',
      '<div>Markdown supports HTML blocks.</div>', ':::', '::: col',
      '~~~text', '::: subpages', ':::', '~~~', ':::', ':::', 'Outside', '',
      '[manual]: /guide "Manual"',
    ].join('\n'));
    expect(original).toMatch(/^<p>An unmatched delimiter<br>\n:::\s*<br>\nstays in this paragraph\.<\/p>$/);
    expect(html.startsWith(original)).toBe(true);
    const [, grid, after] = children(tree);
    expect(children(grid!).map((col) => col.properties.className)).toEqual([['fs-col'], ['fs-col']]);
    expect(elements(grid!, 'a')[0]!.properties).toEqual({ href: '/guide', title: 'Manual', className: ['fs-btn', 'fs-btn--primary'] });
    expect(toString(children(grid!)[0]!)).toContain('Markdown supports HTML blocks.');
    expect(toString(elements(grid!, 'pre')[0]!).trim()).toBe('::: subpages\n:::');
    expect(toString(after!)).toBe('Outside');
  });

  it('renders a subpages slot with or without a closing line next to ordinary prose', async () => {
    const { html } = await render('Before\n:::subpages\nBetween\n::: subpages\n:::\nAfter');
    const slot = '<div class="fs-subpages-slot" data-wiki-subpages="1"></div>';
    expect(html.split(/\n+/)).toEqual(['<p>Before</p>', slot, '<p>Between</p>', slot, '<p>After</p>']);
  });

  it.each(['::: subpages', '::: subpages\n:::'])('preserves column closers after %j', async (slot) => {
    const { tree, html } = await render([
      '::: columns cols=2', '::: col', slot, ':::', '::: col', slot, ':::', ':::', 'After',
    ].join('\n'));
    const [grid, after] = children(tree);
    expect(children(grid!).map((col) => children(col)[0]!.properties.dataWikiSubpages)).toEqual(['1', '1']);
    expect(toString(after!)).toBe('After');
    expect(html).not.toContain(':::');
  });

  it('leaves directives and button syntax literal in code and only recognizes standalone fences', async () => {
    const example = '::: columns\n::: col\n[Play](/play){.btn}\n:::\n:::';
    const { tree } = await render([
      '````text', '```', example, '````', '', '- ~~~text', '  ::: subpages', '  ~~~', '',
      '`[Play](/play){.btn}` and `example\n::: subpages\nend`', '',
      'inline ::: subpages', '', '\\::: subpages', '', '::: columns cols=5', '', '::: subpages',
    ].join('\n'));
    expect(elements(tree, 'pre').map((n) => toString(n).trim())).toEqual(['```\n' + example, '::: subpages']);
    expect(elements(tree, 'code').slice(-2).map(toString)).toEqual(['[Play](/play){.btn}', 'example ::: subpages end']);
    expect(elements(tree, 'a')).toHaveLength(0);
    expect(elements(tree, 'div').filter((n) => n.properties.dataWikiSubpages)).toHaveLength(1);
    expect(elements(tree, 'p').map(toString)).toEqual(expect.arrayContaining(['inline ::: subpages', '::: subpages', '::: columns cols=5']));
  });

  it('preserves link titles, formatted labels and trailing text across all button variants', async () => {
    const colors = ['green', 'primary', 'blue', 'amber', 'outline'];
    const { tree } = await render([
      ...colors.map((color) => '[**Play**](http://example.org "Game"){.btn .btn-' + color + '}!'),
      '[Guide][guide]{.btn}', '[Plain](/plain) {.btn}', '[Literal](/literal)\\{.btn}', '[Other](/other){.other}',
      '[guide]: /guide',
    ].join('\n\n'));
    const links = elements(tree, 'a');
    colors.forEach((color, i) => {
      expect(links[i]!.properties).toEqual({
        href: 'http://example.org', title: 'Game', className: ['fs-btn', 'fs-btn--' + color], target: '_blank', rel: ['noopener'],
      });
      expect(toString(children(links[i]!)[0]!)).toBe('Play');
    });
    expect(links[5]!.properties).toEqual({ href: '/guide', className: ['fs-btn', 'fs-btn--primary'] });
    expect(links.slice(6).map((link) => link.properties.className)).toEqual([undefined, undefined, undefined]);
    expect(elements(tree, 'p').map(toString)).toEqual([...colors.map(() => 'Play!'), 'Guide', 'Plain {.btn}', 'Literal{.btn}', 'Other{.other}']);
  });

  it('wraps Markdown and raw tables once, preserving existing classes, alignment and cells', async () => {
    const { tree } = await render([
      '| 平台 | 游戏 | 开发者 | 发布时间 |', '| :--- | --- | --- | ---: |', '| A | B | C | D |', '',
      '<table id="raw" class="comparison"><tr><td>Raw</td></tr></table>', '',
      '<div class="existing fs-table-wrap"><table class="compact fs-table"><tr><td>Ready</td></tr></table></div>',
    ].join('\n'));
    const wrappers = children(tree);
    expect(wrappers.map((node) => node.properties.className)).toEqual([['fs-table-wrap'], ['fs-table-wrap'], ['existing', 'fs-table-wrap']]);
    const tables = wrappers.map((wrap) => children(wrap)[0]!);
    expect(tables.map((table) => table.tagName)).toEqual(['table', 'table', 'table']);
    expect(tables.map((table) => table.properties.className)).toEqual([['fs-table'], ['comparison', 'fs-table'], ['compact', 'fs-table']]);
    expect(tables[1]!.properties.id).toBe('raw');
    expect(elements(tables[0]!, 'th').at(-1)!.properties.align).toBe('right');
    expect(elements(tables[0]!, 'td').map(toString)).toEqual(['A', 'B', 'C', 'D']);
  });
});
