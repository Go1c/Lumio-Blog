import type { Hono } from 'hono';
import type { Database } from 'better-sqlite3';
import { NoteRepo } from '@opennote/db';
import { docsFolderOf, isDocSourcePath, type SiteConfig } from '@opennote/core';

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
 * - /docs、/docs/ → /docs/index.html
 * - /folders/<docsFolder>.html → /docs/index.html(兼容阶段一归档入口)
 * - /posts/<doc-slug>.html → /docs/<doc-slug>.html(兼容阶段一文档链接,零权重流失)
 * - /posts/<doc-slug>.md → /docs/<doc-slug>.md
 */
export function registerPublicRedirects(app: Hono, opts: PublicRedirectOptions = {}): void {
  app.get('/home', (c) => c.redirect('/', 301));
  app.get('/home/', (c) => c.redirect('/', 301));

  app.get('/docs', (c) => c.redirect('/docs/index.html', 301));
  app.get('/docs/', (c) => c.redirect('/docs/index.html', 301));

  app.get('/folders/:file', async (c, next) => {
    const file = c.req.param('file');
    if (file && file.endsWith('.html')) {
      const folder = safeDecode(file.slice(0, -'.html'.length));
      if (folder === docsFolderOf(opts.config)) {
        return c.redirect('/docs/index.html', 301);
      }
    }
    await next();
  });

  if (opts.isDocSlug || opts.db) {
    const noteRepo = opts.db ? new NoteRepo(opts.db) : null;

    app.get('/posts/:file', async (c, next) => {
      const file = c.req.param('file');
      const match = /^(.+)\.(html|md)$/i.exec(file);
      if (match?.[1] && match[2]) {
        const slug = safeDecode(match[1]);
        const ext = match[2].toLowerCase() as 'html' | 'md';
        if (isRedirectableDoc(slug, ext, noteRepo, opts)) {
          return c.redirect(`/docs/${encodeURIComponent(slug)}.${ext}`, 301);
        }
      }
      await next();
    });
  }
}

function isRedirectableDoc(
  slug: string,
  ext: 'html' | 'md',
  noteRepo: NoteRepo | null,
  opts: PublicRedirectOptions,
): boolean {
  if (opts.isDocSlug) return opts.isDocSlug(slug, ext);
  if (!noteRepo) return false;
  const row = noteRepo.getBySlug(slug);
  if (!row || !isDocSourcePath(row.source_path, docsFolderOf(opts.config))) return false;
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
