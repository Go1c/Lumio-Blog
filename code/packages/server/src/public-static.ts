import { readFile, stat } from 'node:fs/promises';
import { basename, join, resolve, sep } from 'node:path';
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
  if (path === '/lighting' || path === '/lighting/') {
    return '/lighting/index.html';
  }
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

export function requestHostname(c: Context): string {
  return hostname(c.req.header('x-forwarded-host')?.split(',')[0]?.trim()
    || c.req.header('host')
    || new URL(c.req.url).host);
}

export function canonicalWikiOrigin(config: SiteConfig): string | undefined {
  const raw = (config.docs as { url?: string } | undefined)?.url?.trim();
  if (!raw || !/^https?:\/\//i.test(raw) || !URL.canParse(raw)) return undefined;
  return new URL(raw).origin;
}

export function canonicalBlogOrigin(config: SiteConfig): string | undefined {
  const raw = config.site.url?.trim();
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

export function fallbackChinesePrefix(config: SiteConfig): string | undefined {
  if (!config.i18n) return undefined;
  const entries = Object.entries(config.i18n.locales).filter(
    ([, locale]) => !locale.external_origin && Boolean(locale.path_prefix),
  );
  const exactZh = entries.find(([key]) => key === 'zh');
  if (exactZh) return exactZh[1].path_prefix;
  const anyZh = entries.find(([, locale]) => locale.content_lang.toLowerCase().startsWith('zh'));
  return anyZh?.[1].path_prefix;
}

const LEGACY_POST_OR_TAG_RE = /^\/(?:posts\/[^/]+\.(?:html|md)|tags\/.+\.html)$/i;

async function resolveStaticFallbackFile(
  out: string,
  fallbackPrefix: string,
  reqPath: string,
): Promise<string | null> {
  if (!LEGACY_POST_OR_TAG_RE.test(reqPath) || reqPath === '/tags/index.html') return null;
  let decoded: string;
  try {
    decoded = decodeURI(reqPath);
  } catch {
    return null;
  }
  const normalized = rewritePublicRequestPath(decoded);
  if (
    !normalized.startsWith('/') ||
    normalized.includes('\0') ||
    normalized.includes('\\') ||
    /(?:^|\/)\.\.(?:\/|$)/.test(normalized)
  ) {
    return null;
  }
  const zhRoot = resolve(out, fallbackPrefix.replace(/^\/+/, ''));
  const candidate = resolve(zhRoot, normalized.slice(1));
  if (candidate !== zhRoot && !candidate.startsWith(zhRoot + sep)) return null;
  const info = await stat(candidate).catch(() => null);
  return info?.isFile() ? candidate : null;
}

export function registerPublicStatic(app: Hono, out: string, config: SiteConfig): void {
  // 别名知识库域（docs.* / doc.*）统一 301 到唯一规范域（wiki.*），集中抓取预算与外链权重
  app.use('/*', async (c, next) => {
    if (c.req.method === 'GET' || c.req.method === 'HEAD') {
      const host = requestHostname(c);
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
      const host = requestHostname(c);
      if (path === '/sitemap.xml' || path === '/robots.txt') {
        c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
        if (hasSeparateWikiOrigin(config) && isWikiHost(host, config)) {
          return path === '/sitemap.xml' ? '/wiki-sitemap.xml' : '/wiki-robots.txt';
        }
        return path;
      }
      const prefix = activeLocale(localeForPath(config, path))?.path_prefix ?? '';
      const rest = path.slice(prefix.length);
      if (rest === '/llms.txt' || rest === '/llms-full.txt') {
        c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
        if (hasSeparateWikiOrigin(config) && isWikiHost(host, config)) {
          return prefix + (rest === '/llms.txt' ? '/wiki-llms.txt' : '/wiki-llms-full.txt');
        }
        return prefix + rest;
      }
      if (rest === '/feed.xml' || rest === '/rss.xml') {
        c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
        if (hasSeparateWikiOrigin(config) && isWikiHost(host, config)) {
          return prefix + '/docs/feed.xml';
        }
        return prefix + rest;
      }
      if (!rest || rest === '/' || rest === '/index.html') {
        c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
        return prefix + (isWikiHost(host, config) ? '/docs/index.html' : '/index.html');
      }
      return prefix + rewritePublicRequestPath(rest);
    },
  }));

  // 多语站点（如 blog.lumio.games，en 占根路径、原中文文章迁至 /zh/）历史 URL 兜底 301：
  // 仅在 serveStatic 未命中默认语言产物时触发，若日后补齐英文版则自动优先返回 200 英文页。
  app.use('/*', async (c, next) => {
    if (c.req.method === 'GET' || c.req.method === 'HEAD') {
      const host = requestHostname(c);
      const zhPrefix = fallbackChinesePrefix(config);
      const reqPath = c.req.path;
      if (
        zhPrefix &&
        !isWikiHost(host, config) &&
        (activeLocale(localeForPath(config, reqPath))?.path_prefix ?? '') === ''
      ) {
        const matched = await resolveStaticFallbackFile(out, zhPrefix, reqPath);
        if (matched) {
          const url = new URL(c.req.url);
          const origin = canonicalBlogOrigin(config) ?? '';
          c.header('Vary', 'X-Forwarded-Host, Host', { append: true });
          return c.redirect(`${origin}${zhPrefix}${url.pathname}${url.search}`, 301);
        }
      }
    }
    return next();
  });

  app.notFound(async (c) => {
    if (!config.i18n || /^\/(api|admin)(?:\/|$)/.test(c.req.path)) return c.text('404 Not Found', 404);
    const prefix = activeLocale(localeForPath(config, c.req.path))?.path_prefix ?? '';
    try { return c.html(await readFile(join(out, prefix, '404.html'), 'utf8'), 404); }
    catch { return c.text('404 Not Found', 404); }
  });
}
