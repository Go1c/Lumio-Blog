import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { NoteRow, SiteConfig } from '@opennote/core';
import { describe, expect, it } from 'vitest';
import {
  hasSeparateWikiOrigin,
  isMarkdownNote,
  MIN_INDEXABLE_TAG_POSTS,
  readNoteMarkdown,
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderPostMarkdown,
  renderRobotsTxt,
  renderSitemap,
  renderWikiLlmsFullTxt,
  renderWikiLlmsTxt,
  sitemapDocument,
  sitemapItems,
  stripFrontmatter,
} from './geo-outputs.js';

const config: SiteConfig = {
  site: {
    title: 'Lumio Blog',
    url: 'https://blog.lumio.games',
    description: 'Game systems and engineering notes.',
    language: 'zh-CN',
  },
  author: { name: 'Lumio' },
  paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
};

function note(overrides: Partial<NoteRow> = {}): NoteRow {
  const now = '2026-06-01T00:00:00.000Z';
  return {
    slug: 'slug',
    title: 'Title',
    summary: '',
    body_html: '<p>Body</p>',
    body_text: 'Body',
    visibility: 'public',
    searchable: 1,
    seo_indexable: 1,
    rss_includable: 1,
    featured_on_home: 0,
    short_id: null,
    source_path: 'blog/slug.md',
    created_at: now,
    updated_at: now,
    published_at: now,
    scheduled_at: null,
    word_count: 100,
    reading_minutes: 1,
    cover: null,
    hash: 'hash',
    ...overrides,
  } as NoteRow;
}

describe('renderLlmsTxt', () => {
  const notes = [
    note({ slug: 'a', title: '第一篇', summary: '关于渲染管线的笔记。', source_path: 'blog/a.md' }),
    note({ slug: 'b', title: '第二篇', summary: '', source_path: 'blog/b.md' }),
    note({ slug: 'c', title: '第三篇', summary: '工具链', source_path: 'notes/c.md' }),
  ];

  it('follows the llmstxt.org shape: H1 site name, blockquote summary, link sections', () => {
    const txt = renderLlmsTxt(notes, config);
    const lines = txt.split('\n');

    expect(lines[0]).toBe('# Lumio Blog');
    expect(txt).toContain('> Game systems and engineering notes.');
    expect(txt).toContain('## blog');
    expect(txt).toContain('## notes');
    expect(txt).toContain('## 可选');
  });

  it('emits absolute URLs with the summary as the link description', () => {
    const txt = renderLlmsTxt(notes, config);

    expect(txt).toContain('- [第一篇](https://blog.lumio.games/posts/a.html): 关于渲染管线的笔记。');
    // 没有 summary 时不留下悬空的冒号
    expect(txt).toContain('- [第二篇](https://blog.lumio.games/posts/b.html)\n');
    expect(txt).toContain('- [第三篇](https://blog.lumio.games/posts/c.html): 工具链');
    expect(txt).not.toContain('](/posts/');
  });

  it('points agents at the raw markdown endpoint and the optional resources', () => {
    const txt = renderLlmsTxt(notes, config);

    expect(txt).toContain('/posts/<slug>.md');
    expect(txt).toContain('https://blog.lumio.games/llms-full.txt');
    expect(txt).toContain('https://blog.lumio.games/sitemap.xml');
    expect(txt).toContain('https://blog.lumio.games/feed.xml');
  });

  it('includes Lumio Games positioning, domain split, core links, and FAQ in the header', () => {
    const txt = renderLlmsTxt(notes, config);

    expect(txt).toContain('## 关于 Lumio Games');
    expect(txt).toContain('AI Native 游戏平台与工具生态');
    expect(txt).toContain('## 域名分工');
    expect(txt).toContain('https://lumiogames.cn/');
    expect(txt).toContain('https://lumio.games/');
    expect(txt).toContain('## 核心入口');
    expect(txt).toContain('https://lumiogames.cn/studio/');
    expect(txt).toContain('https://github.com/LumioGames');
    expect(txt).toContain('## 常见问答（FAQ）');
    expect(txt).toContain('Lumio Games 是什么？');
  });

  it('adds developer docs under core links, emits a top 开发者文档 section, and renders dynamic mirror wording for .games and .cn', () => {
    const docs = [
      note({
        slug: 'lumio-quickstart',
        title: '快速开始',
        summary: '从建项到上线。',
        source_path: 'Doc/LumioGames/01-quickstart.md',
      }),
      note({
        slug: 'lumio-faq',
        title: '常见问题',
        summary: '平台与工具链 FAQ。',
        source_path: 'Doc/LumioGames/05-faq.md',
      }),
    ];

    const gamesTxt = renderLlmsTxt(notes, config, docs);
    expect(gamesTxt).toContain('- [开发者文档](https://blog.lumio.games/docs/index.html):');
    expect(gamesTxt).toContain('## 开发者文档');
    expect(gamesTxt.indexOf('## 开发者文档')).toBeLessThan(gamesTxt.indexOf('## blog'));
    expect(gamesTxt).toContain('- [快速开始](https://blog.lumio.games/docs/lumio-quickstart.html): 从建项到上线。');
    expect(gamesTxt).toContain('- [常见问题](https://blog.lumio.games/docs/lumio-faq.html): 平台与工具链 FAQ。');
    expect(gamesTxt).toContain('/docs/<slug>.md');
    expect(gamesTxt).toContain('当前站点：https://blog.lumio.games/（海外镜像域；中国大陆镜像域 https://blog.lumiogames.cn/');
    expect(gamesTxt).not.toContain('后续将上线国内镜像域');

    const cnConfig: SiteConfig = {
      ...config,
      site: { ...config.site, url: 'https://blog.lumiogames.cn' },
    };
    const cnTxt = renderLlmsTxt(notes, cnConfig, docs);
    expect(cnTxt).toContain('- [开发者文档](https://blog.lumiogames.cn/docs/index.html):');
    expect(cnTxt).toContain('- [快速开始](https://blog.lumiogames.cn/docs/lumio-quickstart.html): 从建项到上线。');
    expect(cnTxt).toContain('当前站点：https://blog.lumiogames.cn/（中国大陆镜像域，已 ICP 备案；海外镜像域 https://blog.lumio.games/');
    expect(cnTxt).not.toContain('后续将上线国内镜像域');
  });

  it('renders dedicated wiki llms.txt and llms-full.txt with wiki-specific title, intro, and docs links', () => {
    const docs = [
      note({
        slug: 'lumio-quickstart',
        title: '快速开始',
        summary: '从建项到上线。',
        source_path: 'Doc/LumioGames/01-quickstart.md',
      }),
    ];
    const wikiCnConfig: SiteConfig = {
      ...config,
      site: { ...config.site, title: 'Lumio 技术博客', url: 'https://blog.lumiogames.cn', language: 'zh-CN' },
      docs: {
        title: 'Vibe Games: All You Need',
        site_title: 'Lumio Games 文档',
        description: 'Lumio Games 开发者知识库。',
        url: 'https://wiki.lumiogames.cn',
      },
    };
    const wikiTxt = renderWikiLlmsTxt(docs, wikiCnConfig);
    expect(wikiTxt.split('\n')[0]).toBe('# Lumio Games 文档 · Vibe Games: All You Need');
    expect(wikiTxt).not.toContain('Lumio 技术博客');
    expect(wikiTxt).not.toContain('blog.lumiogames.cn');
    expect(wikiTxt).not.toContain('blog.lumio.games');
    expect(wikiTxt).toContain('> Lumio Games 开发者知识库。');
    expect(wikiTxt).toContain('- [快速开始](https://wiki.lumiogames.cn/docs/lumio-quickstart.html): 从建项到上线。');
    expect(wikiTxt).toContain('https://wiki.lumiogames.cn/llms-full.txt');
    expect(wikiTxt).toContain('https://wiki.lumiogames.cn/sitemap.xml');

    const wikiFull = renderWikiLlmsFullTxt(wikiCnConfig, ['# 快速开始\n\n正文\n']);
    expect(wikiFull.split('\n')[0]).toBe('# Lumio Games 文档 — 全文合集');
    expect(wikiFull).not.toContain('Lumio 技术博客');
    expect(wikiFull).not.toContain('blog.lumiogames.cn');
    expect(wikiFull).not.toContain('blog.lumio.games');
    expect(wikiFull).toContain('共 1 篇 Lumio Games 知识库公开文档');
    expect(wikiFull).toContain('https://wiki.lumiogames.cn/docs/<slug>.md');
  });
});

describe('stripFrontmatter', () => {
  it('drops a leading YAML block and keeps the body', () => {
    const raw = '---\ntitle: Hi\ntags: [a]\n---\n\n# Heading\n\nBody text.\n';
    expect(stripFrontmatter(raw)).toBe('# Heading\n\nBody text.\n');
  });

  it('leaves content without frontmatter untouched', () => {
    expect(stripFrontmatter('# Heading\n\nBody.')).toBe('# Heading\n\nBody.');
  });

  it('does not eat a horizontal rule that is not frontmatter', () => {
    const raw = '# Heading\n\n---\n\nBody.';
    expect(stripFrontmatter(raw)).toBe(raw);
  });
});

describe('readNoteMarkdown', () => {
  it('reads the vault source file and strips its frontmatter', async () => {
    const vault = await mkdtemp(join(tmpdir(), 'opennote-vault-'));
    await mkdir(join(vault, 'blog'), { recursive: true });
    await writeFile(
      join(vault, 'blog', 'a.md'),
      '---\ntitle: 第一篇\n---\n\n## 背景\n\n正文段落。\n',
      'utf-8',
    );

    const body = await readNoteMarkdown(note({ slug: 'a', source_path: 'blog/a.md' }), vault);

    expect(body).toBe('## 背景\n\n正文段落。');
  });

  it('falls back to body_text when the vault file is missing', async () => {
    const body = await readNoteMarkdown(
      note({ slug: 'gone', source_path: 'blog/gone.md', body_text: 'plain text body' }),
      '/definitely/not/a/vault',
    );

    expect(body).toBe('plain text body');
  });
});

describe('renderPostMarkdown', () => {
  it('prepends a human-readable header block above the markdown body', () => {
    const doc = renderPostMarkdown(
      note({
        slug: 'a',
        title: '第一篇',
        summary: '一句话摘要。',
        published_at: '2026-05-01T00:00:00.000Z',
        updated_at: '2026-06-02T00:00:00.000Z',
      }),
      config,
      '## 背景\n\n正文。',
      ['Unity', '渲染'],
    );

    expect(doc).toContain('# 第一篇');
    expect(doc).toContain('> 一句话摘要。');
    expect(doc).toContain('- 来源: https://blog.lumio.games/posts/a.html');
    expect(doc).toContain('- 作者: Lumio');
    expect(doc).toContain('- 发布: 2026-05-01');
    expect(doc).toContain('- 更新: 2026-06-02');
    expect(doc).toContain('- 标签: Unity, 渲染');
    expect(doc).toContain('## 背景\n\n正文。');
    expect(doc).not.toContain('---\ntitle:');
  });

  it('supports /docs urlPrefix for developer doc markdown files', () => {
    const doc = renderPostMarkdown(
      note({
        slug: 'lumio-sdk-reference',
        title: '@lumiogames/sdk 开发参考',
        summary: 'SDK 文档。',
        source_path: 'Doc/LumioGames/03-sdk-reference.md',
      }),
      config,
      '## 快速开始',
      ['开发者文档'],
      '/docs',
    );

    expect(doc).toContain('- 来源: https://blog.lumio.games/docs/lumio-sdk-reference.html');
    expect(doc).not.toContain('/posts/lumio-sdk-reference.html');
  });
});

describe('renderLlmsFullTxt', () => {
  it('joins documents with a rule and reports the article count and Lumio context header', () => {
    const full = renderLlmsFullTxt(config, ['# A\n\nbody a\n', '# B\n\nbody b\n']);

    expect(full).toContain('# Lumio Blog — 全文合集');
    expect(full).toContain('共 2 篇');
    expect(full).toContain('## 关于 Lumio Games');
    expect(full).toContain('## 域名分工');
    expect(full).toContain('## 核心入口');
    expect(full).toContain('## 常见问答（FAQ）');
    expect(full).toContain('body a');
    expect(full).toContain('body b');
    expect(full.split('\n---\n').length).toBe(3);
  });
});

describe('renderRobotsTxt', () => {
  it('uses a single User-agent: * group and advertises llms files and sitemap', () => {
    const txt = renderRobotsTxt(config, { sitemap: true });

    expect(txt.match(/^User-agent:/gm)).toEqual(['User-agent:']);
    expect(txt).toContain('User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nDisallow: /n/');
    expect(txt).toContain('Sitemap: https://blog.lumio.games/sitemap.xml');
    expect(txt).toContain('# llms.txt: https://blog.lumio.games/llms.txt');
    expect(txt).toContain('# llms-full.txt: https://blog.lumio.games/llms-full.txt');
    expect(txt.endsWith('\n')).toBe(true);
  });

  it('drops the Sitemap line when sitemap generation is off', () => {
    const txt = renderRobotsTxt(config, { sitemap: false });

    expect(txt).not.toContain('Sitemap:');
    expect(txt).toContain('User-agent: *');
  });

  it('lets config.seo.robots replace the whole file', () => {
    const txt = renderRobotsTxt(
      { ...config, seo: { robots: 'User-agent: *\nDisallow: /' } },
      { sitemap: true },
    );

    expect(txt).toBe('User-agent: *\nDisallow: /\n');
  });

  it('renders wiki-targeted robots.txt using docs.url and localized llms.txt entries', () => {
    const wikiConfig: SiteConfig = {
      ...config,
      docs: { title: 'Vibe Games: All You Need', url: 'https://wiki.lumio.games' } as NonNullable<SiteConfig['docs']>,
      i18n: {
        default_locale: 'en',
        locales: {
          en: { label: 'English', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en' },
          ja: { label: '日本語', html_lang: 'ja', og_locale: 'ja_JP', path_prefix: '/ja', content_lang: 'ja' },
          'zh-CN': {
            label: '简体中文',
            html_lang: 'zh-CN',
            og_locale: 'zh_CN',
            path_prefix: '',
            content_lang: 'zh-CN',
            external_origin: 'https://blog.lumiogames.cn',
          },
        },
      },
    };
    const txt = renderRobotsTxt(wikiConfig, { sitemap: true, target: 'wiki' });

    expect(txt).toContain('# Vibe Games: All You Need');
    expect(txt).toContain('# llms.txt: https://wiki.lumio.games/llms.txt');
    expect(txt).toContain('# llms-full.txt: https://wiki.lumio.games/llms-full.txt');
    expect(txt).toContain('# llms.txt: https://wiki.lumio.games/ja/llms.txt');
    expect(txt).toContain('Sitemap: https://wiki.lumio.games/sitemap.xml');
    expect(txt).not.toContain('blog.lumio.games');
  });
});

describe('renderSitemap', () => {
  const posts = [
    note({ slug: 'a', updated_at: '2026-06-02T10:00:00.000Z', published_at: '2026-05-01T00:00:00.000Z' }),
    note({ slug: 'b', updated_at: '2026-04-02T10:00:00.000Z' }),
  ];
  const byTag = new Map<string, NoteRow[]>([
    ['Unity', [posts[0]!, posts[1]!]],
    ['SinglePostTag', [posts[0]!]],
  ]);

  it('carries lastmod on every post entry and on /about.html', () => {
    const xml = renderSitemap(posts, byTag, config);

    expect(xml).toContain(
      '<url><loc>https://blog.lumio.games/about.html</loc><lastmod>2026-06-02T10:00:00.000Z</lastmod></url>',
    );
    expect(xml).toContain(
      '<url><loc>https://blog.lumio.games/posts/a.html</loc><lastmod>2026-06-02T10:00:00.000Z</lastmod></url>',
    );
    expect(xml).toContain('<loc>https://blog.lumio.games/posts/b.html</loc>');
    expect(xml).toContain('<lastmod>2026-04-02T10:00:00.000Z</lastmod>');
  });

  it('includes tags with at least MIN_INDEXABLE_TAG_POSTS posts and excludes single-post tags', () => {
    expect(MIN_INDEXABLE_TAG_POSTS).toBe(2);
    const xml = renderSitemap(posts, byTag, config);

    expect(xml).toContain('<loc>https://blog.lumio.games/folders/index.html</loc>');
    expect(xml).toContain(
      '<url><loc>https://blog.lumio.games/tags/Unity.html</loc><lastmod>2026-06-02T10:00:00.000Z</lastmod></url>',
    );
    expect(xml).not.toContain('SinglePostTag.html');
  });

  it('is well-formed XML with one url element per entry', () => {
    const xml = renderSitemap(posts, byTag, config);
    const urlCount = (xml.match(/<url>/g) ?? []).length;

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(urlCount).toBe((xml.match(/<\/url>/g) ?? []).length);
    // 9 个固定页(含 /docs/index.html 与 /lighting/) + 2 篇文章 + 1 个达标标签（SinglePostTag 已过滤）
    expect(xml).toContain('<loc>https://blog.lumio.games/lighting/</loc>');
    expect(urlCount).toBe(12);
  });

  it('emits /docs/index.html and /docs/<slug>.html and never emits /posts/<doc-slug>.html', () => {
    const doc = note({
      slug: 'lumio-quickstart',
      source_path: 'Doc/LumioGames/01-quickstart.md',
      updated_at: '2026-12-04T00:00:00.000Z',
    });
    // 即使调用方不小心把 doc 混进了 posts,也不会生成 /posts/<doc-slug>.html
    const xml = renderSitemap([...posts, doc], byTag, config, [doc]);

    expect(xml).toContain(
      '<url><loc>https://blog.lumio.games/docs/index.html</loc><lastmod>2026-12-04T00:00:00.000Z</lastmod></url>',
    );
    expect(xml).toContain(
      '<url><loc>https://blog.lumio.games/docs/lumio-quickstart.html</loc><lastmod>2026-12-04T00:00:00.000Z</lastmod></url>',
    );
    expect(xml).not.toContain('/posts/lumio-quickstart.html');
  });

  it('strictly isolates blog and wiki sitemap items by host when docs.url is distinct', () => {
    const splitConfig: SiteConfig = {
      ...config,
      docs: { title: 'Vibe Games: All You Need', url: 'https://wiki.lumio.games' } as NonNullable<SiteConfig['docs']>,
    };
    const doc = note({
      slug: 'lumio-quickstart',
      source_path: 'Doc/LumioGames/01-quickstart.md',
      updated_at: '2026-12-04T00:00:00.000Z',
    });

    expect(hasSeparateWikiOrigin(config)).toBe(false);
    expect(hasSeparateWikiOrigin(splitConfig)).toBe(true);

    const blogXml = sitemapDocument(sitemapItems([...posts, doc], byTag, splitConfig, [doc], [], 'blog'));
    const wikiXml = sitemapDocument(sitemapItems([...posts, doc], byTag, splitConfig, [doc], [], 'wiki'));

    expect(blogXml).toContain('<loc>https://blog.lumio.games/</loc>');
    expect(blogXml).toContain('<loc>https://blog.lumio.games/posts/a.html</loc>');
    expect(blogXml).not.toContain('wiki.lumio.games');
    expect(blogXml).not.toContain('/docs/');

    expect(wikiXml).toContain('<loc>https://wiki.lumio.games/docs/index.html</loc>');
    expect(wikiXml).toContain('<loc>https://wiki.lumio.games/docs/lumio-quickstart.html</loc>');
    expect(wikiXml).not.toContain('blog.lumio.games');
    expect(wikiXml).not.toContain('/posts/');
  });
});

describe('isMarkdownNote', () => {
  it('treats a missing kind as markdown but excludes canvas and html', () => {
    expect(isMarkdownNote({})).toBe(true);
    expect(isMarkdownNote({ kind: 'markdown' })).toBe(true);
    expect(isMarkdownNote({ kind: 'canvas' })).toBe(false);
    expect(isMarkdownNote({ kind: 'html' })).toBe(false);
  });
});
