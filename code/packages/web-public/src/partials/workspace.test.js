import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSearchRequest, highlightParts, mountCodeCopy, resultPath, rewriteWikiHostLinks, sectionOf, subscribeEmail } from '../../public/workspace.js';
import { activeHeadingIndex, mountTreeResizer } from '../../public/wiki.js';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('unified search', () => {
  it('uses section or the published URL, including older locale-prefixed search hits', () => {
    vi.stubGlobal('location', { origin: 'https://blog.example' });
    const legacy = { slug: 'guide', url: '/ja/docs/public-guide.html' };
    expect(sectionOf(legacy)).toBe('docs');
    expect(resultPath(legacy, '/ja')).toBe(legacy.url);
    expect(resultPath({ slug: 'A/B', section: 'docs' }, '/ko')).toBe('/ko/docs/A%2FB.html');
    expect(resultPath({ slug: 'C++', type: 'tag' }, '/ko')).toBe('/ko/tags/C%2B%2B.html');
    expect(resultPath({ slug: 'report', url: '//elsewhere.example/file' }, '')).toBe('/posts/report.html');
    expect(sectionOf({ slug: 'report' })).toBe('posts');
  });

  it('keeps only match spans highlighted and treats special characters and HTML as plain text', () => {
    expect(highlightParts('The C++ and c++ SDK', 'C++', false)).toEqual(['The ', 'C++', ' and ', 'c++', ' SDK']);
    expect(highlightParts('use <mark>rendering</mark> <b>today</b>', 'render', true))
      .toEqual(['use ', 'rendering', ' <b>today</b>']);
    expect(highlightParts('unmatched', '[x]', false)).toEqual(['unmatched']);
  });

  it('debounces the locale-aware request and prevents slow or closed searches from replacing current results', async () => {
    vi.useFakeTimers();
    const publish = vi.fn();
    const requests = [];
    vi.stubGlobal('fetch', vi.fn((url, init) => new Promise(resolve => requests.push({ url, init, resolve }))));
    const search = createSearchRequest(() => new URLSearchParams({ lang: 'ja', prefix: '/ja' }), publish);
    search.update('old');
    await vi.advanceTimersByTimeAsync(180);
    search.update('game');
    search.update('games & tools');
    expect(requests[0].init.signal.aborted).toBe(true);
    await vi.advanceTimersByTimeAsync(180);
    expect(requests).toHaveLength(2);
    expect(requests[1].url).toBe('/api/search?q=games+%26+tools&lang=ja&prefix=%2Fja');
    requests[1].resolve({ ok: true, json: async () => ({ hits: [{ slug: 'new' }] }) });
    await vi.advanceTimersByTimeAsync(0);
    requests[0].resolve({ ok: true, json: async () => ({ hits: [{ slug: 'old' }] }) });
    await vi.advanceTimersByTimeAsync(0);
    expect(publish).toHaveBeenLastCalledWith('', [{ slug: 'new' }]);

    search.update('closed');
    search.cancel();
    await vi.advanceTimersByTimeAsync(200);
    expect(requests).toHaveLength(2);
    search.update('');
    expect(publish).toHaveBeenLastCalledWith('startSearch', []);
  });

  it('distinguishes failed requests from an empty successful search', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true, json: async () => ({ hits: [] }) }));
    const publish = vi.fn();
    const search = createSearchRequest(() => new URLSearchParams(), publish);
    search.update('offline');
    await vi.advanceTimersByTimeAsync(180);
    expect(publish).toHaveBeenLastCalledWith('searchFailed', []);
    search.update('absent');
    await vi.advanceTimersByTimeAsync(180);
    expect(publish).toHaveBeenLastCalledWith('', []);
  });
});

describe('email subscription', () => {
  it('posts the email and source as JSON and confirms only a successful acknowledgement', async () => {
    const send = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, already: true }) })
      .mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true, json: async () => ({ ok: false }) });
    vi.stubGlobal('fetch', send);
    await subscribeEmail('reader@example.com', 'wiki');
    expect(send).toHaveBeenCalledWith('/api/subscribe', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'reader@example.com', source: 'wiki' }),
    });
    await expect(subscribeEmail('reader@example.com', 'modal')).rejects.toThrow();
    await expect(subscribeEmail('reader@example.com', 'blog')).rejects.toThrow();
  });
});

describe('Wiki navigation', () => {
  it('restores the saved width, clamps pointer and keyboard resizing, and resets on double click', () => {
    const key = 'lumio_wiki_left_w';
    const saved = new Map([[key, '365']]);
    vi.stubGlobal('localStorage', { getItem: k => saved.get(k), setItem: (k, v) => saved.set(k, v), removeItem: k => saved.delete(k) });
    const attrs = new Map();
    const handle = Object.assign(new EventTarget(), {
      setPointerCapture: vi.fn(),
      setAttribute: (k, v) => attrs.set(k, String(v)), getAttribute: k => attrs.get(k),
    });
    const root = { style: { setProperty: vi.fn() }, classList: { add: vi.fn(), remove: vi.fn() } };
    mountTreeResizer(root, { querySelector: () => handle, getBoundingClientRect: () => ({ width: 365 }) });
    const fire = (type, props = {}) => handle.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), props));
    expect(root.style.setProperty).toHaveBeenLastCalledWith('--wiki-left-w', '365px');
    fire('pointerdown', { button: 0, pointerId: 4, clientX: 100 });
    fire('pointermove', { pointerId: 5, clientX: 900 });
    expect(attrs.get('aria-valuenow')).toBe('365');
    fire('pointermove', { pointerId: 4, clientX: 900 });
    fire('lostpointercapture');
    expect(saved.get(key)).toBe('500');
    fire('keydown', { key: 'Home' });
    fire('keydown', { key: 'ArrowLeft' });
    expect(saved.get(key)).toBe('220');
    fire('keydown', { key: 'ArrowRight' });
    expect(saved.get(key)).toBe('230');
    fire('dblclick');
    expect(saved.has(key)).toBe(false);
    expect(attrs.get('aria-valuenow')).toBe('306');
  });

  it('tracks the active heading across a long outline and skips missing targets', () => {
    const heading = top => ({ getBoundingClientRect: () => ({ top }) });
    const headings = Array.from({ length: 60 }, (_, i) => heading((i - 38) * 80));
    expect(activeHeadingIndex(headings, 90)).toBe(39);
    expect(activeHeadingIndex([heading(0), null, heading(120)], 90)).toBe(0);
    expect(activeHeadingIndex(headings, 2000)).toBe(59);
  });
});

describe('code block copy button', () => {
  it('wraps prose code blocks with a pinned copy button that copies raw code without trailing newline', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    const makeEl = (tag) => {
      const attrs = new Map();
      const classes = new Set();
      const listeners = new Map();
      const el = {
        tagName: tag.toUpperCase(),
        children: [],
        parentNode: null,
        textContent: '',
        innerHTML: '',
        classList: {
          add: (...c) => c.forEach((x) => classes.add(x)),
          remove: (...c) => c.forEach((x) => classes.delete(x)),
          contains: (x) => classes.has(x),
        },
        set className(v) { classes.clear(); String(v).split(/\s+/).filter(Boolean).forEach((x) => classes.add(x)); },
        get className() { return [...classes].join(' '); },
        setAttribute: (k, v) => attrs.set(k, String(v)),
        getAttribute: (k) => attrs.get(k),
        addEventListener: (ev, fn) => listeners.set(ev, fn),
        click: () => listeners.get('click')?.(),
        appendChild(child) {
          if (child.parentNode) child.parentNode.children = child.parentNode.children.filter((c) => c !== child);
          child.parentNode = el;
          el.children.push(child);
          return child;
        },
        insertBefore(node, ref) {
          const i = el.children.indexOf(ref);
          node.parentNode = el;
          if (i >= 0) el.children.splice(i, 0, node);
          else el.children.push(node);
          return node;
        },
        closest(sel) {
          let cur = el;
          while (cur) {
            if (sel === '.code-wrap' && cur.classList.contains('code-wrap')) return cur;
            cur = cur.parentNode;
          }
          return null;
        },
        querySelector(sel) {
          return el.children.find((c) => c.tagName.toLowerCase() === sel) ?? null;
        },
      };
      return el;
    };

    vi.stubGlobal('document', { createElement: makeEl });
    const container = makeEl('div');
    const pre = makeEl('pre');
    const code = makeEl('code');
    code.textContent = '{\n  "scripts": {}\n}\n';
    pre.appendChild(code);
    const mermaid = makeEl('pre');
    mermaid.className = 'mermaid';
    mermaid.textContent = 'graph TD; A-->B;';
    container.appendChild(pre);
    container.appendChild(mermaid);

    const root = { querySelectorAll: (sel) => (sel === '.hf-prose pre' ? [pre, mermaid] : []) };
    const dict = { copy: '复制', copied: '已复制' };
    const count = mountCodeCopy(root, (k) => dict[k]);
    expect(count).toBe(1);
    expect(mountCodeCopy(root, (k) => dict[k])).toBe(0);

    const wrap = container.children[0];
    expect(wrap.className).toBe('code-wrap');
    const btn = wrap.children[1];
    expect(btn.className).toBe('code-copy');
    expect(btn.getAttribute('aria-label')).toBe('复制');

    await btn.click();
    expect(writeText).toHaveBeenCalledWith('{\n  "scripts": {}\n}');
    expect(btn.classList.contains('is-copied')).toBe(true);
    expect(btn.getAttribute('aria-label')).toBe('已复制');

    await vi.advanceTimersByTimeAsync(1800);
    expect(btn.classList.contains('is-copied')).toBe(false);
    expect(btn.getAttribute('aria-label')).toBe('复制');
  });
});

describe('wiki host navigation rewriting', () => {
  it('rewrites topbar and drawer blog tabs to blogHome on the wiki origin without touching the brand link or wiki tab', () => {
    const brand = { href: 'https://lumiogames.cn/' };
    const wikiTab = { href: '/docs/index.html' };
    const topBlogTab = { href: '/' };
    const drawerBlogTab = { href: '/' };
    const root = {
      querySelectorAll: (sel) => (sel === '[data-nav-tab="blog"]' ? [topBlogTab, drawerBlogTab] : []),
    };
    const script = { dataset: { wikiOrigin: 'https://wiki.lumiogames.cn', blogHome: 'https://blog.lumiogames.cn/' } };

    expect(rewriteWikiHostLinks(root, 'https://blog.lumiogames.cn', script)).toBe(0);
    expect(topBlogTab.href).toBe('/');
    expect(drawerBlogTab.href).toBe('/');

    expect(rewriteWikiHostLinks(root, 'https://wiki.lumiogames.cn', script)).toBe(2);
    expect(topBlogTab.href).toBe('https://blog.lumiogames.cn/');
    expect(drawerBlogTab.href).toBe('https://blog.lumiogames.cn/');
    expect(brand.href).toBe('https://lumiogames.cn/');
    expect(wikiTab.href).toBe('/docs/index.html');
  });
});
