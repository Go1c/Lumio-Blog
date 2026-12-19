import type { Hono } from 'hono';
import type { Database } from 'better-sqlite3';
import { NoteRepo } from '@opennote/db';
import { activeLocale, blogPostRedirect, docsFolderOf, isDocSourcePath, localeForPath, localeSourcePath, type SiteConfig } from '@opennote/core';
import { requestHostname } from './public-static.js';

export interface PublicRedirectOptions {
  /** 可选 SQLite 数据库,动态反查 Doc/ 命名空间下的笔记 slug(零迁移) */
  db?: Database;
  /** 可选站点配置(按引用读取 docs.folder,支持运行时重载) */
  config?: SiteConfig;
  /** 可选自定义判断函数,便于测试或外部注入 doc slug 判定 */
  isDocSlug?: (slug: string, ext: 'html' | 'md') => boolean;
}

/**
 * 公开 301 跳转:
 * - /home、/home/ → /
 * - /folders/<docsFolder>.html → /docs/index.html(兼容阶段一归档入口)
 * - /posts/<doc-slug>.html → /docs/<doc-slug>.html(兼容阶段一文档链接,零权重流失)
 * - /posts/<doc-slug>.md → /docs/<doc-slug>.md
 */
export function registerPublicRedirects(app: Hono, opts: PublicRedirectOptions = {}): void {
  const repo = opts.db ? new NoteRepo(opts.db) : null;
  app.use('*', async (c, next) => {
    if (c.req.method !== 'GET' && c.req.method !== 'HEAD') return next();
    const target = blogPostRedirect(requestHostname(c), c.req.path);
    if (target) {
      c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
      return c.redirect(target, 301);
    }
    const config = opts.config && localeForPath(opts.config, c.req.path);
    const prefix = activeLocale(config)?.path_prefix ?? '';
    const path = c.req.path.slice(prefix.length);
    const docs = prefix + '/docs/index.html';
    if (path === '/home' || path === '/home/') return c.redirect(prefix + '/', 301);
    const folder = /^\/folders\/(.+)\.html$/.exec(path)?.[1];
    if (folder && safeDecode(folder) === localeSourcePath(docsFolderOf(config), config)) return c.redirect(docs, 301);
    const post = /^\/posts\/([^/]+)\.(html|md)$/i.exec(path);
    if (post?.[1]) {
      const slug = safeDecode(post[1]);
      const ext = post[2]!.toLowerCase() as 'html' | 'md';
      if (isRedirectableDoc(slug, ext, repo, opts, config)) {
        return c.redirect(prefix + '/docs/' + encodeURIComponent(slug) + '.' + ext, 301);
      }
    }
    return next();
  });
}

function isRedirectableDoc(
  slug: string,
  ext: 'html' | 'md',
  noteRepo: NoteRepo | null,
  opts: PublicRedirectOptions,
  config?: SiteConfig,
): boolean {
  if (opts.isDocSlug) return opts.isDocSlug(slug, ext);
  if (!noteRepo) return false;
  const locale = activeLocale(config);
  const row = locale ? noteRepo.getByPublicSlug(slug, locale.content_lang) : noteRepo.getBySlug(slug);
  if (!row || !isDocSourcePath(row.source_path, docsFolderOf(config))) return false;
  if (ext === 'md') {
    return (
      row.visibility === 'public' &&
      (row.seo_indexable ?? 1) === 1 &&
      (row.kind ?? 'markdown') === 'markdown'
    );
  }
  return row.visibility !== 'private';
}

function safeDecode(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
