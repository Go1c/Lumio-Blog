# Lumio Blog + Wiki 一体化知识库架构设计与实施规格书（ADR）

> **状态**：已定稿执行（Accepted） · **更新**：2026-12-08
> **定版交互原型**：[`doc/prototype/wiki-v1/index.html`](../prototype/wiki-v1/index.html)（默认采用 **方案 D · 全幅工作台 + 双翼对称导流**）

---

## 1. 背景与核心架构决策（ADR 摘要）

Lumio 需要同时承载两类对外内容：
1. **技术博客（Blog）**：时间流驱动的研发经验、发行复盘与工程踩坑故事；
2. **常青知识库（Wiki / Docs，如《Vibe Games: All You Need》）**：空间树驱动的帮助文档、玩家游戏 Wiki 与开发者多平台发行实战手册，由 AI Coding Agent 持续高频更新。

经架构评估与多轮高保真原型验证，确立以下 **6 项核心决策**：

| 决策维度 | 最终架构拍板 | 关键收益 |
| :--- | :--- | :--- |
| **技术底座** | **基于现有 `@opennote/*` Monorepo 同站升级**（否决另起独立 VitePress 站） | 保留零 Hydration 纯语义静态 HTML（最高 GEO/SEO 信噪比）、现成 `.cn` / `.games` 双域四语 `hreflang`、同库 SQLite FTS5 混合搜索、实时热门游戏推荐流与 `/admin` 后台 |
| **内容真源（SSOT）** | **纯 Markdown (`.md`) 为唯一真源**；飞书存量知识库通过一次性迁移工具迁入 Vault `Doc/`（含多语言 `<locale>/Doc/`） | AI Agent 母语级读写，配合 FNS/文件监听秒级同步上线，彻底省去长期在线飞书同步编译器的运维包袱 |
| **飞书级视觉还原** | 在 `@opennote/obsidian` 增量扩展 **多色 Emoji Callout、多列分栏 (`::: columns` / `::: col`)、实心按钮 (`{.btn}`)、行内文档引用 (`📄` + 悬停摘要预览)、首列吸顶宽表格、自动子页面卡片 (`::: subpages`)** | 纯文本语法零 HTML 噪音，前端渲染对齐飞书卡片化排版，同时导出的 `.md` 与 `llms.txt` 对大模型零噪声 |
| **单容器双入口路由** | 同一容器同时支持 `blog.*` 与 `wiki.*`（及 `/wiki/`、`/docs/`）：`blog.*` 根路径落【技术博客】页签，`wiki.*` 根路径落【知识库 Wiki】页签；按内容归属锁定全网唯一 `<link rel="canonical">` | 用户只需记一个站点即可无缝切页签与跨库同搜，同时具备独立 `wiki.` 专业门面且 **0 重复收录风险** |
| **全幅双翼 UI 布局** | 全站统一**全幅无外框工作台**（切换页签顶栏 0 位移）；知识库采用**双翼导流 + 可拖拽/可边缘折叠 4 级树 + 超长大纲智能折叠内滚**；手机端采用**底部单手一体悬浮坞** | 彻底解决侧栏目录与推广抢位、长标题截断、20+ 节超长大纲把广告顶出首屏、暗色模式对比度不足等问题 |
| **多渠道防刷屏订阅** | 升级现有 `subscribers` 与 `WebhookService`：提供**邮件直投（Resend / SMTP Webhook + 一键退订）**与**企微外部互通微信群 / QQ 群 / 飞书话题群 / Discord 机器人每日聚合日报（Daily Digest）** | 覆盖不用飞书的微信/QQ 用户，同时防止 AI Agent 高频改文档造成炸群与退订 |

---

## 2. 分包实施契约（Package Specifications）

### 2.1 `@opennote/core` & `@opennote/db`：配置、Frontmatter 与搜索分区

1. **`docsConfigSchema` 扩展**（`code/packages/core/src/schema.ts` & `types.ts`，全部字段可选，100% 向后兼容）：
   - `url?: string`：可选独立知识库门面根地址（如 `https://wiki.lumiogames.cn` / `https://wiki.lumio.games`），配置后知识库页的 `canonical` / `sitemap` 优先使用该域名（未配置时使用 `site.url + /docs/...`）。
   - `space_badge?: string`：知识库空间短徽标字母（默认取标题首字符，如 `'V'`）。
   - `promo_ad?: { enabled?: boolean; badge?: string; title: string; body?: string; cta_label?: string; cta_href: string }`：右翼底部可配置推广/活动广告卡。
   - `channels?: { wechat_title?: string; wechat_desc?: string; wechat_qr?: string; qq_title?: string; qq_desc?: string; qq_url?: string; feishu_url?: string; discord_url?: string }`：订阅弹窗内的机器人推送群引导信息。
2. **`frontmatterSchema` 扩展**：
   - `doc_parent?: string`：显式指定父文档 slug（未填时自动按 `Doc/` 下子目录层级推断 N 级父子树）。
   - `doc_status?: string`：核验状态标签（如 `'verified'` → `🟢 已实测`、`'official'` → `🟡 官方口径`、`'pending'` → `🔵 待复核`，或直接传自定义文本）。
   - `notify?: boolean`：标记本次文档更新是否纳入每日推送日报（Daily Digest）。
   - `changelog?: string`：一句话更新摘要，供邮件与群机器人日报展示。
3. **混合搜索分区标识（`SearchHit` & `NoteRepo.searchFTS`）**：
   - `SearchHit` 新增可选字段 `section?: 'docs' | 'posts'`；
   - `NoteRepo.searchFTS`（`code/packages/db/src/queries.ts`）根据 `isDocSourcePath(r.source_path, docsFolderOf(opts.config))` 计算 `section`（`'docs'` 或 `'posts'`），并支持可选过滤参数 `section?: 'docs' | 'posts'`；
   - `/api/search`（`code/packages/server/src/routes/search.ts`）透传 `?section=docs|posts` 并在 `facets` 中附带 `section: { docs: number, posts: number }`（保留原有 `facets.type` 与 `facets.tags` 完全兼容现有测试）。

---

### 2.2 `@opennote/obsidian`：飞书级 Markdown 富组件扩展

在不破坏任何现有测试的前提下，在 `code/packages/obsidian/src/markdown/` 与 `styles/` 中补齐：

1. **多色系 + 自定义 Emoji Callout（增强 `plugins/callouts.ts`）**：
   - 支持飞书色板类型：`purple`、`green`、`blue`、`amber`（兼容 `yellow`）、`red`、`gray`（加入 `CALLOUT_TYPES` 与 `ALIAS` 映射为独立 `data-callout` 色系）。
   - 支持在类型标记内携带自定义 Emoji，如 `> [!purple 💡] 先看这里`、`> [!green 🎮] 我是玩家`、`> [!blue 💡] 我是开发者`、`> [!amber ⚠️] 审核红线`：
     - 解析正则兼容 `\[!([a-zA-Z0-9_-]+)(?:[ \t]+([^\]]+))?\]`；当提供自定义 Emoji 时，`.callout__icon` 直接渲染该 Emoji 字符（带 `callout__icon--emoji` 类），未提供时保持原有 Lucide SVG 图标完全不变！
2. **多列分栏、行动按钮、子页目录指令与宽表格包装（新增 `plugins/wiki-blocks.ts` 并在 `pipeline.ts` 注册）**：
   - **分栏容器**：支持纯 Markdown 块级围栏指令（无需引入非 MIT 第三方重依赖，直接在 mdast 层将成对的 `::: columns [cols=2|3]`、`::: col`、`:::` 转换为 `<div class="fs-columns" data-cols="2"><div class="fs-col">...</div></div>`），允许栏内任意嵌套 Callout、列表、代码块与按钮！
   - **自动子页面占位指令**：单独一行 `::: subpages`（可选紧跟 `:::` 或单行自闭合）输出 `<div class="fs-subpages-slot" data-wiki-subpages="1"></div>`，由 `doc.ts` 构建期替换为当前节点的子文档卡片网格。
   - **实心行动按钮**：当 Markdown 链接紧跟属性块 `[文本](url){.btn .btn-green}`（支持 `.btn-green` / `.btn-primary` / `.btn-blue` / `.btn-outline`，或在链接文本/title 中标记），渲染为 `<a class="fs-btn fs-btn--green" href="...">文本</a>`（外链自动补 `target="_blank" rel="noopener"`）。
   - **增强宽表格**：在 Rehype 阶段将正文标准 `<table>` 安全包裹于 `<div class="fs-table-wrap">...</div>`（若尚未被包裹），支持横向平滑滚动与首列 `position: sticky; left: 0` 吸顶。

---

### 2.3 `@opennote/ui` & `@opennote/web-public`：全幅双翼原型 1:1 落地

严格对齐定版原型 `doc/prototype/wiki-v1/index.html`（**方案 D · 全幅双翼**）：

1. **全站统一全幅顶栏（`code/packages/ui/src/layout/public-layout.ts` & `web-public`）**：
   - 全站（含博客首页、博客文章页、知识库首页、知识库文档页）统一采用无缩放跳动的全幅顶栏与画布布局，顶栏粘性吸顶（`position: sticky; top: 0`），动态同步 `--nav-h` CSS 变量。
   - **左侧双模块主切换器（`.nav__module-tabs`）**：紧跟 Lumio Logo 展示平级胶囊页签 **`📝 技术博客`（`/`）** 与 **`📘 知识库`（`/docs/index.html`）**（不显示多余的篇数数字角标，不显示域名调试胶囊）；当前处于 `active === 'docs'` 时高亮知识库页签，其余博客视图高亮技术博客页签。保留归档/标签/关于入口于博客视图或页脚，保持顶栏清爽不拥挤。
   - **右侧高对比度一框同搜触发器（`.search-trigger`）**：纯白底色（暗色 `#1B2440`）+ 清晰蓝紫描边 `#B9C6F2` + 品牌蓝放大镜图标 + 醒目 `⌘K` 键帽；点击或按 `⌘K` / `Ctrl+K` 弹出**全站统一搜索 Modal**（实时请求 `/api/search?q=...`，展示 `[全部] [📘 知识库] [📝 技术博客]` 计数筛选与关键词 `<mark>` 高亮，无 JS 时优雅降级跳转 `/search/index.html`）。
   - **极简 `36×36` 地球图标多语言切换器（`language-nav.ts`）**：收敛为与右侧明暗主题按钮同尺寸（`36×36`）、同低对比灰底的纯地球图标按钮（下拉菜单内展示各语言全称与当前勾选 `✓`），绝不抢夺搜索框视觉焦点。
   - **完备暗色模式（Dark Mode）**：将整套暗夜蓝 CSS 变量直接写入 `html[data-theme="dark"] body.ui-public.lumio-public` 及组件暗色规则（杜绝黑字压黑底、杜绝刺眼白底激活态或白底表格首列）。

2. **知识库页面（`code/packages/web-public/src/templates/doc.ts`）全面升级**：
   - **N 级（支持 4+ 级）飞书式目录树构建（`buildDocTree`）**：
     - 根据 `Doc/` 下的相对子目录路径（如 `Doc/02-dev/03-accounts/taptap.md`）、同名/目录 `index.md` / `README.md` 或 `doc_parent` + `doc_order` 构建多级树；
     - **「父节点既是目录又是文档」**：有子节点的条目左侧渲染独立折叠三角按钮 `▸`（点击仅展开/收起子级），点击标题文字跳转到该父文档（若某中间目录无对应独立文档，则点击行本身展开/收起子级）；当前文档所在祖先链默认自动展开。
     - **左栏无级拖拽调宽 + 传统分界线骑跨折叠把手**：
       - 左栏默认宽 `306px`，右边缘配备 `.wiki-resizer`（`220px ~ 500px` 鼠标拖拽无级拉宽，`localStorage` 记忆宽度，双击恢复默认），每个目录节点带完整 `title` 悬浮提示；
       - 左栏右边框线上方（`top: 22px`）配备传统圆形骑跨折叠钮 `‹`，点击收起左栏后在屏幕最左边缘**同一垂直高度**原地变为醒目的蓝紫色贴边胶囊把手 `目录 ›`！
     - **精简空间头部**：展示 `[V] 知识库标题`（不展示多余的“互联网公开”副标）与目录实时筛选输入框。
   - **双翼对称导流布局**：
     - **左翼顶部**：紧凑版「Lumio 创作中心」卡片（含 `🔔 订阅推送` 弹窗触发按钮 + `💬 社群` + `进入创作中心 →`），下方接独立滚动目录树；
     - **中栏正文**：干净面包屑导航（**不展示**多余的 `[复制 MD 给 AI]` / `[llms.txt]` 人类界面按钮；`<link rel="alternate" type="text/markdown">` 与 `/docs/<slug>.md` 继续在底层静默输出！）、核验状态胶囊（`doc_status`）、正文中所有指向站内文档的链接自动附带飞书同款 **`📄` 文档图标（`.fs-cite` 行内自然折行）与鼠标悬停摘要预览气泡（`.cite-popover`，读取链接上的 `data-preview-*` 属性）**、`::: subpages` 自动渲染当前节点子文档卡片网格、文末自动展示 **「🔗 关联的技术博客实战复盘」**（按共享 Tag 或双向链接匹配 Blog 文章）+ **嵌入式邮件与多群订阅卡** + 上下篇翻页；
     - **右翼吸顶导流**：
       1) **超长大纲防撑爆 TOC（`.toc.is-smart-fold`）**：提取正文 `H2` 与 `H3`，按 `H2` 分组；当标题总数 `> 6` 时默认开启**智能跟随折叠**（所有 `H2` 常驻并标注 `+N` 子节数，滚动正文到哪一章自动展开该章 `H3`，右上角提供 `展开全部 / 智能折叠` 切换按钮），且 `.toc__list` 限高 `clamp(190px, 31vh, 290px)` 内部滚动自动居中，100% 保证右栏下方的游戏与广告首屏露头！
       2) **平台热门游戏推荐（`renderHubPlay`）**；
       3) **可配置推广广告卡（`config.docs.promo_ad` 或回退 `home.ads`）**。
   - **手机端（`≤900px`）单手一体悬浮坞**：
     - 在知识库页面，底部 `.hub-float__bar` 最左侧自动融合 **`[☰ 目录]`** 按钮（在博客页面自动隐藏），点击滑出手机侧边抽屉，抽屉内设 **`[📚 知识库目录] | [📑 本页大纲]`** 双页签切换！
   - **博客首页与博客文章页联动增强（`home.ts` & `post.ts`）**：
     - 手机端博客首页保持无大头图直出文章卡片流（修复 `.sec-title` 不折行）；
     - 博客文章页正文支持同样的飞书富组件与 `📄` 知识库悬停预览链接，右栏/文末联动展示关联知识库手册，并挂载文末多渠道订阅条。

---

### 2.4 `@opennote/server` & 迁移工具：双入口路由、邮件+多群机器人日报推送、飞书导入器

1. **单容器双入口路由与唯一 Canonical 治理（`server/src/public-static.ts` & `web-public`）**：
   - 支持 `/wiki`、`/wiki/`、`/wiki/<slug>`（及 `.html` / `.md`）无缝映射到知识库静态产物（或兼容路径重写到 `/docs/...`），确保用户访问 `/wiki/...` 与 `/docs/...` 均正常响应；
   - 当配置了 `config.docs.url`（例如 `https://wiki.lumiogames.cn`），且请求 `Host` 匹配该知识库域名时，访问根路径 `/`（或语言前缀根路径 `/ja/`、`/ko/`、`/zh/`）直接返回对应语言的 `/docs/index.html`（即打开即落【知识库 Wiki】页签！），同时 `/posts/*`、`/api/search`、`/api/subscribe` 等在同一容器原样可用；
   - **唯一 Canonical 铁律**：博客页面 `<link rel="canonical">` 始终指向 `config.site.url`（`blog.*`），知识库页面 `<link rel="canonical">` 指向 `config.docs.url ?? config.site.url`（每篇内容全网唯一权威 URL，杜绝双域名重复收录）。

2. **邮件直投 + 多群机器人每日聚合推送（`server/src/digest-notifier.ts` & `routes/subscribers.ts`）**：
   - 升级 `/api/subscribe`：兼容 JSON 与表单提交，支持记录订阅偏好（`channels` / `source`），返回签名退订链接所需的 token 能力；新增 `GET /api/unsubscribe?email=...&token=...`（HMAC 签名校验）一键网页退订页，满足邮件合规要求。
   - 新增 `DigestNotifier` 服务：
     - **邮件通道**：支持通过环境变量 `RESEND_API_KEY`（Resend HTTP API，`RESEND_FROM`）或通用邮件 Webhook 发送新博客通知 / 每日更新汇总 HTML 邮件（附带一键退订链接）；未配置密钥时安全落库不报错。
     - **多平台机器人卡片格式化器（Channel Formatters）**：内置 4 种原生群机器人 Payload 生成器——
       1) **企业微信外部互通微信群 Webhook**（`qyapi.weixin.qq.com` `markdown` / 图文卡片，个人微信进群零封号接收）；
       2) **飞书自定义机器人 Webhook**（`open.feishu.cn` `interactive` 富文本话题卡片）；
       3) **QQ 群 / OneBot / 频道机器人 Webhook**（结构化简洁日报文本 + 直链）；
       4) **Discord Webhook**（`embeds` 卡片）。
     - **防刷屏聚合接口**：提供 `collectDailyDigest(db, config, sinceIso)`（汇总时间窗口内新发布的博客 + `notify: true` 的知识库重要更新）及后台管理接口 `POST /api/admin/digest/send`（支持预览 `dryRun: true` 与一键/定时触发全渠道播报）。

3. **飞书存量知识库一次性迁移脚本（`code/packages/cli` 或 `tools/feishu-import.mjs`）**：
   - 提供可离线单测、也可对接 `@larksuite/cli` 导出的飞书 Docx XML 目录转换模块：将飞书 `<callout>`、`<grid>`/`<column>`、`<button>`、`<cite>`、`<sub-page-list>`、`<table>` 及媒体资源映射转换为上述 OpenNote 飞书级 Markdown 语法（`> [!purple 💡]`、`::: columns`、`[按钮](url){.btn}`、`[[slug|标题]]`、`::: subpages`）与本地 SHA-256 静态媒体文件。

---

## 3. 验收标准（Definition of Done）

1. `pnpm --dir code build`、`pnpm --dir code typecheck`、`pnpm --dir code test` 100% 零报错通过；
2. 新增针对飞书多色 Emoji Callout、双栏 `::: columns`、实心按钮、N 级目录树折叠、超长大纲智能分组、混合搜索 `section` 分区、双域名 Host 路由与多渠道订阅/机器人卡片格式化的完整单元测试；
3. 启动真实构建与本地服务后，通过无头 Chrome 实测电脑端与手机端（亮色 + 暗色）的 **知识库首页、20 节超长大纲知识库内页、技术博客首页、技术博客文章页、一框同搜弹窗、多渠道订阅弹窗**，视觉与交互 100% 还原定版原型。
