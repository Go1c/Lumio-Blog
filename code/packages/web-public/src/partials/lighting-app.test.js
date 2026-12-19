import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { renderLighting } from '../templates/lighting.ts';

const asset = name => readFileSync(new URL('../../public/lighting/assets/' + name, import.meta.url));
const script = asset('lighting-app.js').toString();
const html = await renderLighting({ site: { url: 'https://blog.lumio.games', language: 'ja' } });
const boot = html.match(/<script id="lumio-lighting-data"[^>]*>(.+?)<\/script>/)[1];
const domains = html.match(/data-domains="([^"]+)"/)[1];

function control(dataset = {}) {
  const listeners = {};
  return {
    dataset,
    addEventListener(name, fn) { listeners[name] = fn; },
    click() { return listeners.click({ preventDefault() {} }); },
    getAttribute(name) { return dataset[name.slice(5)]; },
    setAttribute() {},
    querySelector() { return null; },
    classList: { toggle() {} },
  };
}

function mount(hostname = 'blog.lumio.games') {
  const track = vi.fn(), writeText = vi.fn().mockResolvedValue(undefined);
  // Use the rendered controls, including duplicate exports and all CTA placements.
  const controls = name => Array.from(html.matchAll(new RegExp(' data-' + name + '="([^"]+)"', 'g')),
    match => control({ [name]: match[1] }));
  const downloads = controls('download'), links = controls('dest');
  const thumbs = JSON.parse(boot).presets.map(p => control({ slug: p.slug }));
  const tabs = controls('ptype'), languages = controls('lang');
  const copy = control();
  const video = { ...control(), readyState: 4, paused: false, currentTime: 0, duration: 12, play: async () => {} };
  const ids = { 'lumio-lighting-data': { textContent: boot }, 'stage-video': {}, 'hero-video': video,
    'btn-copy-prompt': copy, 'prompt-pre': {} };
  const groups = { '[data-download]': downloads, 'a[data-dest]': links, '.thumb-btn': thumbs,
    '.prompt-tab': tabs, '.lang-switch__btn': languages };
  const document = {
    documentElement: { style: { setProperty() {} } },
    getElementById: id => ids[id],
    querySelector: () => ({ dataset: { domains } }),
    querySelectorAll: sel => groups[sel] ?? [],
    createElement: () => ({ style: {}, select() {}, remove() {} }),
    body: { appendChild() {} }, execCommand: () => false,
  };
  let frame;
  const window = {
    location: new URL('https://' + hostname + '/lighting/?nowebgl=1'),
    umami: { track }, history: { replaceState() {} }, addEventListener() {},
    requestAnimationFrame(fn) { frame = fn; },
  };
  runInNewContext(script, { window, document, navigator: { clipboard: { writeText } }, URL, URLSearchParams });
  return { track, thumbs, copy, tabs, languages, downloads, links, writeText, window,
    tick(time) { video.currentTime = time; frame(); } };
}

describe('Lighting interactions', () => {
  it('versions the controller with the actual CSS and script content', () => {
    const hash = createHash('sha256').update(asset('lighting.css')).update(asset('lighting-audio.js')).update(script);
    expect(html).toContain('/lighting/assets/lighting-app.js?v=' + hash.digest('hex').slice(0, 10));
  });

  it('ignores boot, autoplay and same-mood clicks, then records selected moods and the copied prompt', async () => {
    const page = mount();
    expect(page.track).not.toHaveBeenCalled();
    page.tick(0);
    page.tick(2.4);
    page.thumbs[2].click();
    expect(page.track).not.toHaveBeenCalled();
    page.thumbs[4].click();
    page.tabs[2].click();
    const copied = page.copy.click();
    page.tick(6);
    page.languages[3].click();
    await copied;
    page.thumbs[0].click();
    expect(page.track.mock.calls).toEqual([
      ['lighting_preset_switch', { preset: 'neon-rain', lang: 'ja' }],
      ['lighting_prompt_copy', { preset: 'neon-rain', prompt_type: 'coding', lang: 'ja' }],
      ['lighting_preset_switch', { preset: 'first-light', lang: 'ko' }],
    ]);
    page.writeText.mockRejectedValueOnce(Error('denied'));
    await page.copy.click();
    expect(page.track).toHaveBeenCalledTimes(3);
  });

  it('counts each card, JSON, ZIP and platform CTA click once', () => {
    const page = mount('blog.lumiogames.cn');
    page.downloads.forEach(el => el.click());
    page.links.forEach(el => el.click());
    expect(page.track.mock.calls).toEqual([
      ...['tuned_card', 'card', 'preset_json', 'card', 'cards_zip_en', 'cards_zip_zh',
        'full_json_en', 'full_json_zh', 'prompts_json'].map(item => ['lighting_download', { item, lang: 'ja' }]),
      ...['platform', 'studio', 'studio', 'studio', 'github', 'platform'].map(dest => ['lighting_studio_click', { dest, lang: 'ja' }]),
    ]);
  });

  it.each(['localhost', '127.0.0.1'])('suppresses all interactions on %s', async host => {
    const page = mount(host);
    page.thumbs[0].click();
    await page.copy.click();
    page.downloads[0].click();
    page.links[0].click();
    expect(page.track).not.toHaveBeenCalled();
  });

  it('keeps the controls usable when analytics is unavailable', async () => {
    const page = mount();
    page.window.umami = undefined;
    page.thumbs[0].click();
    page.window.umami = { track() { throw Error('blocked'); } };
    await page.copy.click();
    expect(page.writeText).toHaveBeenCalledOnce();
  });
});
