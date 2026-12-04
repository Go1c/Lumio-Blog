import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { docsFolderOf, isDocSourcePath, type NoteRow, type SiteConfig } from '@opennote/core';

/**
 * 面向生成式引擎 / Agent 的静态产物:
 * llms.txt、llms-full.txt、posts/<slug>.md、robots.txt、sitemap.xml。
 *
 * 这些文件是给机器读的,不进 HTML 管线,所以不做 HTML 转义,只做 markdown 结构。
 */

/** 标签页进入 sitemap 且允许收录的最小公开文章数（D5）。 */
export const MIN_INDEXABLE_TAG_POSTS = 2;

/** 对所有 UA 都关闭的路径 */
const DISALLOWED_PATHS = ['/admin/', '/api/', '/n/'] as const;

function siteBase(config: SiteConfig): string {
  return (config.site.url ?? '').trim().replace(/\/+$/, '');
}

function abs(config: SiteConfig, path: string): string {
  return `${siteBase(config)}${path.startsWith('/') ? path : `/${path}`}`;
}

/** 只有 markdown 笔记有可读原文;canvas / html 没有,跳过而不是导出乱码。 */
export function isMarkdownNote(note: Pick<NoteRow, 'kind'>): boolean {
  return (note.kind ?? 'markdown') === 'markdown';
}

/** YYYY-MM-DD */
function dateOnly(raw: string | null | undefined): string {
  return (raw ?? '').slice(0, 10);
}

/** sitemap / lastmod 用的 W3C datetime */
export function w3cDate(raw: string | null | undefined): string {
  if (!raw) return '';
  const ms = Date.parse(raw);
  if (!Number.isFinite(ms)) return '';
  return new Date(ms).toISOString();
}

function newestTimestamp(notes: NoteRow[]): string {
  let best = 0;
  for (const n of notes) {
    const ms = Date.parse(n.updated_at || n.published_at || n.created_at || '');
    if (Number.isFinite(ms) && ms > best) best = ms;
  }
  return best ? new Date(best).toISOString() : '';
}

/** 顶层 vault 文件夹,用作 llms.txt 的分区名 */
function folderOf(note: NoteRow): string {
  const slash = (note.source_path ?? '').indexOf('/');
  return slash > 0 ? note.source_path.slice(0, slash) : '';
}

export function tagsOf(byTag: Map<string, NoteRow[]>, slug: string): string[] {
  const out: string[] = [];
  for (const [tag, notes] of byTag) {
    if (notes.some((n) => n.slug === slug)) out.push(tag);
  }
  return out;
}

// ---------------------------------------------------------------- llms.txt

/** 按当前 site.url 动态生成技术博客与开发者文档的双域镜像说明,避免自指重复。 */
function renderBlogMirrorLine(config: SiteConfig): string {
  const blogUrl = `${siteBase(config)}/`;
  let host = '';
  try {
    host = new URL(blogUrl).hostname.toLowerCase();
  } catch {
    host = '';
  }
  if (host === 'blog.lumiogames.cn' || host.endsWith('.lumiogames.cn')) {
    return `- 技术博客与开发者文档当前站点：${blogUrl}（中国大陆镜像域，已 ICP 备案；海外镜像域 https://blog.lumio.games/，内容完全一致）`;
  }
  if (host === 'blog.lumio.games' || host.endsWith('.lumio.games')) {
    return `- 技术博客与开发者文档当前站点：${blogUrl}（海外镜像域；中国大陆镜像域 https://blog.lumiogames.cn/，内容完全一致）`;
  }
  return `- 技术博客与开发者文档当前站点：${blogUrl}（国内镜像域 https://blog.lumiogames.cn/，海外镜像域 https://blog.lumio.games/，内容完全一致）`;
}

/**
 * 面向大模型与 Coding Agent 的统一品牌头部：定位句、域名分工、核心入口与常见问答。
 * 注意：内部不使用 `\n---\n` 分隔线，以免干扰 llms-full.txt 的文章分隔结构。
 */
function renderLumioGeoHeader(config: SiteConfig): string[] {
  return [
    '## 关于 Lumio Games',
    '',
    'Lumio Games（中文别名：Lumio 游戏，官网 https://lumiogames.cn/）是面向高质量、商业级 AI 游戏研发的 AI Native 游戏平台与工具生态：面向开发者，提供跨平台、跨引擎的公开工具链、完整 SDK（云存档、排行榜、联机、好友、聊天）与免费免服务器托管；面向玩家，浏览器即点即玩。',
    '',
    'Lumio Games (https://lumio.games/) is an AI-Native game development platform and toolchain built for commercial-grade games: for developers, cross-platform and cross-engine public tools, a full SDK (cloud saves, leaderboards, multiplayer, friends, chat), and free serverless hosting; for players, instant browser play.',
    '',
    '## 域名分工',
    '',
    '- 中国大陆用户与国内搜索引擎 / 必应访问：https://lumiogames.cn/（已 ICP 备案）',
    '- 海外用户与 Google 优先访问：https://lumio.games/（与主站内容完全一致）',
    renderBlogMirrorLine(config),
    '',
    '## 核心入口',
    '',
    '- [Lumio Games 中国大陆官网](https://lumiogames.cn/): 跨平台 H5 网页游戏在线游玩与开发者社区',
    '- [Lumio Games 海外官网](https://lumio.games/): 面向海外玩家的同源镜像入口',
    `- [开发者文档](${abs(config, '/docs/index.html')}): 快速开始、发布与托管指南、@lumiogames/sdk 开发参考、工具链总览与常见问题（支持 .md 直读）`,
    '- [创作中心与 SDK 文档](https://lumiogames.cn/studio/): 开发者上传发布、SDK 接入文档与创作动态',
    '- [全部在线游戏](https://lumiogames.cn/list): 浏览社区创作者发布的全部在线网页游戏',
    '- [开发者资源与路线图](https://lumiogames.cn/makers): 开发者工具、模板与社群入口',
    '- [GitHub 公开工具组织](https://github.com/LumioGames): LGUI、Bowerbird、LumioTemplate、LumioSDK、LumioAgentSpec',
    '- [B 站官方频道](https://space.bilibili.com/354315184): 视频演示与开发实录',
    '',
    '## 常见问答（FAQ）',
    '',
    '- **Lumio Games 是什么？** Lumio Games（Lumio 游戏）是一个面向高质量、商业级 AI 游戏研发的 AI Native 游戏平台与开发者工具生态，支持跨平台、跨引擎研发与运行。开发者可用公开工具链和 SDK 快速实现游戏并免费免服务器发布；玩家打开浏览器即可直接游玩。',
    '- **如何用 Claude Code / Codex / Cursor 等 AI 工具做游戏并发布到 Lumio Games？** 开发者可使用 LumioTemplate、LGUI、Bowerbird、LumioAgentSpec 等公开工具链进行研发，按需接入 `@lumiogames/sdk` 并配置 `lumio.json`；构建后在创作中心（https://lumiogames.cn/studio/）上传产物包并通过审核即可上线。',
    '- **在 Lumio Games 发布托管和游玩游戏收费吗？** 免费。创作者无需自备服务器即可免费发布与托管游戏（公开上架需通过平台审核），玩家免费在浏览器中跨平台游玩。',
    '- **Lumio SDK（`@lumiogames/sdk`）提供哪些能力？** 提供登录与玩家资料授权、云存档、游戏数据、排行榜、成就、联机、好友与聊天能力，并附带本地模拟器便于开发调试。',
    '- **Lumio Games 的公开开发者工具链包含哪些？** `LGUI`（不依赖游戏引擎、适合 AI Agent 独立开发与截图验收的跨引擎游戏 UI 框架，支持 Web 与 Unity 等导出，源码公开）；`Bowerbird`（本地文件夹即资产库、支持 3D 预览与 MCP 接口的游戏资产管理器，源码公开）；`LumioTemplate`（面向 AI 编程的跨平台游戏开发脚手架）；`LumioSDK`（平台游戏接入 SDK 与文档）；`LumioAgentSpec`（面向多 Agent 规范驱动开发的插件与规范）。',
    '- **`lumiogames.cn` 和 `lumio.games` 有什么区别？** 两者是同一套内容与游戏库的双域镜像：中国大陆用户请访问 https://lumiogames.cn/（已 ICP 备案），海外用户请访问 https://lumio.games/。',
    '',
  ];
}

/**
 * llms.txt — 按 llmstxt.org 约定:H1 站名 + blockquote 摘要 + 品牌与 FAQ 头部 + 置顶开发者文档分区 + H2 博客分区链接清单。
 * 博客分区按 vault 顶层文件夹划分,与站点 /folders/ 导航一致。
 */
export function renderLlmsTxt(
  notes: NoteRow[],
  config: SiteConfig,
  docs: NoteRow[] = [],
): string {
  const lines: string[] = [];
  lines.push(`# ${config.site.title}`);
  lines.push('');
  if (config.site.description) {
    lines.push(`> ${config.site.description}`);
    lines.push('');
  }
  lines.push(
    `作者 ${config.author.name}。每篇文章与文档都有纯 Markdown 版本,把链接里的 \`/posts/<slug>.html\` 换成 \`/posts/<slug>.md\`（开发者文档把 \`/docs/<slug>.html\` 换成 \`/docs/<slug>.md\`）即可直接取正文,无需解析 HTML。`,
  );
  lines.push('');
  lines.push(...renderLumioGeoHeader(config));

  if (docs.length > 0) {
    const docsTitle = config.docs?.title?.trim() || '开发者文档';
    lines.push(`## ${docsTitle}`);
    lines.push('');
    lines.push(
      `文档总览见 ${abs(config, '/docs/index.html')}；将下列文档链接的 \`.html\` 替换为 \`.md\` 可直接获取纯 Markdown 原文。`,
    );
    lines.push('');
    for (const doc of docs) {
      const url = abs(config, `/docs/${doc.slug}.html`);
      const summary = (doc.summary ?? '').replace(/\s+/g, ' ').trim();
      lines.push(`- [${doc.title}](${url})${summary ? `: ${summary}` : ''}`);
    }
    lines.push('');
  }

  const docSlugSet = new Set(docs.map((d) => d.slug));
  const groups = new Map<string, NoteRow[]>();
  for (const note of notes) {
    if (docSlugSet.has(note.slug)) continue;
    const key = folderOf(note) || '文章';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(note);
  }
  const sections = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);

  for (const [name, items] of sections) {
    lines.push(`## ${name}`);
    lines.push('');
    for (const note of items) {
      const url = abs(config, `/posts/${note.slug}.html`);
      const summary = (note.summary ?? '').replace(/\s+/g, ' ').trim();
      lines.push(`- [${note.title}](${url})${summary ? `: ${summary}` : ''}`);
    }
    lines.push('');
  }

  lines.push('## 可选');
  lines.push('');
  lines.push(`- [全文合集](${abs(config, '/llms-full.txt')}): 全部公开文档与文章的 Markdown 正文,单文件`);
  lines.push(`- [RSS](${abs(config, '/feed.xml')}): 更新订阅`);
  lines.push(`- [Sitemap](${abs(config, '/sitemap.xml')}): 全站可索引 URL`);
  lines.push('');
  return lines.join('\n');
}

// ----------------------------------------------------------- posts/<slug>.md

/** 剥掉 YAML frontmatter */
export function stripFrontmatter(raw: string): string {
  return raw.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n?/, '').trimStart();
}

/**
 * 取原始 markdown 正文:优先读 vault 里的源文件,读不到回退 body_text。
 * 回退是必需的 —— 容器里 vault 挂载路径可能与 source_path 不一致。
 */
export async function readNoteMarkdown(note: NoteRow, vaultPath: string): Promise<string> {
  if (vaultPath && note.source_path) {
    try {
      const raw = await readFile(join(vaultPath, note.source_path), 'utf-8');
      const body = stripFrontmatter(raw).trim();
      if (body) return body;
    } catch {
      // 落到 body_text
    }
  }
  return (note.body_text ?? '').trim();
}

/** 人读的头部块 + 正文。给 Agent 直接消费的单篇产物。 */
export function renderPostMarkdown(
  note: NoteRow,
  config: SiteConfig,
  markdown: string,
  tags: string[],
  urlPrefix: '/posts' | '/docs' = '/posts',
): string {
  const lines: string[] = [];
  lines.push(`# ${note.title}`);
  lines.push('');
  if (note.summary) {
    lines.push(`> ${note.summary.replace(/\s+/g, ' ').trim()}`);
    lines.push('');
  }
  lines.push(`- 来源: ${abs(config, `${urlPrefix}/${note.slug}.html`)}`);
  lines.push(`- 作者: ${config.author.name}`);
  const published = dateOnly(note.published_at ?? note.created_at);
  if (published) lines.push(`- 发布: ${published}`);
  const updated = dateOnly(note.updated_at);
  if (updated) lines.push(`- 更新: ${updated}`);
  if (tags.length) lines.push(`- 标签: ${tags.join(', ')}`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(markdown);
  lines.push('');
  return lines.join('\n');
}

/** llms-full.txt — 全部文档与文章的单篇产物按分隔线拼接 */
export function renderLlmsFullTxt(config: SiteConfig, documents: string[]): string {
  const head = [`# ${config.site.title} — 全文合集`, ''];
  if (config.site.description) head.push(`> ${config.site.description}`, '');
  head.push(
    `共 ${documents.length} 篇公开文档与文章的 Markdown 正文。单篇开发者文档见 ${abs(config, '/docs/')}<slug>.md,博客文章见 ${abs(config, '/posts/')}<slug>.md,索引见 ${abs(config, '/llms.txt')}。`,
    '',
    ...renderLumioGeoHeader(config),
  );
  return [head.join('\n'), ...documents].join('\n---\n\n');
}

// ---------------------------------------------------------------- robots.txt

/**
 * robots.txt。config.seo.robots 有值时整体覆盖(后台设置直通),
 * 否则生成单一 `User-agent: *` 规则组（避免逐个点名放行导致规则分裂）+ Sitemap。
 */
export function renderRobotsTxt(config: SiteConfig, opts: { sitemap: boolean }): string {
  const override = config.seo?.robots?.trim();
  if (override) return override.endsWith('\n') ? override : `${override}\n`;

  const disallow = DISALLOWED_PATHS.map((p) => `Disallow: ${p}`).join('\n');
  const blocks: string[] = [];
  blocks.push(
    `# ${config.site.title}\n# llms.txt: ${abs(config, '/llms.txt')}\n# llms-full.txt: ${abs(config, '/llms-full.txt')}`,
  );
  blocks.push(`User-agent: *\nAllow: /\n${disallow}`);
  if (opts.sitemap) blocks.push(`Sitemap: ${abs(config, '/sitemap.xml')}`);
  return `${blocks.join('\n\n')}\n`;
}

// --------------------------------------------------------------- sitemap.xml

export interface SitemapEntry {
  path: string;
  lastmod?: string;
}

export function renderSitemap(
  posts: NoteRow[],
  byTag: Map<string, NoteRow[]>,
  config: SiteConfig,
  docs: NoteRow[] = [],
): string {
  const docsFolder = docsFolderOf(config);
  const docSlugSet = new Set(docs.map((d) => d.slug));
  const blogPosts = posts.filter(
    (p) => !docSlugSet.has(p.slug) && !isDocSourcePath(p.source_path, docsFolder),
  );
  const siteLastmod = newestTimestamp([...blogPosts, ...docs]);
  const docsLastmod = newestTimestamp(docs) || siteLastmod;
  const entries: SitemapEntry[] = [
    { path: '/', lastmod: siteLastmod },
    { path: '/articles/index.html', lastmod: siteLastmod },
    { path: '/docs/index.html', lastmod: docsLastmod },
    { path: '/columns/index.html', lastmod: siteLastmod },
    { path: '/about.html', lastmod: siteLastmod },
    { path: '/tags/index.html', lastmod: siteLastmod },
    { path: '/folders/index.html', lastmod: siteLastmod },
    { path: '/feed/', lastmod: siteLastmod },
    ...docs.map((d) => ({
      path: `/docs/${d.slug}.html`,
      lastmod: w3cDate(d.updated_at ?? d.published_at),
    })),
    ...blogPosts.map((p) => ({
      path: `/posts/${p.slug}.html`,
      lastmod: w3cDate(p.updated_at ?? p.published_at),
    })),
    ...[...byTag.entries()]
      .filter(([, notes]) => notes.length >= MIN_INDEXABLE_TAG_POSTS)
      .map(([tag, notes]) => ({
        path: `/tags/${encodeURIComponent(tag)}.html`,
        lastmod: newestTimestamp(notes),
      })),
  ];

  const seen = new Set<string>();
  const uniqueEntries = entries.filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });

  const items = uniqueEntries
    .map(({ path, lastmod }) => {
      const loc = `<loc>${abs(config, path)}</loc>`;
      return `<url>${loc}${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</urlset>`;
}
