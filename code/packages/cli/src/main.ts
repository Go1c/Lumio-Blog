#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { importFeishuDirectory, reportFilename } from './feishu-import.js';

const [cmd, ...args] = process.argv.slice(process.argv[2] === '--' ? 3 : 2);

function log(msg: string): void {
  console.log(`[opennote] ${msg}`);
}

function resolveCfgPaths(cfgPath: string, p: string): string {
  return p.startsWith('/') ? p : resolve(dirname(resolve(cfgPath)), p);
}

async function init(): Promise<void> {
  const dir = resolve(args[0] ?? './my-vault');
  await mkdir(dir, { recursive: true });
  await mkdir(`${dir}/posts`, { recursive: true });

  await writeFile(
    `${dir}/config.yaml`,
    `site:
  title: My OpenNote
  url: http://localhost:3000
  description: A self-hosted notes blog
  language: zh-CN
author:
  name: Anonymous
paths:
  vault: ./posts
  out: ./.opennote/public
  db: ./.opennote/index.db
`,
  );

  await writeFile(
    `${dir}/posts/hello.md`,
    `---
title: Hello, OpenNote
visibility: public
tags: [meta]
---

# 你好，OpenNote

这是你 vault 里的第一篇笔记。

- 改 frontmatter 里的 \`visibility\` 控制谁能看到
- 用 \`[[wikilink]]\` 链接到其他笔记
- 保存后前台自动重建

试试 \`opennote serve\` 启动本地预览。
`,
  );

  await writeFile(
    `${dir}/posts/private-note.md`,
    `---
title: 一篇私密笔记
visibility: private
---

只有登录后台的你能看到这一篇。
`,
  );

  log(`✓ 初始化完成 → ${dir}`);
  log(`下一步：cd ${dir} && OPENNOTE_PASSWORD=secret OPENNOTE_CONFIG=./config.yaml opennote serve`);
}

async function syncOnce(): Promise<void> {
  const [{ openDb }, { syncAll }, { renderSite }, { loadConfig }] = await Promise.all([
    import('@opennote/db'), import('@opennote/sync'), import('@opennote/web-public'), import('@opennote/server'),
  ]);
  const cfgPath = process.env.OPENNOTE_CONFIG ?? './config.yaml';
  const config = await loadConfig(cfgPath);
  const dbPath = resolveCfgPaths(cfgPath, config.paths.db);
  const out = resolveCfgPaths(cfgPath, config.paths.out);
  const vault = resolveCfgPaths(cfgPath, config.paths.vault);
  await mkdir(dirname(dbPath), { recursive: true });
  await mkdir(out, { recursive: true });
  const db = openDb(dbPath);
  const stats = await syncAll({
    config,
    vault,
    db,
    out,
    onLog: (level, msg, meta) =>
      console.log(JSON.stringify({ level, event: msg, ...(meta as object | undefined) })),
  });
  await renderSite({ db, out, config: { ...config, paths: { ...config.paths, vault } } });
  log(`同步完成 → +${stats.added} ~${stats.modified} -${stats.removed} (${stats.duration_ms}ms)`);
}

const feishuUsage = `opennote import-feishu --input <feishu-export-dir> --out <vault-doc-dir> [--catalog <catalog.json>] [--strict]

Each .xml becomes <slug>.md in its original folder unless targetPath overrides it.
The optional catalog defaults to <input>/catalog.json. Key it by document ID
(or XML filename stem for unwrapped exports), for example
  {"docToken":{"slug":"welcome","title":"Welcome","targetPath":"start/welcome.md","doc_order":1}}
Entries also accept doc_status and doc_parent. Downloaded images and whiteboard
previews can be referenced by local path or by a unique token/ID filename stem.

  --attachments-dir <dir>         Store SHA-256 files here (default <out>/_attachments)
  --strip-promo-header <text/xml> Remove a matching leading block
  --strict                       Fail before writing on missing cites or media

The migration report is written to <out>/${reportFilename}.`;

async function importFeishu(): Promise<void> {
  const { values } = parseArgs({ args, options: {
    input: { type: 'string' }, out: { type: 'string' }, catalog: { type: 'string' },
    strict: { type: 'boolean' }, 'attachments-dir': { type: 'string' },
    'strip-promo-header': { type: 'string' }, help: { type: 'boolean', short: 'h' },
  } });
  if (values.help) {
    console.log(feishuUsage);
    return;
  }
  if (!values.input || !values.out) throw new Error(feishuUsage);
  const report = await importFeishuDirectory({
    inputDir: values.input, outDir: values.out, strict: values.strict ?? false,
    ...(values.catalog && { catalogPath: values.catalog }),
    ...(values['attachments-dir'] && { attachmentsDir: values['attachments-dir'] }),
    ...(values['strip-promo-header'] && { stripPromoHeader: values['strip-promo-header'] }),
  });
  for (const warning of report.warnings) console.warn(`[opennote] ${warning.page}: ${warning.message}`);
  const unit = report.localizedAssets === 1 ? 'asset' : 'assets';
  log(`Converted ${report.converted}/${report.pages} pages, localized ${report.localizedAssets} ${unit}. Report: ${join(values.out, reportFilename)}`);
}

/**
 * serve 直接 spawn `tsx server/src/main.ts`。
 * 这样 cli 不依赖 server 内部如何启动；只要它在同一个 monorepo。
 */
async function serve(): Promise<void> {
  const here = dirname(fileURLToPath(import.meta.url));
  // dev: cli/src/main.ts → ../../server/src/main.ts
  // prod: cli/dist/main.js → ../../server/dist/main.js
  const candidates = [
    resolve(here, '../../server/src/main.ts'),
    resolve(here, '../../server/dist/main.js'),
    resolve(here, '../server/src/main.ts'),
    resolve(here, '../server/dist/main.js'),
  ];
  const { existsSync } = await import('node:fs');
  const target = candidates.find((p) => existsSync(p));
  if (!target) {
    throw new Error(
      'cannot locate server entry. set OPENNOTE_SERVER_ENTRY or build the server package.',
    );
  }
  const isTs = target.endsWith('.ts');
  const runner = isTs ? 'tsx' : process.execPath;
  const argv = isTs ? [target] : [target];
  const child = spawn(runner, argv, { stdio: 'inherit', env: process.env });
  child.on('exit', (code) => process.exit(code ?? 0));
}

async function main(): Promise<void> {
  switch (cmd) {
    case 'init':
      return init();
    case 'sync':
      return syncOnce();
    case 'import-feishu':
      return importFeishu();
    case 'serve':
      return serve();
    case 'version':
    case '--version':
    case '-v':
      console.log('opennote v0.5.0');
      return;
    default:
      console.log(`opennote v0.5

usage:
  opennote init [dir]      新建 vault
  opennote sync            一次性同步（不起 server）
  opennote import-feishu --input <export-dir> --out <vault-doc-dir> [--catalog <catalog.json>] [--strict]
  opennote serve           起本地 server（含 watcher）
  opennote version

env:
  OPENNOTE_CONFIG          config.yaml 路径（默认 ./config.yaml）
  OPENNOTE_PASSWORD        登录密码（serve 时必需）
  PORT                     server 端口（默认 3000）
`);
  }
}

main().catch((e) => {
  console.error(`[opennote] error: ${(e as Error).message}`);
  process.exit(1);
});
