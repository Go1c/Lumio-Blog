# Lumio Blog + Wiki 一体化架构设计文档（ADR & 实施规格书）

> **文档状态**：Accepted（定稿执行）
> **最后更新**：2026-12-08
> **定版交互原型**：[`doc/prototype/wiki-v1/index.html`](./prototype/wiki-v1/index.html)（**方案 D · 全幅无外框工作台 + 双翼对称导流**）
> **工程实施契约**：[`doc/devdoc/blog-wiki-plan.md`](./devdoc/blog-wiki-plan.md)

---

## 一、背景与痛点诊断

Lumio Games 对外内容逐渐分化为两种截然不同的形态：
1. **日常技术博客（Blog）**：记录个人与团队的研发经验、架构思考、游戏上线复盘，属于**「时间流 + 经验叙事」**，现有 `Lumio-Blog`（基于 `@opennote/*`）已打磨得非常成熟。
2. **常青知识库与帮助手册（Wiki / Docs）**：如《Vibe Games: All You Need》（53+ 篇涵盖官方生态介绍、玩家游戏攻略 Wiki、开发者跨平台研发与上架合规指南），属于**「空间树 + 高频持续维护的权威手册」**，主要由 **AI Coding Agent** 编写和持续更新。

此前尝试使用**飞书知识库**作为对外保底方案，暴露出两大根本瓶颈：
- **GEO / SEO 几乎隐形**：飞书公开页为重度客户端 JS 渲染（CSR）且域名归属 `*.feishu.cn`，搜索引擎与大模型联网检索难以抓取和沉淀自有域名权重。
- **无法深度定制商业化与私域导流**：无法在左右双侧栏灵活植入「Lumio 创作中心 CTA」「官网实时热门游戏试玩」「活动推广广告」及「邮件 + 微信/QQ/飞书多群订阅入口」。

---

## 二、核心架构决策（ADR）

### 2.1 为什么选择「升级现有 OpenNote 同站合流」而非「另起独立 VitePress」？

我们对另一份调研建议中的 `VitePress + Nólëbase + 飞书长期同步` 方案与现有 `@opennote/*` 底座进行了逐项对比：

| 评估维度 | 方案一：升级 `OpenNote` 同站合流（✅ 采纳） | 方案二：另起 `VitePress` 独立建站（❌ 否决） | 决策依据 |
| :--- | :--- | :--- | :--- |
| **GEO / HTML 信噪比** | **纯语义零框架静态 HTML**，无前端框架 Hydration 载荷 | Vue SSR + 客户端 Hydration 脚本与 Hash Map | 大模型联网抓取有上下文窗口截断限制，纯 HTML 正文信噪比最高 |
| **AI 原生喂料层** | `geo-outputs.ts` 已原生整合全站 `llms.txt`、`llms-full.txt` 与单页 `.md` 端点 | 需另写插件，且拆站后割裂为两份独立索引 | 同源输出「常青规范手册（Wiki）+ 真实踩坑案例（Blog）」最利于 AI 引用 |
| **SEO 主题聚类（Topic Cluster）** | 知识库做**常青支柱页**，博客做**实战集群页**，`[[wikilink]]` 自动生成双向回链 | 跨工程退化为普通外链，无自动双向回链与同库推荐 | 同一站点体系下的支柱页+实战文互链最契合搜索引擎 E-E-A-T 权威模型 |
| **双域多语言 SEO（`hreflang`）** | 已打通大陆 `.cn` 与海外 `.games`（中/英/日/韩）跨域双向 `hreflang` | 内置 i18n 仅支持单域名子目录，跨双域镜像需大量重写 | 零重复造轮子，直接继承多语言出海能力（允许国内政策类文档仅在中文树展示） |
| **一框跨库同搜（`⌘K`）** | 博客与知识库同处**同一个 SQLite FTS5 全文索引**，毫秒级同时检索并按模块分栏过滤 | VitePress 用静态 Pagefind，与博客 SQLite 索引物理隔离 | 满足用户“只发一个链接、一框同时查知识库与博客素材”的核心体验 |
| **内容真源（SSOT）** | **纯 Markdown (`.md`) 唯一真源** + 飞书存量**一次性迁出** | 长期维护飞书 XML → IR 定时同步管线与双端版本映射 | 既然主力作者是 AI Agent，回归纯 `.md` 直接砍掉 70% 的同步运维复杂度 |

### 2.2 全链路系统架构图

```mermaid
flowchart TD
    subgraph Authoring["✍️ 创作与一次性迁移层"]
        A1["AI Coding Agent / 本地编辑器"] -->|直接读写纯 .md| V["Vault / Markdown 真源<br/>Posts/ (博客) + Doc/ & &lt;lang&gt;/Doc/ (多语知识库)"]
        A2["飞书存量知识库 (Vibe Games 53页)"] -->|opennote import-feishu 一次性迁出<br/>XML → 富组件 MD + SHA-256 资源本地化| V
    end

    subgraph Engine["⚙️ OpenNote 统一编译与服务内核 (单容器)"]
        V -->|FNS / Chokidar 增量同步| P["@opennote/obsidian 渲染管线<br/>多色 Emoji Callout · 双栏 Columns · 实心按钮 · 首列吸顶宽表"]
        P --> DB[("SQLite + FTS5 全文检索<br/>section: docs | posts<br/>subscribers · webhooks")]
        DB --> SSG["@opennote/web-public 纯静态生成<br/>全幅双翼 HTML · 4级树 · 智能长TOC<br/>llms.txt · .md · JSON-LD · Sitemap"]
        DB --> API["@opennote/server (Hono)<br/>双域名 Host 路由 · /api/search · /api/subscribe"]
        DB --> PUSH["DigestNotifier 每日聚合推送引擎<br/>防刷屏合并新博客 + 重要知识库更新"]
    end

    subgraph Entry["🌐 双入口同站体验 + 唯一 Canonical"]
        E1["blog.lumiogames.cn / blog.lumio.games"] -->|默认激活【📝 技术博客】页签| API
        E2["wiki.lumiogames.cn / wiki.lumio.games<br/>及 /wiki/* · /docs/*"] -->|默认激活【📘 知识库】页签| API
    end

    subgraph Channels["📣 多渠道读者订阅触达"]
        PUSH -->|Resend / SMTP + 一键退订| C1["📧 邮件订阅者"]
        PUSH -->|企微互通外部群官方 Webhook| C2["💬 个人微信群用户 (0封号风险)"]
        PUSH -->|QQ 频道 / 群机器人 Webhook| C3["🐧 QQ 玩家与开发者群"]
        PUSH -->|Interactive Card / Embed| C4["🐦 飞书话题群 & 👾 Discord & 📡 RSS"]
    end
```

---

## 三、飞书级 Markdown 富组件语法规范（面向 AI Agent）

为了让 AI Agent 用纯文本就能写出媲美飞书文档的卡片、分栏、按钮与引用排版，同时保证 `.md` 原文干净无 HTML/Vue 标签污染，扩展以下轻量语法：

### 3.1 多色系自定义 Emoji 高亮框（Feishu Callout）
支持 `purple`、`green`、`blue`、`amber`、`red`、`gray` 六种飞书柔和色板（含暗夜模式高对比适配）及任意自定义 Emoji：

```markdown
> [!purple 💡] 先看这里 · 省流 AI 提示词（文档太多看不过来？）
> 点下面这页，直接复制里面的**省流 AI 提示词**发给你的 AI……
> 👉 点这里开始：[[ai-prompt-quickstart|🧭 先看这里｜省流 AI 提示词 & 15 平台速查]]
```

### 3.2 多列响应式分栏 + 嵌套卡片 + 实心行动按钮（Grid / Column / Button）
栏内可自由嵌套高亮框、列表、表格与行动按钮，桌面端多列并排，手机端（`≤900px`）自动折叠为单列：

```markdown
::: columns
::: col
> [!green 🎮] 我是玩家 · 看游戏攻略与帮助
> 查看自研游戏的上手指南、熟客与成就图鉴、云存档 FAQ 与问题反馈入口。
> - [[player-center|01 · 🎮 玩家中心 · 游戏 Wiki 与帮助]]
> - 首推作品：[[laoba-jianbing|🥞 《老八煎饼摊》 · 官方 Wiki 与玩家帮助]]

[前往官网在线玩游戏](https://lumiogames.cn/){.btn .btn-green}
:::

::: col
> [!blue 💡] 我是开发者 · 看开发与发行实战
> 按从立项到收款的顺序整理，覆盖个人、个体户、国内公司和海外主体。
> - [[arch-toolchain|⚙️ 01 · 跨平台架构、引擎与工具链沉淀]]
> - [[account-reg|🔑 03 · 开发者账号注册与认证实战]]
:::
:::
```

### 3.3 行内文档引用（`📄` Cite + 悬停摘要预览）、自动子目录与宽表格
- **行内文档引用**：指向知识库内部文档的链接自动渲染前导 `📄` 文档图标（`display: inline` 自然折行不断裂），鼠标悬停自动弹出目标文档所属章节与摘要预览气泡。
- **自动子页面卡片网格**：在章节总览页写入 `::: subpages`，构建期自动按目录树生成当前节点下所有子文档的导航卡片，调整目录结构无需手动改正文列表。
- **增强型宽对比表格**：标准 Markdown 表格自动包裹横向滚动容器，**首列吸顶（`position: sticky; left: 0`）**，窄屏与手机滑动对比 15 个平台参数不迷路。

---

## 四、定版 UI 与多端交互规范（方案 D · 全幅双翼）

经原型多轮打磨验证，确定全站统一视觉与交互细节如下：

### 4.1 全站统一全幅顶栏（0 像素切换跳动）
- **取消外框缩放跳动**：【技术博客】与【知识库】统一采用全幅无外框工作台，来回点击顶栏页签时，Logo、页签、搜索框、语言与主题按钮 **0 像素位移**。
- **顶栏组件层级**：
  1. 左侧：`Lumio GAMES` 品牌标 + **`[📝 技术博客 | 📘 知识库]`** 对称胶囊切换器（去掉篇数角标与多余域名提示文字）；
  2. 右侧视觉中心：**高对比度统一搜索框 `🔍 搜索知识库与博客… ⌘K`**（白底蓝紫描边，点击或按 `⌘K` 唤起跨库同搜弹窗，实时分栏筛选 `[全部] [📘 知识库] [📝 技术博客]`）；
  3. 右侧辅助操作：`官网` + `创作中心 →` 主按钮 + **低调 `36×36` 地球图标多语言菜单 `🌐`**（不抢搜索框视觉焦点）+ **`36×36` 明暗主题切换按钮**。

### 4.2 知识库桌面端「双翼导流 + 可拖拽左树 + 防撑爆长 TOC」
- **左翼（默认 `306px`，支持 `220px ~ 500px` 无级拖拽拉宽）**：
  - 顶部黄金位放置紧凑版 **「Lumio 创作中心 + 🔔 订阅推送 + 💬 社群」** 导流卡；
  - 下方为干净的空间标题 `[V] Vibe Games: All You Need`（去掉冗余“互联网公开”标签）、实时目录筛选框与 **4+ 级飞书式折叠目录树**（父节点既可点三角 `▸` 展开子级，也可点标题看总览文）；
  - **可拖拽 + 传统分界线折叠把手**：右边框支持鼠标拖拽拉宽查看超长标题（`localStorage` 记忆宽度，双击恢复默认）；右边框上方骑跨圆形 `‹` 折叠钮，收起后在屏幕最左边缘**同一垂直高度**原地变为醒目的 `目录 ›` 胶囊耳朵，零学习成本。
- **中栏（宽画布 `max-width: 920px`）**：
  - 顶部保留干净面包屑（**不在人类界面放置** `[复制 MD 给 AI]` / `[llms.txt]` 按钮——用户直接把网页 URL 发给 AI 即可秒读，机器端点静默保留在 `<head>` `<link rel="alternate" type="text/markdown">` 中）；
  - 文末自动展示 **「🔗 关联的技术博客实战复盘」**（与博客文章页的「关联知识库手册」形成双向闭环）及 **嵌入式邮件+多群订阅条**。
- **右翼（`276px` 吸顶，20+ 节超长大纲防撑爆）**：
  - **智能跟随折叠大纲（Smart Long-TOC）**：当页面标题超过 6 节时，一级大章（`H2`）常驻并显示子节数徽标（如 `+4`），**正文滚到哪一章自动展开哪一章的 `H3` 子标题**；右上角提供 `[展开全部]` 按钮，且大纲列表限高 `clamp(190px, 31vh, 290px)` 内部自动居中跟随滚动——**100% 确保下方的「🎮 4 款在线试玩热游」与「📢 自定义推广广告卡」永远在首屏完整露头**！

### 4.3 手机端（`≤900px`）体验规范
- **知识库页面**：底部悬浮条融合为**单手大拇指一体坞** `[☰ 目录] | Lumio 创作中心 | [🎮 玩] | [进入 →]`；点击 `[☰ 目录]` 滑出侧边抽屉，内置 **`[📚 知识库目录] | [📑 本页大纲]`** 双标签切换。
- **技术博客页面**：手机端博客首页砍掉无意义大头图，首屏直出分类标签与干货文章卡片流；博客文章内页底部悬浮条自动隐去 `[☰ 目录]` 键，保持纯粹导流。
- **暗色模式**：全套组件（含四色飞书高亮框、粘性首列表格、顶栏页签与边栏）均完成暗夜蓝高对比度校准。

---

## 五、单容器双入口路由与 SEO / GEO 治理

1. **单实例双域名**：`blog.lumiogames.cn` 与 `wiki.lumiogames.cn`（海外 `blog.lumio.games` 与 `wiki.lumio.games`）指向**同一个 OpenNote 容器**。
   - 访问 `blog.*` `/` → 呈现【技术博客】主页；
   - 访问 `wiki.*` `/`（或任意域名的 `/wiki/*`、`/docs/*`）→ 呈现【知识库】主页；
   - 同源共享 `/api/search` 与 `/api/subscribe`，无跨域损耗。
2. **唯一 Canonical 铁律（彻底杜绝双域名重复收录）**：
   - 所有**博客文章**的 `<link rel="canonical">` 永久锁定指向 `blog.*`（`site.url`）；
   - 所有**知识库页面**的 `<link rel="canonical">` 永久锁定指向 `wiki.*`（`docs.url`，未配置独立 `wiki.` 域名时自动回退至 `site.url/docs/...`）。
3. **GEO 机器可读层静默满配**：
   - 全站 `llms.txt` 与 `llms-full.txt` 置顶输出知识库结构化章节与博客分区；
   - 每篇公开博客与知识库文档同步生成无侧边栏广告噪声的干净 `.md` 端点，并通过 HTML `<head>` 暴露 `<link rel="alternate" type="text/markdown">`。

---

## 六、邮件直投 + 微信/QQ/飞书多群机器人每日聚合推送

为了触达不用飞书的普通微信、QQ 与海外读者，同时避免 AI Agent 高频改文档导致炸群退订：

1. **双节奏防刷屏机制**：
   - Agent 日常修错字或小幅微调：**静默同步上线**，不触发群播报；
   - 新博客发布 / 标记重要更新的知识库文档（Frontmatter `notify: true` + `changelog: "..."`）：由 `DigestNotifier` 按**每日定时聚合日报（Daily Digest，如每晚 20:00）**合并生成一张《Lumio 每日实战更新速递》，一次性分发。
2. **四大合规零封号触达通道**：
   - **📧 邮件直投**：基于现有 SQLite `subscribers` 表，对接 Resend HTTP API（或 SMTP），内置 HMAC 签名的一键退订端点 `GET /api/unsubscribe?email=...&token=...` 与 `List-Unsubscribe` 邮件头；
   - **💬 微信互通外部群**：使用**企业微信建外部互通微信群**（普通用户用个人微信直接扫码进群，无需安装企微），群内挂载官方原生 Webhook 机器人发送 Markdown 图文日报，**0 封号风险**；
   - **🐧 QQ 群 / 频道机器人**：输出结构化简洁省流摘要卡片，适配 QQ 官方频道/群机器人或 OneBot Webhook；
   - **🐦 飞书话题群 & 👾 Discord & 📡 RSS**：分别输出飞书原生 `interactive` 富文本卡片、Discord `embeds` 卡片及标准 `/feed.xml`。

---

## 七、分阶段演进与验收清单

- **Stage 1（数据与富组件内核）**：`@opennote/core` Schema 扩展、`@opennote/db` FTS5 `section` 分区检索、`@opennote/obsidian` 多色 Emoji Callout / 双栏 `columns` / 实心按钮 / 首列吸顶宽表格。
- **Stage 2（全幅双翼前台与交互）**：`@opennote/ui` 与 `@opennote/web-public` 全幅无跳动顶栏、极简地球多语言菜单、`⌘K` 一框同搜、4+ 级可拖拽/分界线折叠飞书树、20+ 节智能折叠长 TOC、暗夜模式与订阅 UI。
- **Stage 3（双入口服务、多群推送与飞书迁出）**：`@opennote/server` `wiki.*` Host 路由与 `/wiki/*` 映射、`DigestNotifier` 邮件+四平台群机器人推送器、`@opennote/cli` `opennote import-feishu` 一次性飞书 XML 迁移工具。
