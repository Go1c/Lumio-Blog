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

  it('preserves full inline AST nodes (inlineCode, strong, emphasis, wikilinks) on the callout title line until newline', async () => {
    const { tree } = await render([
      '> [!gray 🔗] 与 `03 · Lumio 平台与 SDK 文档` 的分工',
      '> 本文负责上架流程，SDK API 见文档 03。',
      '',
      '> [!purple 💡] `SDK` 与 **平台** *说明*（含 [[faq|常见问题]]）',
      '> **正文首行** 继续说明',
      '',
      '> [!tip]+ 仅首行含 `inline-code` 无正文',
      '',
      '> [!purple 💡]  ',
      '> **硬换行无标题**',
    ].join('\n'));

    const asides = elements(tree, 'aside');
    expect(asides).toHaveLength(4);

    // 1. Prompt regression case: inlineCode + trailing text stay inside .callout__title-text
    const title1 = elements(asides[0]!, 'span').find((s) =>
      Array.isArray(s.properties.className) && s.properties.className.includes('callout__title-text'),
    )!;
    const body1 = elements(asides[0]!, 'div').find((d) =>
      Array.isArray(d.properties.className) && d.properties.className.includes('callout__body'),
    )!;
    expect(toString(title1)).toBe('与 03 · Lumio 平台与 SDK 文档 的分工');
    expect(elements(title1, 'code').map(toString)).toEqual(['03 · Lumio 平台与 SDK 文档']);
    expect(toString(body1).trim()).toBe('本文负责上架流程，SDK API 见文档 03。');
    expect(elements(body1, 'code')).toHaveLength(0);

    // 2. Title starting directly with inlineCode + strong + emphasis + wikilink is not treated as untitled
    expect(asides[1]!.properties.className).toEqual(['callout', 'callout--purple']);
    const title2 = elements(asides[1]!, 'span').find((s) =>
      Array.isArray(s.properties.className) && s.properties.className.includes('callout__title-text'),
    )!;
    const body2 = elements(asides[1]!, 'div').find((d) =>
      Array.isArray(d.properties.className) && d.properties.className.includes('callout__body'),
    )!;
    expect(toString(title2)).toBe('SDK 与 平台 说明（含 常见问题）');
    expect(elements(title2, 'code').map(toString)).toEqual(['SDK']);
    expect(elements(title2, 'strong').map(toString)).toEqual(['平台']);
    expect(elements(title2, 'em').map(toString)).toEqual(['说明']);
    expect(elements(title2, 'a').map((a) => [a.properties.href, toString(a)])).toEqual([['/posts/faq.html', '常见问题']]);
    expect(toString(body2).trim()).toBe('正文首行 继续说明');
    expect(elements(body2, 'strong').map(toString)).toEqual(['正文首行']);

    // 3. Foldable callout with inlineCode and no body
    expect(asides[2]!.properties.className).toEqual(['callout', 'callout--tip', 'is-foldable']);
    const title3 = elements(asides[2]!, 'span').find((s) =>
      Array.isArray(s.properties.className) && s.properties.className.includes('callout__title-text'),
    )!;
    const body3 = elements(asides[2]!, 'div').find((d) =>
      Array.isArray(d.properties.className) && d.properties.className.includes('callout__body'),
    )!;
    expect(toString(title3)).toBe('仅首行含 inline-code 无正文');
    expect(elements(title3, 'code').map(toString)).toEqual(['inline-code']);
    expect(toString(body3).trim()).toBe('');

    // 4. Hard break after untitled color callout marker still stays untitled
    expect(asides[3]!.properties.className).toEqual(['callout', 'callout--purple', 'callout--untitled']);
    const body4 = elements(asides[3]!, 'div').find((d) =>
      Array.isArray(d.properties.className) && d.properties.className.includes('callout__body'),
    )!;
    expect(toString(body4).trim()).toBe('硬换行无标题');
  });

  it('keeps nested callouts working when both outer and inner titles contain inline code', async () => {
    const { tree } = await render([
      '> [!note] 外层 `outer` 标题',
      '> > [!tip] 内层 `inner` 标题',
      '> > 内层正文',
    ].join('\n'));

    const asides = elements(tree, 'aside');
    expect(asides).toHaveLength(2);
    const titles = asides.map((a) => {
      const span = elements(a, 'span').find((s) =>
        Array.isArray(s.properties.className) && s.properties.className.includes('callout__title-text'),
      )!;
      return toString(span);
    });
    expect(titles).toEqual(['外层 outer 标题', '内层 inner 标题']);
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

describe('wiki gamecards in the Markdown pipeline', () => {
  it('renders ::: gamecards / ::: gamecard Plan-B DOM with icon, blue title arrow, status, tagline, CTA and QR side', async () => {
    const { tree, html } = await render([
      '::: gamecards',
      '::: gamecard',
      '- icon: ![《老八煎饼摊》游戏图标](https://s3.lumio.games/showcase/icon-laoba.png)',
      '- qr: ![《老八煎饼摊》体验二维码](https://s3.lumio.games/showcase/qr-laoba-taptap.png)',
      '- title: [《老八煎饼摊》](https://www.taptap.cn/app/1141418)',
      '- status: live | 🟢 已上线可玩',
      '- tagline: 天津卫早点摊像素风烹饪经营，免下载直接开摊',
      '- cta: 点击试玩 ↗',
      '- hint: 手机直跳 · 电脑扫右侧',
      '- qr_caption: 扫码直玩',
      ':::',
      ':::',
    ].join('\n'));

    expect(html).not.toContain(':::');
    expect(html).not.toContain('data-wiki-gamecard');

    const [grid] = children(tree);
    expect(grid!.properties.className).toEqual(['fs-gamecards']);
    const [card] = children(grid!);
    expect(card!.properties).toMatchObject({ className: ['fs-gamecard'], dataStatus: 'live' });

    const [left, qrSide] = children(card!);
    expect(left!.properties.className).toEqual(['fs-gamecard__left']);

    const [iconLink, meta] = children(left!);
    expect(iconLink!.tagName).toBe('a');
    expect(iconLink!.properties).toMatchObject({
      className: ['fs-gamecard__icon'],
      href: 'https://www.taptap.cn/app/1141418',
      target: '_blank',
      rel: ['noopener'],
    });
    const iconImg = elements(iconLink!, 'img')[0]!;
    expect(iconImg.properties).toMatchObject({
      src: 'https://s3.lumio.games/showcase/icon-laoba.png',
      alt: '《老八煎饼摊》游戏图标',
      loading: 'lazy',
    });

    const [head, tagline, actions] = children(meta!);
    expect(head!.properties.className).toEqual(['fs-gamecard__head']);
    const [titleLink, statusPill] = children(head!);
    expect(titleLink!.tagName).toBe('a');
    expect(titleLink!.properties).toMatchObject({
      className: ['fs-gamecard__title'],
      href: 'https://www.taptap.cn/app/1141418',
      target: '_blank',
      rel: ['noopener'],
    });
    expect(toString(titleLink!)).toBe('《老八煎饼摊》↗');
    expect(elements(titleLink!, 'span')[0]!.properties).toMatchObject({
      className: ['fs-gamecard__arrow'],
      ariaHidden: 'true',
    });
    expect(statusPill!.properties.className).toEqual(['fs-gamecard__status']);
    expect(toString(statusPill!)).toBe('🟢 已上线可玩');

    expect(tagline!.properties.className).toEqual(['fs-gamecard__tagline']);
    expect(toString(tagline!)).toBe('天津卫早点摊像素风烹饪经营，免下载直接开摊');

    const [ctaLink, hint] = children(actions!);
    expect(ctaLink!.tagName).toBe('a');
    expect(ctaLink!.properties).toMatchObject({
      className: ['fs-gamecard__cta'],
      href: 'https://www.taptap.cn/app/1141418',
      target: '_blank',
      rel: ['noopener'],
    });
    expect(toString(ctaLink!)).toBe('点击试玩 ↗');
    expect(hint!.properties.className).toEqual(['fs-gamecard__hint']);
    expect(toString(hint!)).toBe('手机直跳 · 电脑扫右侧');

    expect(qrSide!.tagName).toBe('a');
    expect(qrSide!.properties).toMatchObject({
      className: ['fs-gamecard__qr-side'],
      href: 'https://www.taptap.cn/app/1141418',
      target: '_blank',
      rel: ['noopener'],
    });
    const qrImg = elements(qrSide!, 'img')[0]!;
    expect(qrImg.properties).toMatchObject({
      src: 'https://s3.lumio.games/showcase/qr-laoba-taptap.png',
      alt: '《老八煎饼摊》体验二维码',
      loading: 'lazy',
    });
    expect(toString(children(qrSide!)[1]!)).toBe('扫码直玩');
  });

  it('degrades anchors to divs and omits CTA when no public URL is provided (e.g. WeChat MiniGame QR)', async () => {
    const { tree } = await render([
      '::: gamecards',
      '::: gamecard',
      '- qr: ![《老八煎饼摊》微信太阳码](https://s3.lumio.games/showcase/qr-laoba-wechat.png)',
      '- title: 《老八煎饼摊》',
      '- status: live | 🟢 已上线可玩',
      '- tagline: 微信小游戏免下载即点即玩',
      '- hint: 请用微信扫码或长按识别',
      '- qr_caption: 扫码直玩',
      ':::',
      ':::',
    ].join('\n'));

    const card = children(children(tree)[0]!)[0]!;
    expect(card.properties).toMatchObject({ className: ['fs-gamecard'], dataStatus: 'live' });
    expect(elements(card, 'a')).toHaveLength(0);

    const [left, qrSide] = children(card);
    const [iconBox, meta] = children(left!);
    expect(iconBox!.tagName).toBe('div');
    expect(iconBox!.properties.className).toEqual(['fs-gamecard__icon', 'fs-gamecard__icon--fallback']);
    expect(toString(iconBox!)).toBe('老');

    const [head, , actions] = children(meta!);
    const [titleDiv, statusPill] = children(head!);
    expect(titleDiv!.tagName).toBe('div');
    expect(titleDiv!.properties.className).toEqual(['fs-gamecard__title', 'fs-gamecard__title--static']);
    expect(toString(titleDiv!)).toBe('《老八煎饼摊》');
    expect(toString(statusPill!)).toBe('🟢 已上线可玩');

    expect(children(actions!).map((n) => n.properties.className)).toEqual([['fs-gamecard__hint']]);
    expect(toString(children(actions!)[0]!)).toBe('请用微信扫码或长按识别');

    expect(qrSide!.tagName).toBe('div');
    expect(qrSide!.properties.className).toEqual(['fs-gamecard__qr-side']);
    expect(elements(qrSide!, 'img')[0]!.properties.src).toBe('https://s3.lumio.games/showcase/qr-laoba-wechat.png');
  });

  it('supports multiple gamecards, optional QR omission, CRLF, and rejects unsafe URL schemes', async () => {
    const { tree } = await render([
      '::: gamecards',
      '::: gamecard',
      '- title: [Clearwater Diary ↗](https://lumio.games/g/clearwater)',
      '- status: prereg | 🟡 Pre-Order / Wishlist',
      '- tagline: Cozy cartoon fishing sim',
      '- cta: Wishlist ↗',
      '- hint: Click to open directly',
      ':::',
      '::: gamecard',
      '- icon: ![Evil](javascript:alert(1))',
      '- qr: ![BadQR](javascript:alert(2))',
      '- title: [Blocked Game](javascript:alert(3))',
      '- status: demo | 🔵 Playable Demo',
      '- cta: Should not render',
      '- hint: Safe fallback',
      ':::',
      ':::',
    ].join('\r\n'));

    const cards = children(children(tree)[0]!);
    expect(cards).toHaveLength(2);

    // Card 1: no QR side, arrow not duplicated, prereg status
    expect(cards[0]!.properties.dataStatus).toBe('prereg');
    expect(children(cards[0]!)).toHaveLength(1);
    const title1 = elements(cards[0]!, 'a')[1]!;
    expect(toString(title1)).toBe('Clearwater Diary ↗');
    expect(elements(title1, 'span')).toHaveLength(0);

    // Card 2: javascript: URLs stripped so no links or unsafe img srcs exist
    expect(cards[1]!.properties.dataStatus).toBe('demo');
    expect(elements(cards[1]!, 'a')).toHaveLength(0);
    expect(elements(cards[1]!, 'img')).toHaveLength(0);
    expect(toString(cards[1]!)).toContain('Blocked Game');
    expect(toString(cards[1]!)).not.toContain('Should not render');
  });

  it('leaves ::: gamecards / ::: gamecard literal inside fenced code blocks and escaped lines', async () => {
    const sample = '::: gamecards\n::: gamecard\n- title: Demo\n:::\n:::';
    const { tree } = await render([
      '```markdown',
      sample,
      '```',
      '',
      '\\::: gamecards',
    ].join('\n'));

    expect(elements(tree, 'pre').map((n) => toString(n).trim())).toEqual([sample]);
    expect(elements(tree, 'div').filter((n) => n.properties.className?.toString().includes('fs-gamecard'))).toHaveLength(0);
    expect(elements(tree, 'p').map(toString)).toContain('::: gamecards');
  });

  it('recognizes extended gamecard statuses (rejected, paused, reviewing, suspended) with or without label', async () => {
    const { tree } = await render([
      '::: gamecards',
      '::: gamecard',
      '- title: Game A',
      '- status: rejected | 已驳回',
      ':::',
      '::: gamecard',
      '- title: Game B',
      '- status: paused | 已暂停',
      ':::',
      '::: gamecard',
      '- title: Game C',
      '- status: reviewing | 审核中',
      ':::',
      '::: gamecard',
      '- title: Game D',
      '- status: suspended | 已下架',
      ':::',
      '::: gamecard',
      '- title: Game E',
      '- status: paused',
      ':::',
      ':::',
    ].join('\n'));

    const cards = children(children(tree)[0]!);
    expect(cards.map((c) => c.properties.dataStatus)).toEqual([
      'rejected', 'paused', 'reviewing', 'suspended', 'paused',
    ]);
    const labels = cards.map((c) => {
      const pill = elements(c, 'span').find((s) =>
        Array.isArray(s.properties.className) && s.properties.className.includes('fs-gamecard__status'),
      );
      return pill ? toString(pill) : null;
    });
    expect(labels).toEqual(['已驳回', '已暂停', '审核中', '已下架', null]);
  });
});
