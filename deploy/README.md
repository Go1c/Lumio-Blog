# Lumio-Blog + Wiki 一体化部署说明（双机自有服务器 + Jenkins）

> **生产基线（2026-12 更新）**：现网已全面迁回自有服务器并接入统一 Jenkins 流水线（`https://jenkins.lumio.games/job/lumio-blog/`，流水线定义在仓库根目录 `Jenkinsfile`）。**历史 Zeabur 环境早已退役停用**，推送 GitHub 后请在 Jenkins 一键触发构建、容器预检与双机原子发布。

## 现网双站拓扑与多域名路由

| 站点 | 承载主机 | 配置文件 | 博客入口 (`site.url`) | 知识库多入口 (`docs.hosts`，唯一 Canonical 锁定 `wiki.*`) |
| --- | --- | --- | --- | --- |
| **中国大陆站 (CN)** | `lumio-cn` (`180.97.221.28`)<br>`/data/blog-lumiogames-cn` | `/app/code/config.cn.yaml` | `https://blog.lumiogames.cn` | `wiki.lumiogames.cn`（Canonical）<br>`docs.lumiogames.cn`、`doc.lumiogames.cn` |
| **海外国际站 (US)** | `lumio-us` (`206.187.198.104`)<br>`/www1/blog-lumio` | `/app/code/config.us.yaml` | `https://blog.lumio.games` | `wiki.lumio.games`（Canonical）<br>`docs.lumio.games`、`doc.lumio.games` |

### Jenkins 一键发布流程
1. 代码提交并推送至 `Go1c/Lumio-Blog`（`main` 分支）。
2. 打开 `https://jenkins.lumio.games/job/lumio-blog/` → **Build with Parameters**（默认 `COMMIT=main`、`TARGET=both`、`DEPLOY=true`）。
3. 流水线在 `lumio-us` 的 `linux-sub2api` rootless 构建节点执行：
   - 构建生产镜像 `lumio/blog:sha-<40位SHA>`；
   - 启动隔离临时容器分别校验 `config.cn.yaml` 与 `config.us.yaml` 的 `/api/health`、`blog.*`、`wiki.*`、`docs.*`、`doc.*`、`/llms.txt`；
   - 经单用途受限 SSH 投递镜像至 `lumio-us` 与 `lumio-cn`，由目标机 `/opt/lumio/bin/deploy-blog-preloaded.sh` 自动冷备 SQLite/配置、同步最新 `config.*.yaml`、切换容器并做健康验收（失败自动回滚旧镜像）及飞书通知。

### 订阅与每日合并推送环境变量（写于各主机 `compose/.env.app`）
- 后台密码：`OPENNOTE_PASSWORD`
- **定时调度**：
  - `DIGEST_SCHEDULE`：每日推送时刻，默认 `18:00`（可改 `08:00`，填 `off` 关闭自动定时）
  - `DIGEST_TZ`：时区，默认 `Asia/Shanghai`
  - `DIGEST_LOCALES`：可选，逗号分隔限定推送语言（例如海外站填 `en`，避免 Discord/邮件混推多语言翻译副本）
- **邮件通道（二选一，优先 SMTP）**：
  - **阿里云邮件推送 DirectMail / 通用 SMTP（国内站推荐）**：`SMTP_HOST=smtpdm.aliyun.com`、`SMTP_PORT=465`、`SMTP_USER=digest@mail.lumiogames.cn`、`SMTP_PASS=<SMTP密码>`、`SMTP_FROM="Lumio Games <digest@mail.lumiogames.cn>"`（也支持单条 `SMTP_URL=smtps://...`）
  - **Resend（海外站可选）**：`RESEND_API_KEY`、`RESEND_FROM`
- **群机器人通道（按需开启）**：
  - **飞书话题群**：`FEISHU_WEBHOOK_URL`（或 `LUMIO_FEISHU_WEBHOOK`）；可选 `FEISHU_APP_ID` + `FEISHU_APP_SECRET`（带 `im:resource` 权限，用于在飞书卡片顶部自动上传并缓存文章封面题图 `img_key`）
  - **QQ 官方机器人（推荐 · 0 封号风险）**：`QQ_BOT_APP_ID`、`QQ_BOT_APP_SECRET`（回调地址填 `https://blog.lumiogames.cn/api/webhooks/qq-bot`；可选 `QQ_BOT_GROUP_OPENIDS`、`QQ_BOT_ALLOW_URLS=1`、`QQ_BOT_SANDBOX=1`）
  - **QQ OneBot v11（备用）**：`QQ_ONEBOT_URL`、`QQ_ONEBOT_GROUP_IDS`（逗号分隔群号）、`QQ_ONEBOT_TOKEN`（可选）
  - **Discord**：`DISCORD_WEBHOOK_URL`（或 `LUMIO_DISCORD_WEBHOOK`）
  - **企业微信内部通知群**（仅支持企微内部群，不含外部微信联系人）：`WECOM_WEBHOOK_URL`（或 `LUMIO_WECOM_WEBHOOK`）

---

## FNS 增量同步架构

```
Obsidian (本地)
   │  插件双向同步
   ↓
FastNoteSync Service          ← 你已有的部署:https://fastnode.zeabur.app
   │  WebSocket /api/user/sync
   ↓
[FNS Supervisor]    ←──── 跑在 Lumio-Blog 容器里(Node 进程管理 Python 子进程)
   │  从后台读 fns-config.yaml,自动 spawn fns_cli 子进程
   │  把笔记落到磁盘
   ↓
/data/posts/*.md           ← 共享 vault 目录
   ↑  chokidar watch
[Lumio-Blog @opennote/sync]
   │  渲染 markdown → HTML / 索引 / OG
   ↓
HTTP 服务 :3000  →  https://lumio-blog.zeabur.app
```

## Zeabur 必须配的环境变量

| 变量 | 说明 |
|---|---|
| `OPENNOTE_PASSWORD` | Lumio-Blog 后台登录密码,自定 |

**其他 FNS 相关配置走后台 UI**(`/admin/#/settings/fns`),不再用环境变量。

可选的兜底环境变量(只在容器**首次启动**且 `/data/fns-config.yaml` 不存在时,会被写入文件作为初始值):

| 变量 | 说明 |
|---|---|
| `FNS_API_URL` | 初始 FastNoteSync Service URL |
| `FNS_TOKEN` | 初始 JWT bearer |
| `FNS_VAULT` | 初始 vault 名(默认 `notes`)|

之后改动一律登录后台 → 设置 → FNS 同步 改。

## Zeabur 配置示例

1. Zeabur 项目 → 新建 Service → Git repo → 选你的 Lumio-Blog
2. Service settings:
   - Build: Docker(自动检测)
   - Persistent volume: 挂 `/data`(笔记 + sqlite + 媒体 + fns-config)
   - Public domain: `lumio-blog.zeabur.app`(或自定)
3. Environment:
   ```
   OPENNOTE_PASSWORD=<你定的>
   ```
4. Deploy

## 第一次进入后台配 FNS

1. 等 Zeabur 部署完,打开 `https://lumio-blog.zeabur.app/admin/`
2. 用 `OPENNOTE_PASSWORD` 登录
3. 左栏点 **设置 → FNS 同步**
4. 填:
   - **启用 FNS 同步** ✅
   - **FastNoteSync Service URL**:`https://fastnode.zeabur.app`
   - **JWT Token**:从 FNS 后台拿
   - **Vault 名称**:`notes`(和 Obsidian 插件一致)
5. **保存**

保存后:
- `fns-config.yaml` 写到 `/data/`
- server 收到 `settings.changed` 事件,自动重启 fns_cli 子进程
- 几秒内连上 FNS,开始拉笔记

回到日志(Zeabur 控制台),应该看到:

```
{"event":"fns.supervisor.spawn","python":"python3","args":["-m","fns_cli.main","run","-c","/data/fns-runtime-config.yaml"]}
[fns] FastNodeSync CLI v0.1.0
[fns]   Server : https://fastnode.zeabur.app
[fns]   Vault  : notes
[fns]   Path   : /data/posts
[fns] Connected.
[fns] Authenticated.
```

## 关掉同步

后台 → 设置 → FNS 同步 → 取消勾"启用 FNS 同步" → 保存。

子进程立即停。已经同步到 `/data/posts` 的笔记不动,Lumio-Blog 还是会发布它们。

## 测试同步

1. 在 Obsidian 改一篇 markdown
2. Obsidian 插件推到 FNS Service
3. fns_cli 几秒内拉到 `/data/posts`
4. Lumio-Blog watcher 触发重渲染
5. 刷新 `https://lumio-blog.zeabur.app/posts/<slug>.html` 看到改动

整条链路延迟约 5-15 秒。

## 常见问题

**保存了配置,但状态一直是"未知" / "断开"**
- 检查后台日志(Zeabur 控制台 → Logs)有没有 `[fns]` 前缀的报错
- 最常见:JWT 过期(看 token 的 `exp` 字段);去 FNS 后台重发 token 替换

**笔记同步过来了,但前台不更新**
- Lumio-Blog 的 watcher 用 chokidar,某些文件系统(如某些 NFS)不支持 inotify
- 日志里看 `sync.completed` 事件,如果一直没有,可能是 watcher 没起

**OG 图都是空白**
- `deploy/fns-sync/og/fonts/` 是空目录(占位 README)。要真正渲染,得把 Inter / Noto Sans SC 的 ttf 放进去
- 或者在 Zeabur 部署后用 admin 后台 OG 生成器批量重生成

**S3 媒体上传 401 / forbidden**
- `S3_BUCKET` 设了但没设 `S3_REGION` `AWS_ACCESS_KEY_ID` 等
- 不用 S3 的话别设 `S3_BUCKET`,会自动 fallback 到 `/data/media` 本地存储

## 文件位置(容器内)

```
/app/code/                       Lumio-Blog 源码 + dist
/app/fns-sync/                   vendored 的 FastNodeSync CLI(Python)
/app/entrypoint.sh               启动脚本

/data/posts/                     vault 共享目录(fns 写入,Lumio 读)
/data/public/                    SSG 输出
/data/opennote/index.db          SQLite
/data/media/                     本地媒体存储
/data/og/                        OG 缓存
/data/backups/                   备份产物
/data/fns-config.yaml            FNS 配置(后台管理)←  关键
/data/fns-runtime-config.yaml    Supervisor 渲染给 fns_cli 的临时 config
```

## 工作原理(FNS Supervisor)

`code/packages/server/src/fns-supervisor.ts` 做的事:

1. server 启动时:
   - 读 `/data/fns-config.yaml`
   - 如果 `enabled: true` 且 URL/token 都填了,渲染一份运行时 config 写到 `/data/fns-runtime-config.yaml`
   - `child_process.spawn('python3', ['-m', 'fns_cli.main', 'run', '-c', '...'])`
2. 监听 `settings.changed` 事件,如果 sections 含 `fns`:
   - SIGTERM 当前子进程
   - 重新读配置 → 重新 spawn
3. 子进程意外退出时:指数退避重启(1s / 5s / 15s / 30s / 60s)
4. 解析子进程 stdout 里的 `Authenticated`/`Connection lost` 等关键字,更新 `fns.last_status` 字段
5. SIGTERM/SIGINT 时优雅停掉

后台 UI 看到的"已连接 / 断开 / 错误 / 未知"状态,就是 supervisor 解析子进程日志后写回 `fns-config.yaml` 的 `last_status` 字段。
