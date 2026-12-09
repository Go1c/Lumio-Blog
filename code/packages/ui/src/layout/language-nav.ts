import type { SiteConfig } from '@opennote/core';
import { translator, scriptValue } from '../i18n.js';
import { escHtml } from './public-layout.js';

const GLOBE_SVG = '<svg class="language-menu__globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/></svg>';
const CHECK_SVG = '<svg class="language-menu__check" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>';

export function languageNavigation(config: SiteConfig, urls: Record<string, string>, canonical: string) {
  const result = { alternates: '', switcher: '', head: '', banner: '' };
  const i18n = config.i18n;
  if (!i18n) return result;
  const key = config.activeLocale ?? i18n.default_locale;
  const entries = Object.entries(i18n.locales);
  const msg = translator(config.site.language);
  const preferred = entries.find(([, cfg]) => cfg.x_default)?.[0] ?? 'en';
  const notePage = /\/(posts|docs)\/[^/]+\.html$/.test(canonical) && !canonical.endsWith('/docs/index.html');
  const fallback = (notePage ? urls.en : undefined) ?? urls[preferred] ?? canonical;
  const link = (lang: string, url: string) =>
    `<link rel="alternate" hreflang="${escHtml(lang)}" href="${escHtml(url)}">`;
  const verified = entries.filter(([id]) => urls[id]);
  if (verified.length) result.alternates = [...verified.map(([id, cfg]) => link(cfg.hreflang ?? id, urls[id]!)), link('x-default', fallback)].join('\n  ');
  const visibleEntries = entries.filter(([id, cfg]) => id === key || cfg.show_in_switcher !== false);
  if (visibleEntries.length < 2) return result;

  const activeCfg = i18n.locales[key]!;
  const label = escHtml(`${msg('language')}: ${activeCfg.label}`);
  result.switcher = `<details class="language-menu"><summary aria-label="${label}" title="${label}">${GLOBE_SVG}</summary>
    <ul>${visibleEntries.map(([id, cfg]) => {
      const url = urls[id] ?? (cfg.external_origin ?? config.site.url).replace(/\/+$/, '') + cfg.path_prefix + '/';
      const active = id === key;
      return `<li><a data-language="${escHtml(id)}" lang="${escHtml(cfg.html_lang)}" href="${escHtml(url)}"${active ? ' aria-current="true"' : ''}><span>${escHtml(cfg.label)}</span>${active ? CHECK_SVG : ''}</a></li>`;
    }).join('')}</ul></details>`;

  const local = entries.filter(([, cfg]) => !cfg.external_origin);
  const mode = i18n.browser_redirect ?? (local.length > 1 ? 'auto' : 'off');
  if (mode === 'off' || local.length < 2) return result;
  const targets = Object.fromEntries(local.filter(([id]) => urls[id]).map(([id]) => [id, urls[id]]));
  if (!Object.keys(targets).length) return result;
  const languages = Object.fromEntries(local.map(([id, cfg]) => [id, cfg.html_lang]));
  if (mode === 'banner') {
    result.banner = `<aside class="language-banner" data-language-banner hidden><a></a> <button type="button" aria-label="${escHtml(msg('dismiss'))}">×</button></aside>`;
  }
  const suggestions = mode === 'banner' ? Object.fromEntries(local.map(([id, cfg]) =>
    [id, translator(cfg.html_lang)('suggestLanguage', cfg.label)])) : {};
  result.head = `<script>(function(current,langs,urls,mode,labels){
    if (/bot|crawler|spider|slurp|bingpreview|yeti|daum|google-inspectiontool|googleother|chatgpt-user|claude-user|perplexity-user|discordbot|twitterbot|facebookexternalhit|slackbot|whatsapp|telegrambot|gptbot|claudebot|perplexitybot/i.test(navigator.userAgent)) return;
    try { if(localStorage.getItem('lumio_blog_lang')) return; } catch(e) {}
    var keys=Object.keys(langs), preferences=navigator.languages || [navigator.language], match;
    for(var pref of preferences) {
      var tag=pref.toLowerCase(), base=tag.split('-')[0];
      match=keys.find(k=>k.toLowerCase()===tag) || keys.find(k=>langs[k].toLowerCase()===tag)
        || keys.find(k=>k.toLowerCase()===base) || keys.find(k=>langs[k].toLowerCase().split('-')[0]===base);
      if(match) break;
    }
    if(!match || match===current || !urls[match]) return;
    var target=new URL(urls[match],location.href);
    if(target.origin!==location.origin || target.pathname===location.pathname) return;
    if(mode==='auto') { location.replace(target.href + location.search + location.hash); return; }
    document.addEventListener('DOMContentLoaded',function(){
      var bar=document.querySelector('[data-language-banner]'), a=bar.querySelector('a');
      a.href=target.href; a.dataset.language=match; a.textContent=labels[match]; bar.hidden=false;
      bar.querySelector('button').onclick=function(){ bar.hidden=true; try{localStorage.setItem('lumio_blog_lang',current);}catch(e){} };
    });
  })(${scriptValue(key)},${scriptValue(languages)},${scriptValue(targets)},${scriptValue(mode)},${scriptValue(suggestions)});</script>`;
  return result;
}
