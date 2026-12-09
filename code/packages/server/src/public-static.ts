import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { activeLocale, localeForPath, type SiteConfig } from '@opennote/core';
import type { Context, Hono } from 'hono';
import { serveStatic } from '@hono/node-server/serve-static';

const ARCHIVE_PREFIXES = ['/tags/', '/folders/'] as const;

/**
 * 将 /wiki 与 /docs 的入口和无扩展名路径映射到静态产物。归档路径另需规范化：
 * `renderSite` 按 `decodeURI(encodeURIComponent(name))` 落盘(例如 `游戏开发.html`、`AI Native.html`、
 * `C%2B%2B.html`、`rendering%2Frealtime.html`)。
 *
 * Hono `serveStatic` 传入此钩子前已做过 `tryDecodeURI`,
 * 若外部请求带有未编码的 URI 保留字符(如 `/tags/C++.html`、反代解码后的 `/tags/rendering/realtime.html`)
 * 或小写百分号编码(如 `/tags/rendering%2frealtime.html`),在此统一对齐到落盘文件名。
 */
export function rewritePublicRequestPath(path: string): string {
  const doc = /^\/(?:wiki|docs)(?:\/(.*?))?\/?$/.exec(path);
  if (doc) {
    const slug = doc[1] || 'index';
    return '/docs/' + slug + (basename(slug).includes('.') ? '' : '.html');
  }
  for (const prefix of ARCHIVE_PREFIXES) {
    if (!path.startsWith(prefix) || !path.endsWith('.html')) continue;
    const rawSegment = path.slice(prefix.length, -'.html'.length);
    if (!rawSegment || rawSegment === 'index') return path;
    const normalized = rawSegment
      .replace(/%(?:2[bcf]|3[abdf])/gi, (m) => m.toUpperCase())
      .replace(/[#$&+,/:;=?@]/g, (ch) => encodeURIComponent(ch));
    return prefix + normalized + '.html';
  }
  return path;
}

function hostname(host: string): string {
  const trimmed = host.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) && URL.canParse(trimmed)) {
    return new URL(trimmed).hostname.toLowerCase().replace(/\.$/, '');
  }
  return trimmed.toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
}

function requestHost(c: Context): string {
  return c.req.header('x-forwarded-host')?.split(',')[0]?.trim()
    || c.req.header('host')
    || new URL(c.req.url).host;
}

export function canonicalWikiOrigin(config: SiteConfig): string | undefined {
  const raw = (config.docs as { url?: string } | undefined)?.url?.trim();
  if (!raw || !/^https?:\/\//i.test(raw) || !URL.canParse(raw)) return undefined;
  return new URL(raw).origin;
}

export function hasSeparateWikiOrigin(config: SiteConfig): boolean {
  const wiki = canonicalWikiOrigin(config);
  const siteRaw = config.site.url?.trim();
  if (!wiki || !siteRaw || !/^https?:\/\//i.test(siteRaw) || !URL.canParse(siteRaw)) return false;
  return wiki !== new URL(siteRaw).origin;
}

export function isWikiHost(host: string, config: SiteConfig): boolean {
  const name = hostname(host);
  if (!name) return false;
  const docs = config.docs as { url?: string; hosts?: string[] } | undefined;
  if (docs?.url && hostname(docs.url) === name) return true;
  if (docs?.hosts?.some((entry) => hostname(entry) === name)) return true;
  return (process.env.LUMIO_WIKI_HOSTS ?? '').split(',').some((entry) => hostname(entry) === name);
}

export function isWikiAliasHost(host: string, config: SiteConfig): boolean {
  const canonical = canonicalWikiOrigin(config);
  if (!canonical) return false;
  const name = hostname(host);
  if (!name || name === hostname(canonical)) return false;
  return isWikiHost(host, config);
}

export function registerPublicStatic(app: Hono, out: string, config: SiteConfig): void {
  // 别名知识库域（docs.* / doc.*）统一 301 到唯一规范域（wiki.*），集中抓取预算与外链权重
  app.use('/*', async (c, next) => {
    if (c.req.method === 'GET' || c.req.method === 'HEAD') {
      const host = requestHost(c);
      const canonical = canonicalWikiOrigin(config);
      if (canonical && isWikiAliasHost(host, config)) {
        const url = new URL(c.req.url);
        c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
        return c.redirect(`${canonical}${url.pathname}${url.search}`, 301);
      }
    }
    return next();
  });

  app.use('/*', serveStatic({
    root: out,
    rewriteRequestPath: (path, c) => {
      const host = requestHost(c);
      if (path === '/sitemap.xml' || path === '/robots.txt') {
        c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
        if (hasSeparateWikiOrigin(config) && isWikiHost(host, config)) {
          return path === '/sitemap.xml' ? '/wiki-sitemap.xml' : '/wiki-robots.txt';
        }
        return path;
      }
      const prefix = activeLocale(localeForPath(config, path))?.path_prefix ?? '';
      const rest = path.slice(prefix.length);
      if (!rest || rest === '/' || rest === '/index.html') {
        c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
        return prefix + (isWikiHost(host, config) ? '/docs/index.html' : '/index.html');
      }
      return prefix + rewritePublicRequestPath(rest);
    },
  }));
  app.notFound(async (c) => {
    if (!config.i18n || /^\/(api|admin)(?:\/|$)/.test(c.req.path)) return c.text('404 Not Found', 404);
    const prefix = activeLocale(localeForPath(config, c.req.path))?.path_prefix ?? '';
    try { return c.html(await readFile(join(out, prefix, '404.html'), 'utf8'), 404); }
    catch { return c.text('404 Not Found', 404); }
  });
}
