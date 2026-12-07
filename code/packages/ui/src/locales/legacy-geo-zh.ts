import { platformLinks, type SiteConfig } from '@opennote/core';
/** 按当前 site.url 动态生成技术博客与开发者文档的双域镜像说明,避免自指重复。 */
function renderBlogMirrorLine(config: SiteConfig): string {
  const blogUrl = `${config.site.url.replace(/\/+$/, '')}/`;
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
export function legacyGeoHeader(config: SiteConfig): string[] {
  const { platform, studio } = platformLinks(config);
  return [
    '## 关于 Lumio Games',
    '',
    `Lumio Games（中文别名：Lumio 游戏，官网 ${platform}/）是面向高质量、商业级 AI 游戏研发的 AI Native 游戏平台与工具生态：面向开发者，提供跨平台、跨引擎的公开工具链、完整 SDK（云存档、排行榜、联机、好友、聊天）与免费免服务器托管；面向玩家，浏览器即点即玩。`,
    '',
    'Lumio Games (https://lumio.games/) is an AI-Native game development platform and toolchain built for commercial-grade games: for developers, cross-platform and cross-engine public tools, a full SDK (cloud saves, leaderboards, multiplayer, friends, chat), and free serverless hosting; for players, instant browser play.',
    '',
    '## 域名分工',
    '',
    `- 中国大陆用户与国内搜索引擎 / 必应访问：${platform}/（已 ICP 备案）`,
    '- 海外用户与 Google 优先访问：https://lumio.games/（与主站内容完全一致）',
    renderBlogMirrorLine(config),
    '',
    '## 核心入口',
    '',
    `- [Lumio Games 中国大陆官网](${platform}/): 跨平台 H5 网页游戏在线游玩与开发者社区`,
    '- [Lumio Games 海外官网](https://lumio.games/): 面向海外玩家的同源镜像入口',
    `- [开发者文档](${config.site.url.replace(/\/+$/, '') + '/docs/index.html'}): 快速开始、发布与托管指南、@lumiogames/sdk 开发参考、工具链总览与常见问题（支持 .md 直读）`,
    `- [创作中心与 SDK 文档](${studio}): 开发者上传发布、SDK 接入文档与创作动态`,
    `- [全部在线游戏](${platform}/list): 浏览社区创作者发布的全部在线网页游戏`,
    `- [开发者资源与路线图](${platform}/makers): 开发者工具、模板与社群入口`,
    '- [GitHub 公开工具组织](https://github.com/LumioGames): LGUI、Bowerbird、LumioTemplate、LumioSDK、LumioAgentSpec',
    '- [B 站官方频道](https://space.bilibili.com/354315184): 视频演示与开发实录',
    '',
    '## 常见问答（FAQ）',
    '',
    '- **Lumio Games 是什么？** Lumio Games（Lumio 游戏）是一个面向高质量、商业级 AI 游戏研发的 AI Native 游戏平台与开发者工具生态，支持跨平台、跨引擎研发与运行。开发者可用公开工具链和 SDK 快速实现游戏并免费免服务器发布；玩家打开浏览器即可直接游玩。',
    `- **如何用 Claude Code / Codex / Cursor 等 AI 工具做游戏并发布到 Lumio Games？** 开发者可使用 LumioTemplate、LGUI、Bowerbird、LumioAgentSpec 等公开工具链进行研发，按需接入 \`@lumiogames/sdk\` 并配置 \`lumio.json\`；构建后在创作中心（${studio}）上传产物包并通过审核即可上线。`,
    '- **在 Lumio Games 发布托管和游玩游戏收费吗？** 免费。创作者无需自备服务器即可免费发布与托管游戏（公开上架需通过平台审核），玩家免费在浏览器中跨平台游玩。',
    '- **Lumio SDK（`@lumiogames/sdk`）提供哪些能力？** 提供登录与玩家资料授权、云存档、游戏数据、排行榜、成就、联机、好友与聊天能力，并附带本地模拟器便于开发调试。',
    '- **Lumio Games 的公开开发者工具链包含哪些？** `LGUI`（不依赖游戏引擎、适合 AI Agent 独立开发与截图验收的跨引擎游戏 UI 框架，支持 Web 与 Unity 等导出，源码公开）；`Bowerbird`（本地文件夹即资产库、支持 3D 预览与 MCP 接口的游戏资产管理器，源码公开）；`LumioTemplate`（面向 AI 编程的跨平台游戏开发脚手架）；`LumioSDK`（平台游戏接入 SDK 与文档）；`LumioAgentSpec`（面向多 Agent 规范驱动开发的插件与规范）。',
    `- **\`lumiogames.cn\` 和 \`lumio.games\` 有什么区别？** 两者是同一套内容与游戏库的双域镜像：中国大陆用户请访问 ${platform}/（已 ICP 备案），海外用户请访问 https://lumio.games/。`,
    '',
  ];
}

