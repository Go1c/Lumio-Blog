import { activeLocale, localePath, type SiteConfig } from '@opennote/core';
import { escHtml, translator } from '@opennote/ui/ssg';

export function unavailableShortLink(config: SiteConfig): string {
  const lang = activeLocale(config)?.html_lang ?? config.site.language ?? 'zh-CN';
  const t = translator(lang);
  return `<!doctype html><html lang="${escHtml(lang)}"><meta charset=utf-8>
<title>${t('shortUnavailable')}</title>
<style>body{font:16px/1.6 system-ui;max-width:480px;margin:80px auto;padding:24px;color:#1a1a1a}h1{margin:0 0 8px}p{color:#666}a{color:#2563eb}</style>
<h1>${t('shortUnavailable')}</h1><p>${t('shortUnavailableReason')}</p><p><a href="${escHtml(localePath(config, '/'))}">← ${t('backHome')}</a></p></html>`;
}

export function passwordChallengeHtml(opts: {
  shortId: string;
  error?: string;
  language?: string;
  invalid?: boolean;
}): string {
  const lang = opts.language ?? 'zh-CN';
  const t = translator(lang);
  const safeId = opts.shortId.replace(/[^a-zA-Z0-9_-]/g, '');
  const error = opts.invalid ? t('wrongPassword') : opts.error;
  const errBlock = error
    ? `<p role="alert" style="color:#c0392b;margin:0 0 12px 0">${escHtml(error)}</p>`
    : '';
  return `<!doctype html><html lang="${escHtml(lang)}"><meta charset=utf-8>
<title>${t('passwordRequired')} · ${safeId}</title>
<meta name="robots" content="noindex,nofollow">
<style>
  body { font: 16px/1.6 system-ui; max-width: 420px; margin: 80px auto; padding: 24px; color: #1a1a1a; }
  h1 { margin: 0 0 8px; font-size: 22px; }
  p { color: #555; }
  form { margin-top: 16px; display: flex; gap: 8px; flex-direction: column; }
  input[type=password] { padding: 10px 12px; font-size: 15px; border: 1px solid #ccc; border-radius: 6px; }
  button { padding: 10px 14px; font-size: 15px; background: #2563eb; color: #fff; border: 0; border-radius: 6px; cursor: pointer; }
  button:hover { background: #1d4ed8; }
</style>
<h1>${t('passwordRequired')}</h1>
<p>${t('passwordPrompt', '<code>/n/' + safeId + '</code>')}</p>
${errBlock}
<form method="POST" action="/n/${safeId}">
  <input type="password" name="password" autocomplete="current-password" autofocus required aria-label="${t('passwordLabel')}" />
  <button type="submit">${t('unlock')}</button>
</form></html>`;
}
