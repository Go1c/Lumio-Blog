# Lumio-Blog

**Lumio Games（lumiogames.cn）** 技术博客系统的源码与部署仓库，基于 `code/` 目录内的 OpenNote Monorepo 构建，将 Obsidian Vault 实时同步并静态化为面向开发者、搜索引擎与 AI Coding Agent 的技术博客。

- **技术博客（中国大陆）**：[blog.lumiogames.cn](https://blog.lumiogames.cn/)
- **技术博客（海外镜像）**：[blog.lumio.games](https://blog.lumio.games/)
- **Lumio Games 官网**：[lumiogames.cn](https://lumiogames.cn/)（海外镜像：[lumio.games](https://lumio.games/)） · [创作中心（Studio）](https://lumiogames.cn/studio/)

---

## 核心特性

- **Obsidian + FastNoteSync（FNS）自动同步**：以本地 Obsidian Vault 为内容真值，容器内置 FNS Supervisor（`deploy/fns-sync`）拉取笔记至 `/data/posts`，结合 `chokidar` 文件监听与哈希比对完成增量解析与渲染（GFM、Wikilink、Shiki 双主题代码高亮、KaTeX、Mermaid）。
- **静态前台 + 管理后台**：基于 TypeScript Monorepo（Hono、SQLite FTS5、Preact + Vite），输出静态首页、文章页、标签与目录归档、RSS Feed、动态 OG 图与 404 页面；内置 `/admin/` 后台支持笔记管理、4 档可见性、短链、API Token、Webhook、定时发布、SSE 实时事件流与审计日志。
- **AI / GEO 原生端点**：自动构建面向大模型与 Coding Agent 的 `llms.txt`、`llms-full.txt`，并为每篇公开 Markdown 文章输出原始文本端点 `/posts/<slug>.md`。
- **SEO 与双域镜像治理**：支持按 `config.yaml` 配置双域镜像 `hreflang`（`zh-CN` 指向 `blog.lumiogames.cn`，`zh` / `x-default` 指向 `blog.lumio.games`）、自指 `canonical`、`Organization` 与文章 JSON-LD、文章数 ≥ 2 的标签页入 `sitemap.xml`（单篇标签页输出 `noindex, follow`）以及单一 `User-agent: *` 组 `robots.txt`。
- **平台内容联动**：通过 `code/config.yaml` 中的 `platform_games` 配置定期拉取 `lumiogames.cn` 热门游戏推荐卡片（支持 `pinned` 置顶与 `blocked` 过滤）。

## 仓库结构

```text
Lumio-Blog/
├── code/              OpenNote Monorepo 源码（core / db / obsidian / sync / server / ui / web-public / web-admin / cli）
│   ├── config.yaml    站点配置（站点元信息、路径、平台游戏推荐等）
│   └── README.md      本地开发、环境变量、API 与测试命令说明
├── deploy/            容器启动脚本与 FastNoteSync CLI（fns-sync），部署指引见 deploy/README.md
├── doc/               界面设计稿与高保真原型
└── Dockerfile         全栈容器构建定义
```

## 快速开始与部署

- **本地开发与测试**：见 [code/README.md](code/README.md)（在 `code/` 目录执行 `pnpm install`、`pnpm build`、`pnpm typecheck`、`pnpm test`）。
- **生产部署与 FNS 同步配置**：见 [deploy/README.md](deploy/README.md)。

---

## Overview (English)

**Lumio-Blog** is the publishing engine and deployment repository powering the [Lumio Games (lumio.games)](https://lumio.games/) Engineering Blog, built on the OpenNote TypeScript monorepo under `code/`.

- **Live Blog (Global / Overseas)**: [blog.lumio.games](https://blog.lumio.games/)
- **Live Blog (China Mainland)**: [blog.lumiogames.cn](https://blog.lumiogames.cn/)
- **Lumio Games Platform**: [lumio.games](https://lumio.games/) · [Studio](https://lumio.games/studio/) (China mainland: [lumiogames.cn](https://lumiogames.cn/))

### Key Capabilities

- **Obsidian + FastNoteSync (FNS) Pipeline**: Uses an Obsidian vault as the source of truth with an embedded FNS Supervisor (`deploy/fns-sync`) and incremental `chokidar` watcher.
- **Static Public Frontend & Admin Console**: Generates static pages (home, posts, tags, folders, RSS, OG images, 404) alongside a Hono + SQLite FTS5 API and Preact `/admin/` console.
- **GEO / AI-Readable Outputs**: Publishes `llms.txt`, `llms-full.txt`, and raw Markdown endpoints at `/posts/<slug>.md` for LLMs and coding agents.
- **Dual-Domain SEO Governance**: Supports configurable `hreflang` pairs for `blog.lumiogames.cn` and `blog.lumio.games`, self-referencing `canonical` URLs, `Organization` / article JSON-LD, thresholded tag sitemaps (`noindex, follow` for single-post tag archives), and a clean `robots.txt`.

## Lumio Games 生态 / Ecosystem

- **[Lumio Games](https://lumiogames.cn/)** ([lumio.games](https://lumio.games/)) — 面向高质量、商业级 AI 游戏研发的 AI Native 游戏平台与工具生态
- **[LGUI](https://github.com/LumioGames/LGUI)** — 面向 AI Agent 的跨引擎游戏 UI 框架（源码公开）
- **[LumioTemplate](https://github.com/LumioGames/LumioTemplate)** — 面向 AI 编程的跨平台游戏开发脚手架（源码公开）
- **[Bowerbird](https://github.com/LumioGames/Bowerbird)** — 本地文件夹即资产库、支持 3D 预览与 MCP 接口的游戏资产管理器（源码公开）
- **[LumioSDK](https://github.com/LumioGames/LumioSDK)** — `@lumiogames/sdk` 平台接入 SDK（源码公开）
- **[LumioAgentSpec](https://github.com/LumioGames/LumioAgentSpec)** — 多 Agent 规范驱动开发与对抗审查框架插件（MIT）
