import { encodedSlug, localePath } from './locales.js';
import type { NoteRow, SiteConfig } from './types.js';

// Match the complete public path before locale fallback or legacy doc redirects.
export function blogPostRedirect(hostname: string, path: string): string | undefined {
  if (hostname === 'blog.lumiogames.cn' &&
      (path === '/posts/last-elevator.html' || path === '/posts/last-elevator')) {
    return 'https://webplayguide.com/zh/guides/last-elevator.html';
  }
  if (hostname !== 'blog.lumio.games') return;
  const match = /^(\/(?:zh|ja|ko))?\/posts\/last-elevator\.html$/.exec(path);
  if (match) return `https://webplayguide.com${match[1] ?? ''}/guides/last-elevator.html`;
}

/** Keep redirected HTML URLs out of discovery feeds without removing source notes or Markdown. */
export function canonicalBlogPosts(posts: NoteRow[], config: SiteConfig): NoteRow[] {
  const { hostname } = new URL(config.site.url);
  return posts.filter(post => !blogPostRedirect(hostname, localePath(config, `/posts/${encodedSlug(post)}.html`)));
}
