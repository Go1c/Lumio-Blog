const ARCHIVE_PREFIXES = ['/tags/', '/folders/'] as const;

/**
 * 规范化 `/tags/*.html` 与 `/folders/*.html` 的静态文件查找路径:
 * `renderSite` 按 `decodeURI(encodeURIComponent(name))` 落盘(例如 `游戏开发.html`、`AI Native.html`、
 * `C%2B%2B.html`、`rendering%2Frealtime.html`)。
 *
 * Hono `serveStatic` 传入此钩子前已做过 `tryDecodeURI`,
 * 若外部请求带有未编码的 URI 保留字符(如 `/tags/C++.html`、反代解码后的 `/tags/rendering/realtime.html`)
 * 或小写百分号编码(如 `/tags/rendering%2frealtime.html`),在此统一对齐到落盘文件名。
 */
export function rewritePublicRequestPath(path: string): string {
  for (const prefix of ARCHIVE_PREFIXES) {
    if (!path.startsWith(prefix) || !path.endsWith('.html')) continue;
    const rawSegment = path.slice(prefix.length, -'.html'.length);
    if (!rawSegment || rawSegment === 'index') return path;
    const normalized = rawSegment
      .replace(/%(?:2[bcf]|3[abdf])/gi, (m) => m.toUpperCase())
      .replace(/[#$&+,/:;=?@]/g, (ch) => encodeURIComponent(ch));
    return `${prefix}${normalized}.html`;
  }
  return path;
}
