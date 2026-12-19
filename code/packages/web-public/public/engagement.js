(() => {
  const doc = document, root = doc.documentElement;
  const domains = doc.querySelector('script[data-website-id][data-domains]')?.dataset.domains;
  if (!domains?.split(',').includes(location.hostname)) return;
  const { section, slug } = doc.currentScript.dataset;
  const props = { section, slug, lang: root.lang };
  function track(name, data = props) {
    try { window.umami?.track?.(name, data)?.catch?.(() => {}); } catch {}
  }

  const goals = [[50, 15000], [90, 30000]];
  let start = performance.now(), visible = 0, depth = 0, timer;
  function check() {
    clearTimeout(timer);
    timer = 0;
    if (doc.hidden) return;
    while (goals.length && depth >= goals[0][0]) {
      const [pct, ms] = goals[0];
      const wait = ms - visible - (performance.now() - start);
      if (wait > 0) {
        timer = setTimeout(check, wait);
        return;
      }
      goals.shift();
      track('read_depth_' + pct);
    }
  }
  doc.addEventListener('visibilitychange', () => {
    if (doc.hidden) visible += performance.now() - start;
    else start = performance.now();
    check();
  });
  window.addEventListener('scroll', e => {
    if (!e.isTrusted || doc.hidden || !goals.length) return;
    const range = root.scrollHeight - root.clientHeight;
    if (range <= 0) return;
    depth = Math.max(depth, window.scrollY * 100 / range);
    if (!timer && depth >= goals[0][0]) check();
  }, { passive: true });
  doc.addEventListener('click', e => {
    if (!e.isTrusted || doc.hidden) return;
    if (e.target.closest?.('button.code-copy')) return track('code_prompt_copy');
    const a = e.target.closest?.('a[href]');
    if (!a || !/^https?:$/.test(a.protocol)) return;
    const host = a.hostname;
    if (['lumiogames.cn', 'lumio.games', 'webplayguide.com'].includes(host) ||
        (host === 'github.com' && /^\/LumioGames(\/|$)/i.test(a.pathname))) {
      track('lumio_outbound_click', { ...props, host });
    }
  });
})();
