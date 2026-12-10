import { unified, type Processor } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import remarkBreaks from 'remark-breaks';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeStringify from 'rehype-stringify';
import type { BundledLanguage, Highlighter } from 'shiki';
import { visit } from 'unist-util-visit';
import { toString as mdToString } from 'mdast-util-to-string';

import type { Root as MdastRoot } from 'mdast';
import type { Root as HastRoot, Element } from 'hast';

import type {
  RenderMarkdownOptions,
  RenderResult,
  RenderedLink,
} from '../types.js';
import { remarkWikilinks } from './plugins/wikilinks.js';
import { remarkEmbeds } from './plugins/embeds.js';
import { remarkCallouts } from './plugins/callouts.js';
import { remarkHighlights } from './plugins/highlights.js';
import { remarkComments } from './plugins/comments.js';
import { remarkInlineTags } from './plugins/inline-tags.js';
import { remarkBlockIds } from './plugins/block-ids.js';
import { remarkObsidianTasks } from './plugins/tasks.js';
import { remarkMermaid } from './plugins/mermaid.js';
import { remarkWikiBlocks, rehypeWikiButtons, rehypeWikiGamecards, rehypeWikiTables } from './plugins/wiki-blocks.js';

const SHIKI_IDLE_DISPOSE_MS = 60_000;

let highlighterPromise: Promise<Highlighter> | null = null;
let shikiIdleTimer: ReturnType<typeof setTimeout> | null = null;
let activeRenderCount = 0;
const loadingLangs = new Map<string, Promise<void>>();
const loadingThemes = new Map<string, Promise<void>>();

const SKIP_SHIKI_LANGS = new Set(['mermaid', 'math', 'text', 'txt', 'plain', 'plaintext']);

function cancelShikiIdleDispose(): void {
  if (shikiIdleTimer) {
    clearTimeout(shikiIdleTimer);
    shikiIdleTimer = null;
  }
}

function scheduleShikiIdleDispose(): void {
  cancelShikiIdleDispose();
  if (!highlighterPromise || activeRenderCount > 0) return;
  shikiIdleTimer = setTimeout(() => {
    shikiIdleTimer = null;
    if (activeRenderCount > 0 || !highlighterPromise) return;
    const pending = highlighterPromise;
    highlighterPromise = null;
    loadingLangs.clear();
    loadingThemes.clear();
    void pending
      .then((h) => h.dispose())
      .catch(() => undefined);
  }, SHIKI_IDLE_DISPOSE_MS);
  shikiIdleTimer.unref?.();
}

/**
 * 扫描 markdown 原文，判断是否含代码块以及出现过的候选语言标签。
 * 无代码块时不加载 shiki / Oniguruma WASM，避免空载常驻内存。
 */
export function detectShikiUsage(body: string): {
  hasCodeBlock: boolean;
  langs: string[];
} {
  let hasCodeBlock = false;
  const langs = new Set<string>();

  // 1. 扫描围栏代码块 (``` 或 ~~~)，正确配对开闭围栏避免误把正文当语言名
  let openFenceChar = '';
  let openFenceLen = 0;
  for (const line of body.split(/\r?\n/)) {
    const m = line.match(/^[ \t]*(`{3,}|~{3,})([^\n]*)$/);
    if (!m) continue;
    const fence = m[1]!;
    const rest = m[2]!.trim();
    if (!openFenceChar) {
      // CommonMark: backtick fence info string cannot contain backticks
      if (fence[0] === '`' && rest.includes('`')) continue;
      openFenceChar = fence[0]!;
      openFenceLen = fence.length;
      const rawLang = (rest.split(/\s+/)[0] ?? '').toLowerCase();
      if (rawLang === 'mermaid' || rawLang === 'math') continue;
      hasCodeBlock = true;
      if (rawLang && !SKIP_SHIKI_LANGS.has(rawLang)) {
        langs.add(rawLang);
      }
    } else if (fence[0] === openFenceChar && fence.length >= openFenceLen && rest === '') {
      openFenceChar = '';
      openFenceLen = 0;
    }
  }

  // 2. 扫描原始 HTML 里的 <code class="language-xxx">
  const htmlCodeRe = /<code\b[^>]*\bclass\s*=\s*["'][^"']*\blanguage-([a-z0-9_+#.-]+)/gi;
  let hm: RegExpExecArray | null;
  while ((hm = htmlCodeRe.exec(body)) !== null) {
    const rawLang = (hm[1] ?? '').toLowerCase();
    if (rawLang === 'mermaid' || rawLang === 'math') continue;
    hasCodeBlock = true;
    if (rawLang && !SKIP_SHIKI_LANGS.has(rawLang)) {
      langs.add(rawLang);
    }
  }

  return { hasCodeBlock, langs: [...langs] };
}

async function getHighlighter(
  themes: { light: string; dark: string },
  candidateLangs: string[],
): Promise<{
  highlighter: Highlighter;
  rehypeShikiFromHighlighter: (typeof import('@shikijs/rehype/core'))['default'];
}> {
  const [shikiMod, rehypeShikiMod] = await Promise.all([
    import('shiki'),
    import('@shikijs/rehype/core'),
  ]);
  const { bundledLanguages, createHighlighter } = shikiMod;

  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [themes.light, themes.dark],
      langs: [],
    });
  }
  const highlighter = await highlighterPromise;

  const loadedThemes = new Set(highlighter.getLoadedThemes());
  for (const theme of [themes.light, themes.dark]) {
    if (!theme || loadedThemes.has(theme)) continue;
    let p = loadingThemes.get(theme);
    if (!p) {
      p = highlighter
        .loadTheme(theme as Parameters<Highlighter['loadTheme']>[0])
        .catch((e) => {
          console.warn('[obsidian/shiki] failed to load theme:', theme, (e as Error).message);
        })
        .finally(() => loadingThemes.delete(theme));
      loadingThemes.set(theme, p);
    }
    await p;
  }

  const loadedLangs = new Set(highlighter.getLoadedLanguages());
  const toLoad = candidateLangs.filter(
    (lang): lang is BundledLanguage =>
      Object.prototype.hasOwnProperty.call(bundledLanguages, lang) && !loadedLangs.has(lang),
  );
  if (toLoad.length > 0) {
    await Promise.all(
      toLoad.map((lang) => {
        let p = loadingLangs.get(lang);
        if (!p) {
          p = highlighter
            .loadLanguage(lang)
            .catch((e) => {
              console.warn('[obsidian/shiki] failed to load lang:', lang, (e as Error).message);
            })
            .finally(() => loadingLangs.delete(lang));
          loadingLangs.set(lang, p);
        }
        return p;
      }),
    );
  }

  return {
    highlighter,
    rehypeShikiFromHighlighter: rehypeShikiMod.default,
  };
}

/** 把 mdast heading 收集出来,顺便补 id(这里只是抽出来,id 由 rehype-slug 实际写入) */
function collectHeadings(): {
  plugin: () => (tree: HastRoot) => void;
  headings: { level: number; id: string; text: string }[];
} {
  const headings: { level: number; id: string; text: string }[] = [];
  return {
    plugin: () => (tree: HastRoot) => {
      visit(tree, 'element', (node: Element) => {
        const tag = node.tagName;
        if (!/^h[1-6]$/.test(tag)) return;
        const level = Number(tag.slice(1));
        const id = String((node.properties?.id as string | undefined) ?? '');
        const text = textOfHeading(node);
        if (id && text) headings.push({ level, id, text });
      });
    },
    headings,
  };
}

/** heading 文本(过滤 autolink 的 # 锚点 child) */
function textOfHeading(node: Element): string {
  let out = '';
  for (const c of node.children) {
    if (c.type === 'text') {
      out += c.value;
      continue;
    }
    if (c.type === 'element') {
      // 跳过 rehype-autolink-headings 添加的 a.heading-anchor
      const className = (c.properties?.className as string[] | string | undefined);
      const arr = Array.isArray(className) ? className : typeof className === 'string' ? [className] : [];
      if (c.tagName === 'a' && arr.includes('heading-anchor')) continue;
      // 其它(如 <em>、<code>)递归
      out += textOfElement(c);
    }
  }
  return out.trim();
}

function textOfElement(node: Element): string {
  let out = '';
  visit(node, 'text', (n: { value: string }) => {
    out += n.value;
  });
  return out;
}

/**
 * 主入口:markdown body → RenderResult
 *
 * 顺序很重要(每一步都跑在前一步的结果上):
 * 1. parse markdown
 * 2. comments(尽早清掉,免得正则误伤)
 * 3. wikilinks 和 embeds 替换为 html node(避免被 link/image 默认规则吃掉)
 * 4. callouts 改造 blockquote
 * 5. highlights / inline-tags
 * 6. block-ids 包末尾 ^id 块
 * 7. tasks 给 list item 打 data-task
 * 8. mermaid 代码块替换为 div
 * 9. math + gfm + frontmatter(标准插件,顺序无关)
 * 10. mdast → hast(remark-rehype, allowDangerousHtml + raw)
 * 11. rehype-slug 给 heading 加 id
 * 12. rehype-autolink-headings 给 heading 加 hover anchor
 * 13. shiki 双主题代码高亮
 * 14. katex 渲染 math 节点
 * 15. stringify
 */
export async function renderMarkdown(opts: RenderMarkdownOptions): Promise<RenderResult> {
  const themes = opts.shikiThemes ?? { light: 'github-light', dark: 'github-dark' };
  const collectedLinks: RenderedLink[] = [];
  const blockIds: string[] = [];
  const inlineTags: string[] = [];
  const headingCollector = collectHeadings();

  const shikiUsage = detectShikiUsage(opts.body);
  let html: string;
  if (shikiUsage.hasCodeBlock) {
    cancelShikiIdleDispose();
    activeRenderCount++;
  }
  try {
    const shikiCtx = shikiUsage.hasCodeBlock
      ? await getHighlighter(themes, shikiUsage.langs)
      : null;

    const baseProcessor = unified()
      .use(remarkParse)
      .use(remarkFrontmatter, ['yaml'])
      .use(remarkWikiBlocks)
      .use(remarkComments, { mode: 'hidden' })
      .use(remarkEmbeds, { resolveLink: opts.resolveLink, collectedLinks })
      .use(remarkWikilinks, { resolveLink: opts.resolveLink, collectedLinks })
      .use(remarkCallouts, { allowCustom: true })
      .use(remarkHighlights)
      .use(remarkInlineTags, { collected: inlineTags })
      .use(remarkBlockIds, { collected: blockIds })
      .use(remarkObsidianTasks)
      .use(remarkMermaid)
      .use(remarkGfm)
      .use(remarkMath)
      .use(remarkBreaks)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeWikiButtons)
      .use(rehypeRaw)
      .use(rehypeWikiGamecards)
      .use(rehypeWikiTables)
      .use(rehypeSlug)
      .use(rehypeAutolinkHeadings, {
        behavior: 'append',
        properties: { className: ['heading-anchor'], ariaHidden: 'true', tabIndex: -1 },
        content: { type: 'text', value: '#' },
      })
      // KaTeX 必须在 Shiki 之前 — remark-math 给 math node 的 hChildren 是
      // <code class="language-math math-display">,Shiki 看到 language-* 就接管,
      // KaTeX 就再找不到这类元素了。先 KaTeX 后 Shiki,各管各的。
      .use(rehypeKatex, { strict: 'ignore', output: 'html' });

    const withHighlight = shikiCtx
      ? baseProcessor.use(shikiCtx.rehypeShikiFromHighlighter, shikiCtx.highlighter, {
          themes: { light: themes.light, dark: themes.dark },
          defaultColor: false,
          addLanguageClass: true,
          fallbackLanguage: 'text',
          onError: (e) => console.warn('[obsidian/shiki]', (e as Error).message),
        })
      : baseProcessor;

    const processor: Processor<MdastRoot, MdastRoot, HastRoot, HastRoot, string> = withHighlight
      .use(headingCollector.plugin)
      .use(rehypeStringify, { allowDangerousHtml: true });

    const file = await processor.process(opts.body);
    html = String(file).trim();
  } finally {
    if (shikiUsage.hasCodeBlock) {
      activeRenderCount = Math.max(0, activeRenderCount - 1);
      scheduleShikiIdleDispose();
    }
  }

  // 给 plain text:用 mdast 抽(已 strip 大多数 markdown,但带 wikilink 后字符干净)
  const text = stripMd(opts.body);

  return {
    html,
    text,
    links: dedupeLinks(collectedLinks),
    headings: headingCollector.headings,
    blockIds,
    inlineTags,
  };
}

function dedupeLinks(arr: RenderedLink[]): RenderedLink[] {
  const seen = new Set<string>();
  const out: RenderedLink[] = [];
  for (const l of arr) {
    const k = `${l.embed ? '!' : ''}${l.kind}:${l.resolved}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(l);
  }
  return out;
}

/** 基于 markdown body 抽 plain text(用于摘要 / FTS / word count) */
function stripMd(body: string): string {
  // 用 mdast 抽:把全部 markdown 渲染成 mdast(无插件) → mdToString 拿纯文字
  // 但这里也直接走 regex 简化版,效果够用,而且不需要再跑一次完整 pipeline。
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[\[[^\]]+\]\]/g, ' ')
    .replace(/\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/==([^=]+)==/g, '$1')
    .replace(/%%[\s\S]*?%%/g, ' ')
    .replace(/^>\s*\[![^\]]+\][+-]?\s*/gm, '')
    .replace(/[#>*_~`]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 让 mdast-util-to-string 在测试用例 / 调试场景仍可被 import 时找到(side-effect 防 tree-shake)
export { mdToString };
