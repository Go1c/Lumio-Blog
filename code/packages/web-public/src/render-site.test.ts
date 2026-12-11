import { access, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Database } from 'better-sqlite3';
import type { NoteRow, SiteConfig } from '@opennote/core';
import { describe, expect, it } from 'vitest';
import {
  composeStyles,
  HTML_ALIAS_FILES,
  removeStaleHtmlFiles,
  renderSite,
  STATIC_ASSETS,
  staticHtmlFilename,
} from './render-site.js';

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

describe('removeStaleHtmlFiles', () => {
  it('removes generated html files that are no longer expected', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'opennote-render-'));
    await mkdir(join(dir, 'nested'));
    await writeFile(join(dir, 'keep.html'), 'keep');
    await writeFile(join(dir, 'stale.html'), 'stale');
    await writeFile(join(dir, 'asset.txt'), 'asset');

    await removeStaleHtmlFiles(dir, new Set(['keep.html']));

    expect(await exists(join(dir, 'keep.html'))).toBe(true);
    expect(await exists(join(dir, 'stale.html'))).toBe(false);
    expect(await readFile(join(dir, 'asset.txt'), 'utf-8')).toBe('asset');
    expect(await exists(join(dir, 'nested'))).toBe(true);
  });

  it('only touches the extensions it is told about', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'opennote-render-ext-'));
    await writeFile(join(dir, 'stale.html'), 'stale');
    await writeFile(join(dir, 'stale.md'), 'stale');

    await removeStaleHtmlFiles(dir, new Set(), ['.md']);

    expect(await exists(join(dir, 'stale.html'))).toBe(true);
    expect(await exists(join(dir, 'stale.md'))).toBe(false);
  });
});

describe('staticHtmlFilename and archive output', () => {
  it('matches decodeURI(encodeURIComponent(segment)) so static servers resolve UTF-8, spaces, and reserved chars', () => {
    expect(staticHtmlFilename('游戏开发')).toBe('游戏开发.html');
    expect(staticHtmlFilename('AI Native')).toBe('AI Native.html');
    expect(staticHtmlFilename('rendering/realtime')).toBe('rendering%2Frealtime.html');
    expect(staticHtmlFilename('游戏/开发')).toBe('游戏%2F开发.html');
    expect(staticHtmlFilename('C++')).toBe('C%2B%2B.html');
    expect(staticHtmlFilename('C#')).toBe('C%23.html');
    expect(staticHtmlFilename('100%')).toBe('100%.html');
    expect(staticHtmlFilename('../etc')).toBe('..%2Fetc.html');
  });

  it('writes decoded UTF-8/space tag and folder pages and removes legacy percent-encoded stale files', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-render-tags-'));
    await mkdir(join(out, 'tags'), { recursive: true });
    await mkdir(join(out, 'folders'), { recursive: true });
    // 模拟旧版本写出的百分号编码文件名,确认重渲染会自动清理
    await writeFile(join(out, 'tags', `${encodeURIComponent('游戏开发')}.html`), 'legacy');
    await writeFile(join(out, 'folders', `${encodeURIComponent('Game AI')}.html`), 'legacy');

    await renderSite({
      db: fakeDb(
        [
          note({
            slug: 'devlog-2611',
            title: 'AI Native 开发日志',
            source_path: '游戏开发/devlog-2611.md',
          }),
          note({
            slug: 'agents',
            title: 'Agents',
            source_path: 'Game AI/agents.md',
          }),
        ],
        [
          { slug: 'devlog-2611', tag: '游戏开发' },
          { slug: 'devlog-2611', tag: 'AI Native' },
          { slug: 'devlog-2611', tag: 'rendering/realtime' },
          { slug: 'devlog-2611', tag: '游戏/开发' },
          { slug: 'agents', tag: 'C++' },
        ],
      ),
      out,
      config,
    });

    expect(await exists(join(out, 'tags', '游戏开发.html'))).toBe(true);
    expect(await exists(join(out, 'tags', `${encodeURIComponent('游戏开发')}.html`))).toBe(false);
    expect(await exists(join(out, 'tags', 'AI Native.html'))).toBe(true);
    expect(await exists(join(out, 'tags', 'rendering%2Frealtime.html'))).toBe(true);
    expect(await exists(join(out, 'tags', '游戏%2F开发.html'))).toBe(true);
    expect(await exists(join(out, 'tags', 'C%2B%2B.html'))).toBe(true);

    expect(await exists(join(out, 'folders', '游戏开发.html'))).toBe(true);
    expect(await exists(join(out, 'folders', 'Game AI.html'))).toBe(true);
    expect(await exists(join(out, 'folders', `${encodeURIComponent('Game AI')}.html`))).toBe(false);

    const tagHtml = await readFile(join(out, 'tags', '游戏开发.html'), 'utf-8');
    expect(tagHtml).toContain('游戏开发');
    expect(tagHtml).toContain('AI Native 开发日志');
  });

  it('downgrades inline .cm-tag links without a generated tag page to plain spans to avoid 404s', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-render-inline-tag-'));
    await renderSite({
      db: fakeDb(
        [
          note({
            slug: 'discord-guide',
            title: 'Discord Guide',
            source_path: 'Doc/discord-guide.md',
            body_html: '<p>Join <a class="cm-tag" href="/tags/general.html">#general</a> and see <a class="cm-tag" href="/tags/Unity.html">#Unity</a>.</p>',
          }),
        ],
        [{ slug: 'discord-guide', tag: 'Unity' }],
      ),
      out,
      config,
    });

    const html = await readFile(join(out, 'docs', 'discord-guide.html'), 'utf-8');
    expect(html).toContain('<span class="cm-tag">#general</span>');
    expect(html).not.toContain('/tags/general.html');
    expect(html).toContain('<a class="cm-tag" href="/tags/Unity.html">#Unity</a>');
  });
});

describe('renderSite visibility', () => {
  it('keeps private notes off the home page and static post output', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-render-site-'));
    await mkdir(join(out, 'posts'), { recursive: true });
    await writeFile(join(out, 'posts', 'private.html'), 'stale private');

    await renderSite({
      db: fakeDb([
        note({ slug: 'public', title: 'Public note', visibility: 'public' }),
        note({ slug: 'unlisted', title: 'Unlisted note', visibility: 'unlisted' }),
        note({ slug: 'link-only', title: 'Link-only note', visibility: 'link-only' }),
        note({ slug: 'private', title: 'Private note', visibility: 'private' }),
      ]),
      out,
      config,
    });

    const home = await readFile(join(out, 'index.html'), 'utf-8');
    expect(home).toContain('Public note');
    expect(home).not.toContain('Unlisted note');
    expect(home).not.toContain('Link-only note');
    expect(home).not.toContain('Private note');
    expect(await exists(join(out, 'posts', 'public.html'))).toBe(true);
    expect(await exists(join(out, 'posts', 'unlisted.html'))).toBe(true);
    expect(await exists(join(out, 'posts', 'link-only.html'))).toBe(true);
    expect(await exists(join(out, 'posts', 'private.html'))).toBe(false);
  });
});

describe('renderSite GEO outputs', () => {
  it('emits llms.txt, llms-full.txt and raw markdown sourced from the vault', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-geo-'));
    const vault = await mkdtemp(join(tmpdir(), 'opennote-geo-vault-'));
    await mkdir(join(vault, 'blog'), { recursive: true });
    await writeFile(
      join(vault, 'blog', 'from-vault.md'),
      '---\ntitle: 来自 vault\n---\n\n## 背景\n\n真正的 markdown 正文。\n',
      'utf-8',
    );

    await renderSite({
      db: fakeDb([
        note({
          slug: 'from-vault',
          title: '来自 vault',
          summary: '一句话摘要。',
          source_path: 'blog/from-vault.md',
        }),
        note({ slug: 'fallback', title: '回退正文', body_text: 'body text fallback' }),
      ]),
      out,
      config: { ...config, paths: { ...config.paths, vault } },
    });

    const llms = await readFile(join(out, 'llms.txt'), 'utf-8');
    expect(llms.startsWith('# Lumio Blog\n')).toBe(true);
    expect(llms).toContain('> Lumio notes');
    expect(llms).toContain(
      '- [来自 vault](https://blog.lumio.games/posts/from-vault.html): 一句话摘要。',
    );

    const raw = await readFile(join(out, 'posts', 'from-vault.md'), 'utf-8');
    expect(raw).toContain('# 来自 vault');
    expect(raw).toContain('- 来源: https://blog.lumio.games/posts/from-vault.html');
    expect(raw).toContain('## 背景\n\n真正的 markdown 正文。');
    expect(raw).not.toContain('title: 来自 vault');

    // vault 里没有对应文件时回退 body_text
    const fallback = await readFile(join(out, 'posts', 'fallback.md'), 'utf-8');
    expect(fallback).toContain('body text fallback');

    const full = await readFile(join(out, 'llms-full.txt'), 'utf-8');
    expect(full).toContain('共 2 篇');
    expect(full).toContain('真正的 markdown 正文。');
    expect(full).toContain('body text fallback');
  });

  it('skips raw markdown for canvas and html notes and for noindex notes', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-geo-kind-'));

    await renderSite({
      db: fakeDb([
        note({ slug: 'md', kind: 'markdown' }),
        note({ slug: 'board', kind: 'canvas' }),
        note({ slug: 'page', kind: 'html' }),
        note({ slug: 'hidden', seo_indexable: 0 }),
      ]),
      out,
      config,
    });

    expect(await exists(join(out, 'posts', 'md.md'))).toBe(true);
    expect(await exists(join(out, 'posts', 'board.md'))).toBe(false);
    expect(await exists(join(out, 'posts', 'page.md'))).toBe(false);
    expect(await exists(join(out, 'posts', 'hidden.md'))).toBe(false);
    // HTML 页面照常产出,只是没有 markdown 端点
    expect(await exists(join(out, 'posts', 'board.html'))).toBe(true);
  });

  it('removes orphaned markdown files left by deleted notes', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-geo-stale-'));
    await mkdir(join(out, 'posts'), { recursive: true });
    await writeFile(join(out, 'posts', 'gone.md'), 'stale markdown');

    await renderSite({ db: fakeDb([note({ slug: 'kept' })]), out, config });

    expect(await exists(join(out, 'posts', 'gone.md'))).toBe(false);
    expect(await exists(join(out, 'posts', 'kept.md'))).toBe(true);
  });

  it('writes a single User-agent: * robots.txt advertising llms files and sitemap', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-geo-robots-'));

    await renderSite({ db: fakeDb([note({ slug: 'a' })]), out, config });

    const robots = await readFile(join(out, 'robots.txt'), 'utf-8');
    expect(robots.match(/^User-agent:/gm)).toEqual(['User-agent:']);
    expect(robots).toContain('User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nDisallow: /n/');
    expect(robots).toContain('# llms.txt: https://blog.lumio.games/llms.txt');
    expect(robots).toContain('# llms-full.txt: https://blog.lumio.games/llms-full.txt');
    expect(robots).toContain('Sitemap: https://blog.lumio.games/sitemap.xml');
  });

  it('honours a config.seo.robots override verbatim', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-geo-robots-override-'));

    await renderSite({
      db: fakeDb([note({ slug: 'a' })]),
      out,
      config: { ...config, seo: { robots: 'User-agent: *\nDisallow: /private/' } },
    });

    const robots = await readFile(join(out, 'robots.txt'), 'utf-8');
    expect(robots).toBe('User-agent: *\nDisallow: /private/\n');
  });

  it('gives every sitemap post entry a lastmod and can be turned off entirely', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-geo-sitemap-'));

    await renderSite({ db: fakeDb([note({ slug: 'a' })]), out, config });
    const sitemap = await readFile(join(out, 'sitemap.xml'), 'utf-8');
    expect(sitemap).toContain(
      '<url><loc>https://blog.lumio.games/about.html</loc><lastmod>2026-06-01T00:00:00.000Z</lastmod></url>',
    );
    expect(sitemap).toContain(
      '<url><loc>https://blog.lumio.games/posts/a.html</loc><lastmod>2026-06-01T00:00:00.000Z</lastmod></url>',
    );
    expect(sitemap).toContain('<loc>https://blog.lumio.games/folders/index.html</loc>');

    const off = await mkdtemp(join(tmpdir(), 'opennote-geo-sitemap-off-'));
    await renderSite({
      db: fakeDb([note({ slug: 'a' })]),
      out: off,
      config: { ...config, seo: { sitemap: false } },
    });
    expect(await exists(join(off, 'sitemap.xml'))).toBe(false);
    expect(await readFile(join(off, 'robots.txt'), 'utf-8')).not.toContain('Sitemap:');
  });
});

describe('renderSite developer docs namespace (/docs/)', () => {
  it('publishes localized Wiki canonicals, translations, Markdown, and playable games on the dual-wing pages', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-wiki-locales-'));
    const docs = { title: 'Studio Wiki', url: 'https://wiki.example' };
    const local: SiteConfig = { ...config, docs, i18n: {
      default_locale: 'en', browser_redirect: 'off', locales: {
        en: { label: 'English', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en' },
        ja: { label: '日本語', html_lang: 'ja', og_locale: 'ja_JP', path_prefix: '/ja', content_lang: 'ja' },
      },
    } };
    const en = { ...note({ slug: 'landing-en', title: 'Welcome', source_path: 'en/Doc/index.md',
      body_html: '<h2>Guides</h2><div class="fs-subpages-slot" data-wiki-subpages="1"></div>' }), url_slug: 'index', lang: 'en' };
    const guide = { ...note({ slug: 'guide-en', title: 'Publish', source_path: 'en/Doc/guide.md' }), lang: 'en', translation_key: 'guide' };
    const ja = { ...note({ slug: 'guide-ja', title: '公開手順', source_path: 'ja/Doc/guide.md' }), lang: 'ja', translation_key: 'guide' };
    const hidden = { ...en, slug: 'hidden-ja', title: 'Unlisted workspace', source_path: 'ja/Doc/index.md', lang: 'ja', visibility: 'unlisted' as const };
    const game = { gameKey: 'jump', title: 'Jump!', oneLiner: '', coverUrl: null, authorName: '', authorHandle: null, plays: 2, url: 'https://games.example/g/jump' };
    await renderSite({ db: fakeDb([en, guide, ja, hidden]), out, config: local, platformGamesByLocale: { en: [game], ja: [game] } });
    const read = (path: string) => readFile(join(out, path), 'utf8');
    const landing = await read('docs/index.html');
    expect(landing).toContain('<h1 class="wiki-doc-title">Welcome</h1>');
    expect(landing).toContain('class="fs-subcard" href="/docs/guide-en.html"');
    expect(landing).toContain('type="text/markdown" href="/docs/index.md"');
    const listing = await read('ja/docs/index.html');
    expect(listing).not.toContain('Unlisted workspace');
    expect(listing).toContain('type="text/markdown" href="/ja/docs/index.md"');
    expect(await read('ja/docs/index.md')).toContain('https://wiki.example/ja/docs/guide-ja.html');
    const japanese = await read('ja/docs/guide-ja.html');
    expect(japanese).toContain('rel="canonical" href="https://wiki.example/ja/docs/guide-ja.html"');
    expect(japanese).toContain('hreflang="en" href="https://wiki.example/docs/guide-en.html"');
    for (const page of [listing, japanese, landing]) {
      const rail = page.split('<aside class="wiki-right"')[1]!.split('</aside>')[0]!;
      expect(rail).toContain('Jump!');
      expect(rail).toContain('https://games.example/g/jump');
    }
    expect(await read('ja/docs/guide-ja.md')).toContain('https://wiki.example/ja/docs/guide-ja.html');
    const blogSitemap = await read('sitemap.xml');
    expect(blogSitemap).toContain('<loc>https://blog.lumio.games/</loc>');
    expect(blogSitemap).toContain('<loc>https://blog.lumio.games/ja/</loc>');
    expect(blogSitemap).not.toContain('https://wiki.example/');
    const wikiSitemap = await read('wiki-sitemap.xml');
    expect(wikiSitemap).toContain('<loc>https://wiki.example/docs/index.html</loc>');
    expect(wikiSitemap).toContain('<loc>https://wiki.example/docs/guide-en.html</loc>');
    expect(wikiSitemap).toContain('<loc>https://wiki.example/ja/docs/index.html</loc>');
    expect(wikiSitemap).toContain('<loc>https://wiki.example/ja/docs/guide-ja.html</loc>');
    expect(wikiSitemap).not.toContain('https://blog.lumio.games/');
    const blogRobots = await read('robots.txt');
    expect(blogRobots).toContain('Sitemap: https://blog.lumio.games/sitemap.xml');
    expect(blogRobots).not.toContain('https://wiki.example/');
    const wikiRobots = await read('wiki-robots.txt');
    expect(wikiRobots).toContain('Sitemap: https://wiki.example/sitemap.xml');
    expect(wikiRobots).toContain('# llms.txt: https://wiki.example/llms.txt');
    expect(wikiRobots).toContain('# llms.txt: https://wiki.example/ja/llms.txt');
    expect(wikiRobots).not.toContain('https://blog.lumio.games/');
    expect(await read('ja/index.html')).toContain('rel="canonical" href="https://blog.lumio.games/ja/"');
  });

  it('splits Doc/ notes into /docs/ while keeping /, /articles/, /columns/, /folders/, /feed.xml blog-only', async () => {
    const out = await mkdtemp(join(tmpdir(), 'opennote-docs-out-'));
    const vault = await mkdtemp(join(tmpdir(), 'opennote-docs-vault-'));
    await mkdir(join(vault, 'Doc', 'LumioGames'), { recursive: true });
    await mkdir(join(vault, 'GameDev'), { recursive: true });
    await mkdir(join(out, 'posts'), { recursive: true });
    await mkdir(join(out, 'docs'), { recursive: true });
    await mkdir(join(out, 'folders'), { recursive: true });

    // 模拟阶段一遗留在 posts/、folders/ 和 docs/ 的旧产物,确认重渲染会自动清理
    await writeFile(join(out, 'posts', 'lumio-quickstart.html'), 'stage1 html');
    await writeFile(join(out, 'posts', 'lumio-quickstart.md'), 'stage1 md');
    await writeFile(join(out, 'folders', 'Doc.html'), 'stage1 folder');
    await writeFile(join(out, 'docs', 'stale-doc.html'), 'stale doc html');
    await writeFile(join(out, 'docs', 'stale-doc.md'), 'stale doc md');

    await writeFile(
      join(vault, 'Doc', 'LumioGames', '01-quickstart.md'),
      '---\ntitle: 快速开始\nslug: lumio-quickstart\ndoc_group: 入门指南\ndoc_order: 1\n---\n\n## 第一步\n\n初始化模板。\n',
      'utf-8',
    );
    await writeFile(
      join(vault, 'Doc', 'LumioGames', '05-faq.md'),
      '---\ntitle: Lumio Games FAQ\nslug: lumio-faq\ndoc_group: 常见问题\ndoc_order: 5\ndoc_status: verified\ndoc_parent: lumio-quickstart\n---\n\n### 1. 免费吗？\n\n免费。\n',
      'utf-8',
    );
    await writeFile(
      join(vault, 'GameDev', 'devlog.md'),
      '---\ntitle: 渲染优化日志\n---\n\n## 背景\n\n博客正文。\n',
      'utf-8',
    );

    const dualDomainConfig: SiteConfig = {
      ...config,
      site: { ...config.site, url: 'https://blog.lumiogames.cn' },
      seo: {
        hreflang: {
          'zh-CN': 'https://blog.lumiogames.cn',
          zh: 'https://blog.lumio.games',
          'x-default': 'https://blog.lumio.games',
        },
      },
      paths: { ...config.paths, vault },
    };

    const quickstartDoc = note({
      slug: 'lumio-quickstart',
      title: '快速开始',
      summary: '快速上手指南。',
      source_path: 'Doc/LumioGames/01-quickstart.md',
      body_html:
        '<h2 id="step1">第一步</h2><p>详见 <a href="05-faq.md">常见问题</a>。</p><div class="fs-subpages-slot" data-wiki-subpages="1"></div>',
      body_text: '初始化模板。',
      rss_includable: 1, // 即使未设 false,也不得进入博客 RSS feed.xml
      updated_at: '2026-12-04T00:00:00.000Z',
    });
    const faqDoc = note({
      slug: 'lumio-faq',
      title: 'Lumio Games FAQ',
      summary: '官方常见问题。',
      source_path: 'Doc/LumioGames/05-faq.md',
      body_html:
        '<h3 id="q1">1. 免费吗？<a class="heading-anchor" href="#q1">#</a></h3><p>免费。</p>',
      body_text: '免费。',
      rss_includable: 0,
      updated_at: '2026-12-04T01:00:00.000Z',
    });
    const privateDoc = note({
      slug: 'internal-draft',
      title: '内部草稿',
      source_path: 'Doc/LumioGames/99-draft.md',
      visibility: 'private',
    });
    const blogPost = note({
      slug: 'render-devlog',
      title: '渲染优化日志',
      summary: '博客文章摘要。',
      source_path: 'GameDev/devlog.md',
      body_html: '<h2 id="bg">背景</h2><p><a href="../Doc/LumioGames/05-faq.md">博客正文。</a></p>',
      body_text: '博客正文。',
      updated_at: '2026-12-03T00:00:00.000Z',
    });

    await renderSite({
      db: fakeDb(
        [faqDoc, quickstartDoc, privateDoc, blogPost],
        [
          { slug: 'lumio-quickstart', tag: '开发者文档' },
          { slug: 'lumio-faq', tag: '开发者文档' },
          { slug: 'render-devlog', tag: '渲染' },
        ],
      ),
      out,
      config: dualDomainConfig,
    });

    // 1. 博客入口仅包含博客文章,不混入 Doc/
    const home = await readFile(join(out, 'index.html'), 'utf-8');
    expect(home).toContain('渲染优化日志');
    expect(home).not.toContain('快速开始');
    expect(home).not.toContain('Lumio Games FAQ');
    // seo-regression-check.mjs 首页约束: h1=1, canonical=origin/, hreflang=3
    expect((home.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    expect(home).toContain('<link rel="canonical" href="https://blog.lumiogames.cn/">');
    expect((home.match(/hreflang="/g) ?? []).length).toBe(3);

    const articles = await readFile(join(out, 'articles', 'index.html'), 'utf-8');
    expect(articles).toContain('渲染优化日志');
    expect(articles).not.toContain('快速开始');

    const columns = await readFile(join(out, 'columns', 'index.html'), 'utf-8');
    expect(columns).toContain('GameDev');
    expect(columns).not.toContain('>Doc<');

    const feed = await readFile(join(out, 'feed.xml'), 'utf-8');
    expect(feed).toContain('渲染优化日志');
    expect(feed).not.toContain('lumio-quickstart');
    expect(feed).not.toContain('lumio-faq');

    const foldersIndex = await readFile(join(out, 'folders', 'index.html'), 'utf-8');
    expect(foldersIndex).toContain('GameDev');
    expect(foldersIndex).not.toContain('href="/folders/Doc.html"');
    expect(await exists(join(out, 'folders', 'Doc.html'))).toBe(false);

    // 2. 清理旧产物 + 写出独立 /docs/ 产物
    expect(await exists(join(out, 'posts', 'lumio-quickstart.html'))).toBe(false);
    expect(await exists(join(out, 'posts', 'lumio-quickstart.md'))).toBe(false);
    expect(await exists(join(out, 'docs', 'stale-doc.html'))).toBe(false);
    expect(await exists(join(out, 'docs', 'stale-doc.md'))).toBe(false);
    expect(await exists(join(out, 'docs', 'internal-draft.html'))).toBe(false);
    expect(await exists(join(out, 'posts', 'render-devlog.html'))).toBe(true);
    expect(await exists(join(out, 'posts', 'render-devlog.md'))).toBe(true);

    const docsIndex = await readFile(join(out, 'docs', 'index.html'), 'utf-8');
    expect(docsIndex).toContain('快速开始');
    expect(docsIndex).toContain('Lumio Games FAQ');
    expect(docsIndex).not.toContain('渲染优化日志');
    expect(docsIndex.indexOf('快速开始')).toBeLessThan(docsIndex.indexOf('Lumio Games FAQ'));

    const quickstartHtml = await readFile(join(out, 'docs', 'lumio-quickstart.html'), 'utf-8');
    expect(quickstartHtml).toContain('"@type":"TechArticle"');
    expect(quickstartHtml).toMatch(/href="\/docs\/lumio-faq.html" class="fs-cite"[^>]*><svg[^>]*>[\s\S]*?<\/svg>常见问题<\/a>/);
    expect(quickstartHtml).toContain('href="/docs/lumio-quickstart.md"');
    expect(quickstartHtml).toContain('class="fs-subpages"><a class="fs-subcard" href="/docs/lumio-faq.html"');
    expect(quickstartHtml).toContain('class="bridge-card" href="/posts/render-devlog.html"');

    const faqHtml = await readFile(join(out, 'docs', 'lumio-faq.html'), 'utf-8');
    expect(faqHtml).toContain('"@type":"TechArticle"');
    expect(faqHtml).toContain('"@type":"FAQPage"');
    expect(faqHtml).toContain('1. 免费吗？');
    expect(faqHtml).toContain('🟢 已实测');
    const post = await readFile(join(out, 'posts', 'render-devlog.html'), 'utf8');
    expect(post).toContain('class="bridge-card" href="/docs/lumio-faq.html"');
    expect(post).toContain('data-preview-title="Lumio Games FAQ"');

    const quickstartMd = await readFile(join(out, 'docs', 'lumio-quickstart.md'), 'utf-8');
    expect(quickstartMd).toContain('- 来源: https://blog.lumiogames.cn/docs/lumio-quickstart.html');
    expect(quickstartMd).toContain('初始化模板。');

    // 3. 标签页直接链接到 /docs/<slug>.html
    const docTagHtml = await readFile(join(out, 'tags', '开发者文档.html'), 'utf-8');
    expect(docTagHtml).toContain('href="/docs/lumio-quickstart.html"');
    expect(docTagHtml).not.toContain('href="/posts/lumio-quickstart.html"');

    // 4. sitemap.xml / llms.txt / llms-full.txt
    const sitemap = await readFile(join(out, 'sitemap.xml'), 'utf-8');
    expect(sitemap).toContain('<loc>https://blog.lumiogames.cn/docs/index.html</loc>');
    expect(sitemap).toContain('<loc>https://blog.lumiogames.cn/docs/lumio-quickstart.html</loc>');
    expect(sitemap).toContain('<loc>https://blog.lumiogames.cn/docs/lumio-faq.html</loc>');
    expect(sitemap).toContain('<loc>https://blog.lumiogames.cn/posts/render-devlog.html</loc>');
    expect(sitemap).not.toContain('/posts/lumio-quickstart.html');
    expect(sitemap).not.toContain('/posts/lumio-faq.html');

    const llms = await readFile(join(out, 'llms.txt'), 'utf-8');
    expect(llms).toContain('[开发者文档](https://blog.lumiogames.cn/docs/index.html)');
    expect(llms).toContain('## 开发者文档');
    expect(llms.indexOf('## 开发者文档')).toBeLessThan(llms.indexOf('## GameDev'));
    expect(llms.indexOf('lumio-quickstart.html')).toBeLessThan(llms.indexOf('lumio-faq.html'));
    expect(llms).toContain('海外镜像域 https://blog.lumio.games/');
    expect(llms).not.toContain('## Doc\n');

    const llmsFull = await readFile(join(out, 'llms-full.txt'), 'utf-8');
    expect(llmsFull).toContain('共 3 篇');
    expect(llmsFull).toContain('- 来源: https://blog.lumiogames.cn/docs/lumio-quickstart.html');
    expect(llmsFull).toContain('- 来源: https://blog.lumiogames.cn/posts/render-devlog.html');
  });
});

describe('static assets', () => {
  it('includes a root favicon so browsers do not hit a 404', () => {
    expect(STATIC_ASSETS).toContain('favicon.ico');
  });

  it('publishes extensionless-friendly aliases for about and RSS URLs', () => {
    expect(HTML_ALIAS_FILES).toContainEqual({ source: 'about.html', alias: 'about/index.html' });
    expect(HTML_ALIAS_FILES).toContainEqual({ source: 'feed.xml', alias: 'rss.xml' });
  });
});

describe('composeStyles', () => {
  it('shares a full-width sticky header and keeps the Wiki outline, drawer, and sticky table cells usable', () => {
    const css = composeStyles('');
    const rules = (selector: string) => css.slice(css.indexOf(selector + ' {')).split('}')[0];
    expect(rules('.shell')).toContain('max-width: 100%');
    expect(rules('.shell')).toContain('border-radius: 0');
    expect(rules('.ui-public__nav.nav')).toContain('position: sticky');
    expect(rules('.body, .post-page')).toContain('max-width: 1520px');
    expect(rules('.language-menu summary')).toMatch(/width: 36px;\s+height: 36px/);
    expect(rules('.wiki-right .toc__list')).toContain('max-height: clamp(190px, 31vh, 290px)');
    expect(rules('.wiki-edge-toggle')).toContain('right: -13px');
    expect(css).toMatch(/@media \(max-width: 900px\)\s*\{\s*\.wiki-grid, html\.tree-collapsed \.wiki-grid \{ display: block/);
    expect(css).toContain('html[data-theme="dark"] .search.search-trigger { background: rgba(255,255,255,.05)');
    expect(rules('body.ui-public.lumio-public .post-prose .fs-table-wrap :is(td,th):first-child')).toContain('background: var(--wiki-panel)');
    expect(rules('.grid,\n.grid-4')).toContain('repeat(auto-fill, minmax(228px, 1fr))');
    expect(rules('.card .thumb')).toContain('aspect-ratio: 16 / 9');
    expect(css).toContain('.body:has(.home-hub) { grid-template-columns: var(--blog-left-w, 248px) minmax(0, 1fr); }');
    expect(css).toContain('.code-copy {');
    expect(css).toContain('padding-right: 78px');
    expect(css).toContain('max-width: clamp(920px, 62vw, 1360px)');
    expect(css).toContain('@media (min-width: 2400px)');
    expect(css).toContain('height: 68px;');
    expect(css).toContain('grid-template-columns: minmax(max-content, 1fr) minmax(200px, 380px) minmax(max-content, 1fr);');
    expect(css).toContain('.nav__tab.is-active::after {');
    expect(css).toContain('height: 3px;');
    expect(css).toContain('.nav__official-panel {');
    expect(css).toContain('.blog-subnav {');
    expect(css).toContain('.wiki-studio-bar {');
    expect(css).toContain('.drawer-module-switch {');
  });

  it('keeps Lumio text tokens scoped after global dark-mode fallback', () => {
    const styles = composeStyles('');
    const darkFallbackIndex = styles.indexOf('@media (prefers-color-scheme: dark)');
    const lumioBodyIndex = styles.indexOf('body.ui-public.lumio-public {\n  --primary: #7C8CFF;');

    expect(darkFallbackIndex).toBeGreaterThan(-1);
    expect(lumioBodyIndex).toBeGreaterThan(darkFallbackIndex);
    expect(styles.slice(lumioBodyIndex)).toContain('--ink: #1E2A3A;');
    expect(styles.slice(lumioBodyIndex)).toContain('color-scheme: light;');
  });

  it('appends Lumio article contrast overrides after Obsidian prose defaults', () => {
    const obsidianCss = '.hf-prose { color: var(--ob-text-normal); }';
    const styles = composeStyles(obsidianCss);
    const obsidianIndex = styles.indexOf(obsidianCss);
    const lumioIndex = styles.indexOf('body.ui-public.lumio-public .post-prose {');

    expect(obsidianIndex).toBeGreaterThan(-1);
    expect(lumioIndex).toBeGreaterThan(obsidianIndex);
    expect(styles).toContain('--ob-text-normal: #1E2A3A');
    expect(styles).toContain('body.ui-public.lumio-public .post-prose.hf-prose p');
    expect(styles).toContain('color: #1E2A3A');
  });

  it('constrains body markdown images without touching the cover hero', () => {
    const styles = composeStyles('');

    // 正文 markdown 图片被约束
    const imgRule = styles.indexOf('.post-prose.hf-prose img {');
    expect(imgRule).toBeGreaterThan(-1);
    const imgBlock = styles.slice(imgRule, imgRule + 280);
    expect(imgBlock).toContain('max-width: min(100%, 860px)');
    expect(imgBlock).toContain('height: auto');
    expect(imgBlock).toContain('display: block');
    expect(imgBlock).toContain('cursor: zoom-in');

    expect(styles).toContain('.img-lightbox {');
    expect(styles).toContain('cursor: zoom-out');
    expect(styles).toContain('.img-lightbox.is-open');

    // 顶部 cover hero 仍然使用 object-fit: cover,未被正文图片样式影响
    expect(styles).toContain('.post-hero__img { width: 100%; height: 100%; object-fit: cover; display: block; }');
    expect(styles).not.toContain('.post-hero__img { display: block; max-width');
  });

  it('prevents nested sticky TOC from colliding with or bleeding behind related article thumbnails', () => {
    const styles = composeStyles('');

    expect(styles).toContain('.toc { position: sticky; top: 22px; z-index: 2; }');
    expect(styles).toContain('.post-rail {\n  position: sticky;\n  top: 22px;');
    expect(styles).toContain('.post-rail > .side-card { margin-bottom: 0; }');
    expect(styles).toContain('.post-rail .toc { position: static; }');
  });

  it('adds soft underline and hover highlight to prose links and citations in light and dark mode without touching buttons or image links', () => {
    const styles = composeStyles('');

    expect(styles).toContain('body.ui-public.lumio-public .post-prose.hf-prose a:not(.fs-btn):not(:has(img))');
    expect(styles).toContain('body.ui-public.lumio-public .post-prose.hf-prose .fs-cite:not(.fs-btn)');
    expect(styles).toContain('text-decoration: underline;');
    expect(styles).toContain('text-decoration-thickness: 1.5px;');
    expect(styles).toContain('text-decoration-color: rgba(36, 91, 202, 0.36);');
    expect(styles).toContain('text-underline-offset: 4px;');
    expect(styles).toContain('background: rgba(36, 91, 202, 0.09);');
    expect(styles).toContain('html[data-theme="dark"] body.ui-public.lumio-public .post-prose.hf-prose a:not(.fs-btn):not(:has(img))');
    expect(styles).toContain('color: #8AB4FF;');
    expect(styles).toContain('text-decoration-color: rgba(138, 180, 255, 0.42);');
    expect(styles).toContain('background: rgba(138, 180, 255, 0.14);');
    expect(styles).not.toMatch(/\.fs-cite:not\(\.fs-btn\)\s*\{[^}]*text-decoration:\s*none/);
  });

  it('includes Plan-B responsive gamecards CSS with dark theme, QR hover zoom, and mobile CTA-gated QR hiding', () => {
    const styles = composeStyles('');

    expect(styles).toContain('.fs-gamecards {');
    expect(styles).toContain('.fs-gamecard {');
    expect(styles).toContain('.fs-gamecard__icon {');
    expect(styles).toContain('.fs-gamecard__title {');
    expect(styles).toContain('.fs-gamecard__cta {');
    expect(styles).toContain('background: #16794B;');
    expect(styles).toContain('.fs-gamecard__qr-side {');
    expect(styles).toContain('border-left: 1px dashed var(--border, #e2e8f0);');
    expect(styles).toContain('.fs-gamecard__qr-side:hover .fs-gamecard__qr-box {\n  transform: scale(1.12);');
    expect(styles).toContain('html[data-theme="dark"] .fs-gamecard {\n  background: #141b2a;\n  border-color: #263147;');
    expect(styles).toContain('@media (max-width: 640px)');
    expect(styles).toContain('.fs-gamecard:has(.fs-gamecard__cta) .fs-gamecard__qr-side { display: none; }');
    // Extended status capsule palettes (light + dark)
    expect(styles).toContain('--rejected-bg: #FEF2F2; --rejected-ink: #B91C1C;');
    expect(styles).toContain('--paused-bg: #F1F5F9; --paused-ink: #475569;');
    expect(styles).toContain('--rejected-bg: rgba(239,68,68,.16); --rejected-ink: #FCA5A5;');
    expect(styles).toContain('--paused-bg: rgba(148,163,184,.16); --paused-ink: #CBD5E1;');
    expect(styles).toContain('.fs-gamecard[data-status="prereg"] .fs-gamecard__status,\n.fs-gamecard[data-status="reviewing"] .fs-gamecard__status,\n.fs-gamecard[data-status="suspended"] .fs-gamecard__status {');
    expect(styles).toContain('.fs-gamecard[data-status="rejected"] .fs-gamecard__status {\n  background: var(--rejected-bg, #FEF2F2);\n  color: var(--rejected-ink, #B91C1C);');
    expect(styles).toContain('.fs-gamecard[data-status="paused"] .fs-gamecard__status {\n  background: var(--paused-bg, #F1F5F9);\n  color: var(--paused-ink, #475569);');
  });
});

const config: SiteConfig = {
  site: {
    title: 'Lumio Blog',
    url: 'https://blog.lumio.games',
    description: 'Lumio notes',
    language: 'zh-CN',
  },
  author: { name: 'Lumio' },
  paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
};

function note(overrides: Partial<NoteRow> = {}): NoteRow {
  const now = '2026-06-01T00:00:00.000Z';
  return {
    slug: overrides.slug ?? 'slug',
    title: overrides.title ?? 'Title',
    summary: overrides.summary ?? '',
    body_html: overrides.body_html ?? '<p>Body</p>',
    body_text: overrides.body_text ?? 'Body',
    visibility: overrides.visibility ?? 'public',
    searchable: overrides.searchable ?? 1,
    seo_indexable: overrides.seo_indexable ?? 1,
    rss_includable: overrides.rss_includable ?? 1,
    featured_on_home: overrides.featured_on_home ?? 0,
    short_id: overrides.short_id ?? null,
    source_path: overrides.source_path ?? `Posts/${overrides.slug ?? 'slug'}.md`,
    created_at: overrides.created_at ?? now,
    updated_at: overrides.updated_at ?? now,
    published_at: overrides.published_at ?? now,
    scheduled_at: overrides.scheduled_at ?? null,
    word_count: overrides.word_count ?? 100,
    reading_minutes: overrides.reading_minutes ?? 1,
    cover: overrides.cover ?? null,
    hash: overrides.hash ?? 'hash',
    ...(overrides.kind ? { kind: overrides.kind } : {}),
  };
}

function fakeDb(
  notes: NoteRow[],
  tags: Array<{ slug: string; tag: string }> = [],
): Database {
  return {
    prepare(sql: string) {
      return {
        all() {
          if (sql.includes('FROM notes') && sql.includes('ORDER BY updated_at')) return notes;
          if (sql.includes('FROM tags')) return tags;
          return [];
        },
      };
    },
  } as unknown as Database;
}
