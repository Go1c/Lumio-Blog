import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { UMAMI_SCRIPT } from '@opennote/ui/ssg';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const script = readFileSync(new URL('../../public/engagement.js', import.meta.url), 'utf8');
const domains = UMAMI_SCRIPT.match(/data-domains="([^"]+)"/)[1];

// Execute the shipped, classic deferred script with the browser clock under test control.
function mount(hostname = 'blog.lumio.games', section = 'blog') {
  const track = vi.fn();
  const listeners = {};
  const addEventListener = (name, fn) => { listeners[name] = fn; };
  const document = {
    hidden: false, addEventListener,
    documentElement: { lang: 'ja', scrollHeight: 1800, clientHeight: 800 },
    currentScript: { dataset: { section, slug: 'guide' } },
    querySelector: () => ({ dataset: { domains } }),
  };
  const window = { addEventListener, umami: { track }, scrollY: 950 };
  runInNewContext(script, { window, document, location: { hostname }, performance, setTimeout, clearTimeout });
  return {
    track, window, document,
    scroll(y, isTrusted = true) { window.scrollY = y; listeners.scroll?.({ isTrusted }); },
    hide(hidden) { document.hidden = hidden; listeners.visibilitychange?.(); },
    copy(isTrusted = true) { listeners.click?.({ isTrusted, target: { closest: sel => sel === 'button.code-copy' ? {} : null } }); },
    click(url, isTrusted = true) { listeners.click?.({ isTrusted, target: { closest: sel => sel === 'a[href]' ? new URL(url) : null } }); },
  };
}

beforeEach(() => { vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'clearTimeout'] }); });
afterEach(() => { vi.useRealTimers(); });

describe('article engagement', () => {
  it('stays under 2 KB and emits nothing on load, at a restored position, or on a non-scrollable page', () => {
    expect(Buffer.byteLength(script)).toBeLessThan(2000);
    const page = mount();
    expect(page.track).not.toHaveBeenCalled();
    page.scroll(1000, false);
    page.click('https://lumio.games/', false);
    page.copy(false);
    vi.advanceTimersByTime(60_000);
    page.hide(true);
    page.hide(false);
    page.document.documentElement.scrollHeight = 800;
    page.scroll(1);
    expect(page.track).not.toHaveBeenCalled();
  });

  it('retains reached depth, counts only visible time and reports each threshold once without another scroll', () => {
    const page = mount();
    page.scroll(900);
    page.scroll(100);
    vi.advanceTimersByTime(10_000);
    page.hide(true);
    vi.advanceTimersByTime(60_000);
    page.hide(false);
    vi.advanceTimersByTime(4999);
    expect(page.track).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    const props = { section: 'blog', slug: 'guide', lang: 'ja' };
    expect(page.track.mock.calls).toEqual([['read_depth_50', props]]);
    page.scroll(990);
    vi.advanceTimersByTime(14_999);
    expect(page.track).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    page.scroll(1000);
    page.hide(true);
    page.hide(false);
    vi.advanceTimersByTime(60_000);
    expect(page.track.mock.calls).toEqual([['read_depth_50', props], ['read_depth_90', props]]);
  });

  it('requires exact scroll thresholds even if the time gates have already passed', () => {
    const page = mount('wiki.lumiogames.cn', 'wiki');
    page.hide(true);
    page.scroll(1000);
    page.hide(false);
    vi.advanceTimersByTime(30_000);
    page.scroll(499);
    expect(page.track).not.toHaveBeenCalled();
    page.scroll(500);
    page.scroll(899);
    expect(page.track).toHaveBeenCalledTimes(1);
    page.scroll(900);
    const props = { section: 'wiki', slug: 'guide', lang: 'ja' };
    expect(page.track.mock.calls).toEqual([['read_depth_50', props], ['read_depth_90', props]]);
  });

  it('only records code copy buttons and the specified outbound hosts and GitHub organization', () => {
    const page = mount('wiki.lumio.games', 'wiki');
    for (const url of ['https://wiki.lumio.games/docs/faq.html', 'https://lumio.games.example/',
      'https://github.com/Other', 'https://github.com/LumioGamesFake', 'ftp://lumio.games/x']) page.click(url);
    expect(page.track).not.toHaveBeenCalled();
    page.copy();
    const props = { section: 'wiki', slug: 'guide', lang: 'ja' };
    expect(page.track.mock.calls).toEqual([['code_prompt_copy', props]]);
    for (const url of ['https://lumio.games/studio/?ref=private', 'https://lumiogames.cn/',
      'https://webplayguide.com/guides/last-elevator.html', 'https://github.com/LumioGames/LGUI']) {
      page.click(url);
      expect(page.track).toHaveBeenLastCalledWith('lumio_outbound_click', { ...props, host: new URL(url).hostname });
    }
    expect(page.track).toHaveBeenCalledTimes(5);
  });

  it.each(['127.0.0.1', 'localhost', 'preview.lumio.games'])('blocks %s even with a tracker present', hostname => {
    const page = mount(hostname);
    page.scroll(1000);
    vi.advanceTimersByTime(60_000);
    page.copy();
    page.click('https://lumio.games/');
    expect(page.track).not.toHaveBeenCalled();
  });

  it('tolerates missing, throwing and rejecting trackers', () => {
    const page = mount();
    page.window.umami = undefined;
    page.copy();
    page.window.umami = { track: () => { throw Error('blocked'); } };
    page.copy();
    page.window.umami = { track: () => Promise.reject(Error('offline')) };
    page.copy();
  });
});
