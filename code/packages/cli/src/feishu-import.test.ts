import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';
import { convertFeishuXmlToMarkdown, importFeishuDirectory, type FeishuCatalogEntry } from './feishu-import.js';

const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+japoAAAAASUVORK5CYII=', 'base64');
const asset = '1b417f26d2c82529da322249ed0252bd154fb101a4280655aa3e7c8fa3c2a7e0.png';
const signed = 'https://drive-stream.feishu.cn/space/api/box/stream/download/all/img-token?signature=temporary';
const catalog = new Map<string, FeishuCatalogEntry>([
  ['welcome-id', { slug: 'welcome', title: '欢迎：Vibe Games', doc_order: 0, doc_status: 'verified', doc_parent: 'home' }],
  ['player-id', { slug: 'player-guide', title: '玩家手册', targetPath: 'players/player-guide.md' }],
  ['dev-id', { slug: 'release', title: '发布指南' }],
]);

const welcome = `<?xml version="1.0"?>
<document doc-id="welcome-id">
  <title>导出时的标题</title>
  <heading level="2">从这里开始</heading>
  <callout emoji="💡" background-color="light-purple">
    <p>AI 提示词</p>
    <p>让 <b>AI</b> 解释 <code>build</code>。</p>
  </callout>
  <grid>
    <column width-ratio="0.5">
      <callout color="green"><p>🎮 我是玩家</p><p>找到<em>下一款</em>游戏。</p></callout>
      <ul><li>打开<cite type="doc" doc-id="player-id"/></li><li>开始游玩</li></ul>
      <button text="进入游戏" href="https://play.example/start" color="green"/>
    </column>
    <column width-ratio="0.5">
      <callout icon="🛠️" background="blue" title="我是开发者"><p>先读<mention-doc token="dev-id"/>。</p></callout>
      <ol><li>创建项目</li><li>测试发布</li></ol>
      <button action="OpenLink" src="https://dev.example/" background-color="light-blue">开发者中心</button>
    </column>
  </grid>
  <h3>子页面</h3><sub-page-list/>
  <table>
    <colgroup><col width="300"/></colgroup>
    <thead><tr><th>平台</th><th>类型</th><th>地区</th><th>费用</th><th>核验</th><th>指南</th></tr></thead>
    <tbody><tr><td><p>PC | Web</p></td><td>游戏</td><td>全球</td><td>免费</td>
      <td><p>本地</p><p>线上</p></td><td><cite type="doc" doc-id="dev-id"/></td></tr></tbody>
  </table>
  <image token="img-token" src="${signed}" alt="首页截图"/>
  <whiteboard id="board-id" preview="../downloads/board.png" alt="工作流程"/>
</document>`;

const expected = `---
title: "欢迎：Vibe Games"
url_slug: "welcome"
visibility: public
doc_order: 0
doc_status: "verified"
doc_parent: "home"
---

## 从这里开始

> [!purple 💡] AI 提示词
> 让 **AI** 解释 \`build\`。

::: columns
::: col
> [!green 🎮] 我是玩家
> 找到*下一款*游戏。

- 打开[[player-guide|玩家手册]]
- 开始游玩

[进入游戏](https://play.example/start){.btn .btn-green}
:::
::: col
> [!blue 🛠️] 我是开发者
> 先读[[release|发布指南]]。

1. 创建项目
2. 测试发布

[开发者中心](https://dev.example/){.btn .btn-blue}
:::
:::

### 子页面

::: subpages

| 平台 | 类型 | 地区 | 费用 | 核验 | 指南 |
| --- | --- | --- | --- | --- | --- |
| PC \\| Web | 游戏 | 全球 | 免费 | 本地<br>线上 | [[release\\|发布指南]] |

![首页截图](/_attachments/${asset})

![工作流程](/_attachments/${asset})
`;

describe('Feishu XML compiler', () => {
  it('compiles the complete Welcome Page to exact Rich Markdown', () => {
    const opts = { catalog, assets: new Map([['img-token', asset], ['board-id', asset]]), strict: true };
    expect(convertFeishuXmlToMarkdown(welcome, opts)).toEqual({
      markdown: expected, localizedAssets: [asset], unresolvedCites: [], warnings: [],
    });
  });

  it('preserves fragments, XML entities, nested lists, and literal code fences', () => {
    const xml = [
      '<title>A &amp; B: &quot;yes&quot;</title>',
      '<!-- ignored --><h1>One</h1><h6>Six</h6>',
      '<ol seq="9"><li><p>Setup</p><ul><li>Run <code>a`b</code></li></ul></li><li>Done</li></ol>',
      '<p><a href="https://example.org/?a=1&amp;b=2" title="a > b">Docs &#x1F4D6;</a><br/>next</p>',
      '<code-block language="ts"><![CDATA[  const fence = "```";\n]]></code-block>',
      '<pre lang="sh"><code>echo &lt;tag&gt;</code></pre>',
    ].join('\n');
    expect(convertFeishuXmlToMarkdown(xml).markdown).toBe([
      '---', 'title: "A & B: \\"yes\\""', 'url_slug: "a-b-yes"', 'visibility: public', '---', '',
      '# One', '', '###### Six', '', '9. Setup', '   - Run ``a`b``', '10. Done', '',
      '[Docs 📖](https://example.org/?a=1&b=2)  ', 'next', '',
      '````ts', '  const fence = "```";', '````', '', '```sh', 'echo <tag>', '```', '',
    ].join('\n'));
  });

  it.each([
    ['light-yellow', 'amber'], ['orange', 'amber'], ['medium-red', 'red'], ['grey', 'gray'], ['unknown', 'gray'],
  ])('maps the %s callout and keeps a full leading emoji', (input, output) => {
    const xml = `<callout background-color="${input}"><p>👩🏽‍💻 Status</p><p>One</p><p>Two</p></callout>`;
    expect(convertFeishuXmlToMarkdown(xml).markdown).toContain(`> [!${output} 👩🏽‍💻] Status\n> One\n>\n> Two`);
  });

  it.each([
    ['green', 'green'], ['primary', 'primary'], ['blue', 'blue'], ['yellow', 'amber'],
    ['amber', 'amber'], ['outline', 'outline'], ['', 'primary'], ['unknown', 'primary'],
  ])('maps button color "%s" and retains inner text', (color, style) => {
    const xml = `<button url="https://example.net/a(b)" color="${color}">Read &amp; play</button>`;
    expect(convertFeishuXmlToMarkdown(xml).markdown).toContain(`[Read & play](https://example.net/a%28b%29){.btn .btn-${style}}`);
  });

  it('strips only a configured leading promo, after the document title', () => {
    const promo = '<callout block-id="unique" color="blue"><p>Join us</p></callout>';
    const source = '<title>Wiki</title>' + promo + '<p>Content</p>' + promo;
    for (const signature of ['Join us', '<callout color="blue"><p>Join us</p></callout>']) {
      expect(convertFeishuXmlToMarkdown(source, { stripPromoHeader: signature }).markdown)
        .toMatch(/---\n\nContent\n\n> \[!blue\] Join us\n$/);
    }
    expect(convertFeishuXmlToMarkdown(source).markdown.match(/Join us/g)).toHaveLength(2);
    expect(convertFeishuXmlToMarkdown(source, { stripPromoHeader: 'Join' }).markdown.match(/Join us/g)).toHaveLength(2);
  });

  it('reports missing references once and keeps expired media URLs out of the page', () => {
    const xml = `<p>Read <cite type="doc" doc-id="lost" title="旧指南"/> and <mention-doc doc-id="lost"/>.</p>
      <p><a href="${signed}"><img url="${signed}" token="missing" caption="截图"/></a></p>
      <whiteboard id="missing-board" preview="${signed}"/>`;
    const result = convertFeishuXmlToMarkdown(xml);
    expect(result.unresolvedCites).toEqual(['lost']);
    expect(result.warnings).toEqual(['Unresolved document cite: lost', 'Missing local img: missing', 'Missing local whiteboard: missing-board']);
    expect(result.markdown).toContain('Read 旧指南 and lost.\n\n截图\n\nWhiteboard');
    expect(result.markdown).not.toContain('feishu.cn');
    expect(() => convertFeishuXmlToMarkdown(xml, { strict: true })).toThrow('Unresolved document cite: lost');
  });

  it('replaces a signed URL reused in prose, code and links while preserving a normal Feishu doc link', () => {
    const url = 'https://team.feishu.cn/temporary/pic?session=abc_123';
    const xml = `<img token="pic" src="${url}"/><p>（${url}）。</p><pre><code>${url}</code></pre>
      <p><a href="https://open.feishu.cn/open-apis/drive/v1/medias/token/download?signature=secret">Preview</a></p>
      <p><a href="${url}">Download</a> / <a href="https://team.feishu.cn/wiki/guide">Guide</a></p>`;
    const { markdown } = convertFeishuXmlToMarkdown(xml, { assets: new Map([['pic', asset]]) });
    expect(markdown).not.toContain('/temporary/');
    expect(markdown).not.toContain('session=');
    expect(markdown).not.toContain('signature=');
    expect(markdown).toContain(`[Download](/_attachments/${asset}) / [Guide](https://team.feishu.cn/wiki/guide)`);
  });

  it('preserves formatted emoji titles, three-column grids and literal directive examples', () => {
    const xml = '<grid><column><callout><p><b>🎮 玩家</b></p></callout></column>' +
      '<column><p>::: subpages</p></column><column><p># Heading example</p></column></grid>';
    expect(convertFeishuXmlToMarkdown(xml).markdown).toContain([
      '::: columns cols=3', '::: col', '> [!gray 🎮] **玩家**', ':::', '::: col',
      '\\::: subpages', ':::', '::: col', '\\# Heading example', ':::', ':::',
    ].join('\n'));
  });

  it('accounts for merged cells and pads ragged rows in GFM tables', () => {
    const xml = '<table><tr><th rowspan="2">A</th><th colspan="2">B</th></tr><tr><td>X</td><td>Y</td></tr><tr><td>C</td></tr></table>';
    expect(convertFeishuXmlToMarkdown(xml).markdown).toContain('| A | B |  |\n| --- | --- | --- |\n|  | X | Y |\n| C |  |  |');
  });

  it.each(['<p>unfinished', '<callout><p></callout>', '<img token=oops/>', '<!DOCTYPE doc><p>x</p>'])(
    'rejects malformed or unsupported XML declarations', xml => {
      expect(() => convertFeishuXmlToMarkdown(xml)).toThrow('Invalid Feishu XML');
    },
  );
});

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const temporary: string[] = [];
afterEach(async () => {
  while (temporary.length) await rm(temporary.pop()!, { recursive: true, force: true });
});

async function fixture() {
  const root = await mkdtemp(join(packageRoot, '.feishu-test-'));
  temporary.push(root);
  const inputDir = join(root, 'export');
  const outDir = join(root, 'vault', 'Doc');
  await mkdir(inputDir);
  return { root, inputDir, outDir };
}

function cli(tmp: string, ...args: string[]) {
  return promisify(execFile)(process.execPath, ['--import', 'tsx', 'src/main.ts', 'import-feishu', ...args], {
    cwd: packageRoot, env: { ...process.env, TSX_DISABLE_CACHE: '1', TMPDIR: tmp },
  });
}

describe('Feishu directory import', () => {
  it('runs the CLI on a nested export, deduplicates real downloads by SHA-256, and can be rerun', async () => {
    const { root, inputDir, outDir } = await fixture();
    const catalogPath = join(root, 'custom-catalog.json');
    await mkdir(join(inputDir, 'start'));
    await mkdir(join(inputDir, 'downloads'));
    await writeFile(catalogPath, JSON.stringify(Object.fromEntries(catalog)));
    await writeFile(join(inputDir, 'start', 'welcome.xml'), welcome);
    await writeFile(join(inputDir, 'dev-id.xml'), '<title>发布指南</title><p><cite doc-id="welcome-id"/></p>');
    await writeFile(join(inputDir, 'player-id.xml'), '<title>玩家手册</title><img path="@./downloads/board.png"/>');
    await writeFile(join(inputDir, 'downloads', 'img-token'), pixel);
    await writeFile(join(inputDir, 'downloads', 'board.png'), pixel);
    await writeFile(join(inputDir, 'downloads', 'unused.png'), 'unused');

    const args = ['--input', inputDir, '--out', outDir, '--catalog', catalogPath, '--strict'];
    const { stdout } = await cli(root, ...args);
    expect(stdout).toContain('Converted 3/3 pages, localized 1 asset.');
    expect(await readFile(join(outDir, 'start', 'welcome.md'), 'utf8')).toBe(expected);
    expect(await readFile(join(outDir, 'players', 'player-guide.md'), 'utf8')).toContain(`![Image](/_attachments/${asset})`);
    expect(await readFile(join(outDir, 'release.md'), 'utf8')).toContain('[[welcome|欢迎：Vibe Games]]');
    expect(await readFile(join(outDir, '_attachments', asset))).toEqual(pixel);
    expect(await readdir(join(outDir, '_attachments'))).toEqual([asset]);

    const report = await readFile(join(outDir, 'migration-report.json'), 'utf8');
    expect(JSON.parse(report)).toEqual({ pages: 3, converted: 3, localizedAssets: 1, unresolvedCites: [], warnings: [] });
    const before = await stat(join(outDir, '_attachments', asset), { bigint: true });
    await cli(root, ...args);
    expect(await readFile(join(outDir, 'migration-report.json'), 'utf8')).toBe(report);
    expect(await readdir(join(outDir, '_attachments'))).toEqual([asset]);
    expect((await stat(join(outDir, '_attachments', asset), { bigint: true })).mtimeNs).toBe(before.mtimeNs);
  });

  it('builds a catalog before converting forward references when no catalog is supplied', async () => {
    const opts = await fixture();
    await writeFile(join(opts.inputDir, 'a.xml'), '<docx id="a"><title>A</title><cite type="doc" doc-id="other"/></docx>');
    await writeFile(join(opts.inputDir, 'z.xml'), '<docx id="other"><title>Other</title><mention-doc doc-id="a"/></docx>');
    await importFeishuDirectory({ ...opts, strict: true });
    expect(await readFile(join(opts.outDir, 'a.md'), 'utf8')).toContain('[[other|Other]]');
    expect(await readFile(join(opts.outDir, 'other.md'), 'utf8')).toContain('[[a|A]]');
  });

  it('keeps the previous vault intact on a strict failure and reports the affected pages in permissive mode', async () => {
    const { root, inputDir, outDir } = await fixture();
    await mkdir(outDir, { recursive: true });
    await writeFile(join(outDir, 'ready.md'), 'previous import\n');
    await writeFile(join(inputDir, 'a.xml'), '<title>Ready</title><img src="download.png"/>');
    await writeFile(join(inputDir, 'download.png'), pixel);
    await writeFile(join(inputDir, 'z.xml'), '<title>Z</title><p><cite doc-id="missing"/></p>');
    await expect(cli(root, '--input', inputDir, '--out', outDir, '--strict')).rejects.toMatchObject({
      code: 1, stderr: expect.stringContaining('z.xml: Unresolved document cite: missing'),
    });
    expect(await readdir(outDir)).toEqual(['ready.md']);
    expect(await readFile(join(outDir, 'ready.md'), 'utf8')).toBe('previous import\n');
    const report = await importFeishuDirectory({ inputDir, outDir });
    expect(report.unresolvedCites).toEqual(['missing']);
    expect(report.warnings).toEqual([{ page: 'z.xml', message: 'Unresolved document cite: missing' }]);
    expect(JSON.parse(await readFile(join(outDir, 'migration-report.json'), 'utf8'))).toEqual(report);
  });

  it('reads the default catalog, strips the promo before resolving assets, and uses a custom attachments directory', async () => {
    const opts = await fixture();
    await writeFile(join(opts.inputDir, 'page.xml'), '<title>Original</title><callout><img token="promo"/></callout><img src="local.png"/>');
    await writeFile(join(opts.inputDir, 'local.png'), pixel);
    await writeFile(join(opts.inputDir, 'catalog.json'), JSON.stringify({ page: { slug: 'guide', title: 'Guide' } }));
    const attachmentsDir = join(opts.root, 'public', '_attachments');
    const report = await importFeishuDirectory({ ...opts, attachmentsDir, strict: true, stripPromoHeader: '<callout><img token="promo"/></callout>' });
    expect(report.localizedAssets).toBe(1);
    expect(await readFile(join(attachmentsDir, asset))).toEqual(pixel);
    expect(await readFile(join(opts.outDir, 'guide.md'), 'utf8')).toContain(`![Image](/_attachments/${asset})`);
  });

  it('resolves same-named token downloads relative to each XML page', async () => {
    const opts = await fixture();
    for (const name of ['alpha', 'beta']) {
      const folder = join(opts.inputDir, name);
      await mkdir(folder);
      await writeFile(join(folder, 'index.xml'), `<title>${name}</title><img token="photo"/>`);
    }
    await writeFile(join(opts.inputDir, 'alpha', 'photo.png'), pixel);
    await writeFile(join(opts.inputDir, 'beta', 'photo.svg'), '<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const report = await importFeishuDirectory({ ...opts, strict: true });
    expect(report.localizedAssets).toBe(2);
    expect(await readFile(join(opts.outDir, 'alpha', 'alpha.md'), 'utf8')).toContain(`/_attachments/${asset}`);
    expect(await readFile(join(opts.outDir, 'beta', 'beta.md'), 'utf8')).toMatch(/\/_attachments\/[\da-f]{64}\.svg\)/);
  });

  it('rejects escaping paths and colliding targets before writing any pages', async () => {
    const opts = await fixture();
    await writeFile(join(opts.inputDir, 'a.xml'), '<title>A</title>');
    await writeFile(join(opts.inputDir, 'b.xml'), '<title>B</title>');
    const catalogPath = join(opts.inputDir, 'catalog.json');
    const entries = { a: { title: 'A', slug: 'a', targetPath: '../bad.md' }, b: { title: 'B', slug: 'b' } };
    await writeFile(catalogPath, JSON.stringify(entries));
    await expect(importFeishuDirectory(opts)).rejects.toThrow('targetPath');
    entries.a.targetPath = 'b.md';
    await writeFile(catalogPath, JSON.stringify(entries));
    await expect(importFeishuDirectory(opts)).rejects.toThrow('duplicate Markdown target');
    entries.a.targetPath = 'b.md/nested.md';
    await writeFile(catalogPath, JSON.stringify(entries));
    await expect(importFeishuDirectory(opts)).rejects.toThrow('Conflicting output paths');
    await expect(readdir(opts.outDir)).rejects.toMatchObject({ code: 'ENOENT' });
  });
});
