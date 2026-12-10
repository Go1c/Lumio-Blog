import { describe, expect, it } from 'vitest';
import { truncateDescription } from '../partials/shared.js';
import { renderPost } from './post.js';

const config = {
  site: {
    title: 'Lumio Blog',
    url: 'https://blog.lumio.games',
    description: 'Lumio notes',
    language: 'zh-CN',
  },
  author: { name: 'Lumio' },
  features: { comments: false },
  paths: { vault: '/vault', out: '/out', db: '/db.sqlite' },
} as const;

const note = {
  slug: 'hello',
  title: 'Hello',
  visibility: 'public',
  searchable: 1,
  seo_indexable: 1,
  rss_includable: 1,
  featured_on_home: 0,
  short_id: null,
  summary: 'Summary',
  body_html: '<h2 id="intro">Intro</h2><p>Body</p>',
  body_text: 'Body',
  updated_at: '2026-06-01T00:00:00.000Z',
  created_at: '2026-06-01T00:00:00.000Z',
  published_at: null,
  scheduled_at: null,
  reading_minutes: 1,
  word_count: 100,
  kind: 'markdown',
  source_path: 'Work/hello.md',
  cover: null,
  hash: 'hash',
} as any;

describe('renderPost mobile actions', () => {
  it('does not render non-functional favorite and feedback buttons', () => {
    const html = renderPost({ note, byTag: new Map(), series: [] }, config);

    expect(html).not.toContain('id="wsc-pill-fav"');
    expect(html).not.toContain('id="wsc-pill-feedback"');
    expect(html).toContain('id="wsc-pill-link"');
    expect(html).toContain('id="wsc-pill-share"');
  });
});

describe('renderPost Lumio layout', () => {
  it('renders the article detail page with Lumio page structure and real body content', () => {
    const taggedNote = { ...note, title: 'HUD3DUI 中 TMP 独立 Canvas 排序异常分析' };
    const html = renderPost(
      {
        note: taggedNote,
        byTag: new Map([['Unity', [taggedNote]]]),
        series: [{ ...taggedNote, slug: 'related', title: 'Related Post' }],
      },
      config,
    );

    expect(html).toContain('HUD3DUI 中 TMP 独立 Canvas 排序异常分析');
    expect(html).toContain('class="crumb"');
    expect(html).toContain('href="/articles/index.html">文章</a>');
    expect(html).toContain('class="page post-page"');
    expect(html).toContain('class="layout layout--post layout--hub"');
    expect(html).toContain('class="hub-rail"');
    expect(html).toContain('class="post-title"');
    expect(html).toContain('class="wsa-prose post-prose prose hf-prose"');
    expect(html).toContain('class="side-card toc"');
    expect(html).toContain('<h2 id="intro">Intro</h2><p>Body</p>');
    expect(html).toContain('href="/tags/Unity.html"');
    expect(html).toContain('href="/posts/related.html"');
    expect(html).toContain('class="nav__tab is-active" data-nav-tab="blog" href="/" aria-current="page">📝 技术博客</a>');
    expect(html).toContain('class="blog-subnav"');
    expect(html).toContain('class="blog-subnav__item is-active" href="/articles/index.html" aria-current="page">全部文章</a>');
    expect(html.match(/<nav class="ui-public__nav nav"[\s\S]*?<\/nav>/)?.[0]).not.toContain('nav__links');
    expect(html).not.toContain('class="page-head post-head"');
    expect(html).not.toContain('class="post-layout"');
    expect(html).not.toContain('wsa-post__grid');
    expect(html).not.toContain('wsa-post__main');
  });
});

describe('renderPost post meta', () => {
  it('does not render a hard-coded difficulty badge or fabricated view count', () => {
    const html = renderPost({ note: { ...note, word_count: 5000 }, byTag: new Map(), series: [] }, config);

    expect(html).not.toContain('class="diff"');
    expect(html).not.toContain('中级');
    expect(html).not.toMatch(/\d+(\.\d+)?k 阅读/);
    expect(html).toContain('1 分钟');
  });

  it('strips heading anchor # symbols from post TOC links', () => {
    const anchored = {
      ...note,
      body_html: '<h2 id="pitfall">第一个坑<a class="heading-anchor" href="#pitfall" aria-hidden="true">#</a></h2><p>Body</p>',
    };
    const html = renderPost({ note: anchored, byTag: new Map(), series: [] }, config);
    expect(html).toContain('class="toc__link" href="#pitfall">第一个坑</a>');
    expect(html).not.toContain('第一个坑#</a>');
  });
});

describe('renderPost cover image (题图)', () => {
  it('renders nothing above the body when there is no media and no cover', () => {
    const html = renderPost({ note, byTag: new Map(), series: [] }, config);

    expect(html).not.toContain('class="post-hero');
    expect(html).not.toContain('post-hero__art');
    expect(html).not.toContain('class="media-cover"');
    expect(html).not.toContain('class="listen"');
  });

  it('prefers media over the cover image', () => {
    const html = renderPost(
      { note: { ...note, cover: '/media/c.png', media: 'https://www.bilibili.com/video/BV1VDJm6VE7w/', media_title: '先听一首' }, byTag: new Map(), series: [] },
      config,
    );
    expect(html).toContain('class="media-cover"');
    expect(html).toContain('https://player.bilibili.com/player.html?bvid=BV1VDJm6VE7w');
    expect(html).not.toContain('post-hero--cover');
  });

  it('does not repeat the cover image on the article page (cover is for list cards and share images)', () => {
    const withCover = { ...note, cover: 'https://s3.example.com/hi-lumio.png' };
    const html = renderPost({ note: withCover, byTag: new Map(), series: [] }, config);

    expect(html).not.toContain('class="post-hero');
    expect(html).not.toContain('<img class="post-hero__img"');
  });
});

describe('renderPost head meta (GEO)', () => {
  it('falls back to the generated OG image when the note has no cover', () => {
    const html = renderPost({ note, byTag: new Map(), series: [] }, config);

    expect(html).toContain(
      '<meta property="og:image" content="https://blog.lumio.games/og/hello.png">',
    );
    expect(html).toContain('<meta property="og:image:width" content="1200">');
    expect(html).toContain('<meta property="og:image:height" content="630">');
    expect(html).toContain(
      '<meta name="twitter:image" content="https://blog.lumio.games/og/hello.png">',
    );
    expect(html).toContain(
      '<meta itemprop="image" content="https://blog.lumio.games/og/hello.png">',
    );
  });

  it('prefers an explicit cover over the OG fallback', () => {
    const withCover = { ...note, cover: 'https://s3.example.com/hi-lumio.png' };
    const html = renderPost({ note: withCover, byTag: new Map(), series: [] }, config);

    expect(html).toContain(
      '<meta property="og:image" content="https://s3.example.com/hi-lumio.png">',
    );
    expect(html).toContain(
      '<meta name="twitter:image" content="https://s3.example.com/hi-lumio.png">',
    );
    expect(html).toContain(
      '<meta itemprop="image" content="https://s3.example.com/hi-lumio.png">',
    );
    expect(html).not.toContain('/og/hello.png');
  });

  it('publishes article:* meta and a named author', () => {
    const tagged = { ...note, title: 'Tagged' };
    const html = renderPost(
      { note: tagged, byTag: new Map([['Unity', [tagged]]]), series: [] },
      config,
    );

    expect(html).toContain(
      '<meta property="article:published_time" content="2026-06-01T00:00:00.000Z">',
    );
    expect(html).toContain(
      '<meta property="article:modified_time" content="2026-06-01T00:00:00.000Z">',
    );
    expect(html).toContain('<meta property="article:tag" content="Unity">');
    expect(html).toContain('<meta name="author" content="Lumio">');
  });

  it('advertises the raw markdown endpoint for markdown notes only', () => {
    const markdown = renderPost({ note, byTag: new Map(), series: [] }, config);
    const canvas = renderPost(
      { note: { ...note, kind: 'canvas' }, byTag: new Map(), series: [] },
      config,
    );

    expect(markdown).toContain(
      '<link rel="alternate" type="text/markdown" href="/posts/hello.md"',
    );
    expect(canvas).not.toContain('type="text/markdown"');
  });

  it('reads twitter:card from site config', () => {
    const html = renderPost(
      { note, byTag: new Map(), series: [] },
      { ...config, seo: { twitter_card: 'summary' } },
    );

    expect(html).toContain('<meta name="twitter:card" content="summary">');
  });
});

describe('renderPost image lightbox', () => {
  it('opens article images in a same-page overlay instead of navigating away', () => {
    const withImage = {
      ...note,
      body_html: '<p><img src="/_attachments/shot.png" alt="示意图"></p>',
    };
    const html = renderPost({ note: withImage, byTag: new Map(), series: [] }, config);

    expect(html).toContain("querySelector('.post-prose')");
    expect(html).toContain("className = 'img-lightbox'");
    expect(html).toMatch(/setAttribute\('aria-label', (['"])查看大图\1\)/);
    expect(html).toContain('preventDefault');
    expect(html).toContain("ev.key === 'Escape'");
    expect(html).toContain('img-lightbox-open');
    expect(html).not.toContain('window.open(');
  });
});

describe('post mobile CSS', () => {
  it('contains defensive overflow rules for code blocks and tables', async () => {
    const { POST_MOBILE_CSS } = await import('./post.js');

    expect(POST_MOBILE_CSS).toContain('.wsa-prose pre');
    expect(POST_MOBILE_CSS).toContain('max-width: calc(100vw - 32px)');
    expect(POST_MOBILE_CSS).toContain('.wsa-prose table');
    expect(POST_MOBILE_CSS).toContain('display: block');
  });
});

describe('article description truncation (PR-2a)', () => {
  it('keeps short summaries unchanged and truncates long Chinese summaries at sentence boundaries within 160 chars', () => {
    const short = '简短摘要不超过 160 字。';
    expect(truncateDescription(short)).toBe(short);

    const s1 = 'Lumio Games（lumiogames.cn）是面向高质量、商业级 AI 游戏研发的 AI Native 游戏平台与工具生态。';
    const s2 = '本文记录了我们在实际游戏 UI 开发中用 AI Agent 自动搭建并截图验收的完整工程实践。';
    const s3 = '第三句故意拉得很长用来超过一百六十个字符的限制，确保搜索引擎摘要不会在半句话里被生硬截断并且能够完整保留前两句核心信息，这里继续补充更多细节文字使总长度超过两百字。';
    const out = truncateDescription(`${s1}${s2}${s3}`);

    expect(out).toBe(`${s1}${s2}`);
    expect(out.length).toBeLessThanOrEqual(160);
  });

  it('truncates long English summaries on sentence boundaries without breaking domains or version numbers', () => {
    const first =
      'Lumio Games at lumiogames.cn ships SDK v2.11.2 for cross-platform and cross-engine AI game development.';
    const second =
      'This second sentence adds far more commentary about benchmark runs, architecture tradeoffs, and deployment details so that the full abstract exceeds one hundred sixty characters.';
    const out = truncateDescription(`${first} ${second}`);

    expect(out).toBe(first);
    expect(out.length).toBeLessThanOrEqual(160);
  });

  it('falls back to clause boundary or ellipsis within 160 chars when no sentence boundary fits', () => {
    const runOn =
      '这是一段故意没有任何句号的超长摘要，第一小节介绍跨平台跨引擎工具链与本地模拟器能力，第二小节介绍免服务器免费托管与发布审核流程，第三小节继续补充联机好友云存档排行榜与成就系统细节，第四小节说明在浏览器里如何用 AI Agent 完成界面预览与截图验收，第五小节补充后续迭代计划、版本冻结策略、缓存失效机制与完整工程复盘细节';
    expect(runOn.length).toBeGreaterThan(160);
    const out = truncateDescription(runOn);

    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith('…')).toBe(true);
  });

  it('emits a <= 160 char meta description on rendered post HTML', () => {
    const longSummary =
      '第一句说明了 Lumio Games 在 AI Native 游戏研发中的核心工具链设计与实战经验。第二句总结了如何用 LGUI 和 Bowerbird 在浏览器里完成界面预览与资产管理。第三句补充了大量额外背景说明与测试数据记录，确保整段摘要远超 160 字符以验证截断生效。';
    const html = renderPost({ note: { ...note, summary: longSummary }, byTag: new Map(), series: [] }, config);
    const metaMatch = /<meta name="description" content="([^"]+)">/.exec(html);

    expect(metaMatch).toBeTruthy();
    expect(metaMatch![1]!.length).toBeLessThanOrEqual(160);
    expect(metaMatch![1]!.endsWith('。')).toBe(true);
  });
});

describe('Blog and Wiki references', () => {
  it('decorates guide links in prose and selects linked and shared-tag public guides for the bridge', () => {
    const post = { ...note, body_html: '<p><a href="/docs/manual.html">Guide</a></p>' };
    const guide = { ...post, slug: 'manual', title: 'Manual', summary: 'A guide', source_path: 'Doc/Manual.md', body_html: '' };
    const tagged = { ...guide, slug: 'accounts', title: 'Accounts' };
    const unlisted = { ...guide, slug: 'secret', visibility: 'unlisted' as const };
    const unrelated = { ...guide, slug: 'other' };
    const html = renderPost({ note: post, byTag: new Map([['SDK', [post, tagged, unlisted]]]), series: [],
      docNotes: [unlisted, unrelated, tagged, guide] }, config);
    const bridge = html.split('<section class="wiki-blog-bridge">')[1]!.split('</section>')[0]!;
    expect(bridge).toContain('关联知识库常青手册');
    expect(bridge).toContain('/docs/manual.html');
    expect(bridge).toContain('/docs/accounts.html');
    expect(bridge).not.toMatch(/\/(secret|other)\.html/);
    expect(html).toContain('data-preview-title="Manual" data-preview-desc="A guide"');
    expect(html).toContain('data-source="blog"');
    expect(html).not.toContain('data-open-drawer');
  });
});
