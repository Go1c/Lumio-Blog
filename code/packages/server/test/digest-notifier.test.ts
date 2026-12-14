import { createHmac } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import Database from 'better-sqlite3';
import { Hono } from 'hono';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NoteRow, SiteConfig } from '@opennote/core';
import { NoteRepo, runMigrations, SubscribersRepo } from '@opennote/db';
import {
  collectDigestItems, dispatchDigest, formatDiscordPayload, formatFeishuPayload, formatQqPayload, formatWecomPayload,
  signUnsubscribeToken, verifyUnsubscribeToken, type Digest,
} from '../src/digest-notifier.js';
import { register as registerSubscribers } from '../src/routes/subscribers.js';
import { AuthService } from '../src/auth.js';
import { buildApp } from '../src/routes.js';
import { EventBus } from '../src/events.js';
import { TokenService } from '../src/tokens.js';

const now = '2026-06-08T12:00:00.000Z';
const recent = '2026-06-08T11:00:00.000Z';
const cutoff = '2026-06-07T12:00:00.000Z';
const old = '2026-05-01T00:00:00.000Z';
const secret = 'subscriber-test-secret';
const hookEnvs = [
  'LUMIO_WECOM_WEBHOOK', 'LUMIO_FEISHU_WEBHOOK', 'LUMIO_QQ_WEBHOOK', 'LUMIO_DISCORD_WEBHOOK',
  'WECOM_WEBHOOK_URL', 'FEISHU_WEBHOOK_URL', 'QQ_WEBHOOK_URL', 'DISCORD_WEBHOOK_URL',
];
let db: Database.Database;
let vault: string;
let config: SiteConfig;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
  for (const key of [
    'RESEND_API_KEY', 'RESEND_FROM', 'RESEND_REPLY_TO', 'DIGEST_REPLY_TO', 'SMTP_REPLY_TO',
    'SMTP_URL', 'SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM', 'SMTP_EHLO_DOMAIN',
    'OPENNOTE_SUBSCRIBERS_SALT', ...hookEnvs,
  ]) vi.stubEnv(key, '');
  db = new Database(':memory:');
  runMigrations(db);
  vault = await mkdtemp(join(tmpdir(), 'lumio-digest-'));
  const docs = { folder: 'Doc', url: 'https://wiki.example/' };
  config = { site: { title: 'Lumio', url: 'https://blog.example/' }, docs,
    author: { name: 'Editor' }, paths: { vault, out: '', db: '' } };
});
afterEach(async () => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  db.close();
  await rm(vault, { recursive: true, force: true });
});

function addNote(slug: string, patch: Partial<NoteRow> = {}) {
  const row: NoteRow = {
    slug, title: slug, source_path: 'Posts/' + slug + '.md', visibility: 'public',
    created_at: old, published_at: recent, updated_at: recent, scheduled_at: null,
    body_html: '', body_text: '', summary: null, cover: null, short_id: null, hash: 'x',
    featured_on_home: 0, rss_includable: 1, searchable: 1, seo_indexable: 1, word_count: 1, reading_minutes: 1,
    ...patch,
  };
  new NoteRepo(db).upsert(row, [], []);
  return row;
}

async function writeSource(row: NoteRow, text: string) {
  const path = join(vault, row.source_path);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text);
}

function localApp() {
  const app = new Hono();
  registerSubscribers(app, { db, ipSalt: secret });
  return app;
}

function jsonPost(body: unknown, headers: Record<string, string> = {}): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) };
}

function enableResend() {
  vi.stubEnv('RESEND_API_KEY', 'test-resend-key');
  vi.stubEnv('RESEND_FROM', 'Lumio <digest@example.test>');
}

describe('signed unsubscribe tokens', () => {
  it('signs the normalized mailbox with HMAC-SHA256 and rejects other addresses, keys and malformed tokens', () => {
    const email = 'reader+wiki@example.test';
    const token = signUnsubscribeToken(' Reader+Wiki@Example.Test ', secret);
    expect(token).toBe(createHmac('sha256', secret).update(email).digest('hex'));
    expect(verifyUnsubscribeToken(email, token, secret)).toBe(true);
    expect(verifyUnsubscribeToken('someone@example.test', token, secret)).toBe(false);
    expect(verifyUnsubscribeToken(email, token, 'different-key')).toBe(false);
    for (const wrong of ['', token.slice(2), token + '0', token + '\n', 'z'.repeat(64), '0'.repeat(64)]) {
      expect(verifyUnsubscribeToken(email, wrong, secret)).toBe(false);
    }
  });
});

describe('digest selection', () => {
  it('uses first publication or creation for posts, the update date for wiki pages and an exclusive 24-hour cutoff', async () => {
    addNote('published', { created_at: old, updated_at: old });
    addNote('created', { published_at: null, created_at: '2026-06-07T09:01:00-04:00' });
    addNote('edited-post', { published_at: old });
    addNote('imported-old-post', { created_at: recent, published_at: old });
    addNote('at-cutoff', { published_at: cutoff });
    addNote('tomorrow', { published_at: '2026-06-09T00:00:00Z' });
    for (const visibility of ['private', 'link-only', 'unlisted'] as const) addNote(visibility, { visibility });
    await writeSource(addNote('guide', { source_path: 'Doc/guide.md', published_at: old }),
      '\uFEFF---\r\nnotify: true # approved\r\nchangelog: >-\r\n  New steps\r\n  for release\r\n---\r\nBody');
    await writeSource(addNote('quiet', { source_path: 'Doc/quiet.md' }), '---\nnotify: false\n---\n');
    await writeSource(addNote('quiet-post'), '---\nnotify: false\n---\n');
    await writeSource(addNote('routine', { source_path: 'Doc/routine.md' }), '# Body\nnotify: true');
    await writeSource(addNote('old-guide', { source_path: 'Doc/old.md', updated_at: old }), '---\nnotify: true\n---');
    await writeSource(addNote('private-guide', { source_path: 'Doc/private.md', visibility: 'private' }), '---\nnotify: true\n---');
    addNote('no-source', { source_path: 'Doc/missing.md' });

    const items = await collectDigestItems(db, config, {});
    expect(items.map((item) => item.slug)).toEqual(['published', 'guide', 'created']);
    expect(items[1]).toMatchObject({ section: 'docs', changelog: 'New steps for release', url: 'https://wiki.example/docs/guide.html' });
    expect(items[0]).toMatchObject({ section: 'posts', url: 'https://blog.example/posts/published.html', timestamp: recent });
    const all = await collectDigestItems(db, config, { since: cutoff, includeAllWikiUpdates: true });
    expect(all.map((item) => item.slug).sort()).toEqual(['created', 'guide', 'no-source', 'published', 'routine']);
    const withoutVault = await collectDigestItems(db, config, { vaultDir: '' });
    expect(withoutVault.filter((item) => item.section === 'docs')).toEqual([]);
    expect(await collectDigestItems(db, config, { since: now })).toEqual([]);
  });

  it('uses custom locale folders and public slugs, includes published locales and falls back to the blog origin', async () => {
    config.docs = { folder: 'Manuals' };
    config.i18n = { default_locale: 'en', locales: {
      en: { label: 'English', content_lang: 'en', html_lang: 'en', og_locale: 'en_US', path_prefix: '' },
      ja: { label: '日本語', content_lang: 'ja', html_lang: 'ja', og_locale: 'ja_JP', path_prefix: '/ja', docs_folder: 'Manual/ja' },
      ko: { label: '한국어', content_lang: 'ko', html_lang: 'ko', og_locale: 'ko_KR', path_prefix: '/ko', external_origin: 'https://other.example' },
    } };
    await writeSource(addNote('ja~intro', { source_path: 'Manual/ja/start.md', url_slug: '入門', lang: 'ja' }), '---\nnotify: true\n---');
    addNote('ja~story', { url_slug: 'release', lang: 'ja' });
    addNote('ko~article', { lang: 'ko' });
    expect(await collectDigestItems(db, config, {})).toMatchObject([
      { slug: '入門', section: 'docs', url: 'https://blog.example/ja/docs/%E5%85%A5%E9%96%80.html' },
      { slug: 'release', section: 'posts', url: 'https://blog.example/ja/posts/release.html' },
    ]);
  });
});

const sample: Digest = { title: 'Lumio Daily Digest', items: [
  { title: 'Launch', section: 'posts', slug: 'launch', url: 'https://blog.example/posts/launch.html', timestamp: now },
  { title: 'Guide', section: 'docs', slug: 'guide', url: 'https://wiki.example/docs/guide.html', changelog: 'Updated export steps', timestamp: now },
] };

describe('native bot payloads', () => {
  it('includes both sections, links, title and changelog in each native envelope', () => {
    const wecom = formatWecomPayload(sample);
    const feishu = formatFeishuPayload(sample);
    const qq = formatQqPayload(sample);
    const discord = formatDiscordPayload(sample);
    expect(wecom.msgtype).toBe('markdown');
    expect(feishu.msg_type).toBe('interactive');
    expect(feishu.card.header.title).toEqual({ tag: 'plain_text', content: sample.title });
    expect(feishu.card.elements).toHaveLength(2);
    expect(qq).toMatchObject({ title: sample.title, items: sample.items });
    expect(discord.content).toBe(sample.title);
    expect(discord.embeds).toHaveLength(2);
    for (const text of [wecom.markdown.content, JSON.stringify(feishu.card), qq.message, JSON.stringify(discord)]) {
      for (const expected of [sample.title, 'Blog posts', 'Wiki updates', ...sample.items.map((i) => i.url), 'Updated export steps']) {
        expect(text).toContain(expected);
      }
    }
  });

  it('keeps large multibyte digests within the WeCom and Discord card limits and reports omitted items', () => {
    const items = Array.from({ length: 120 }, (_, i) => ({ ...sample.items[i % 2]!, title: '发布说明🎮'.repeat(8) }));
    const large = { ...sample, items };
    const markdown = formatWecomPayload(large).markdown.content;
    expect(Buffer.byteLength(markdown)).toBeLessThanOrEqual(4096);
    expect(markdown).toContain('… (+');
    const { embeds } = formatDiscordPayload(large);
    expect(embeds.every((e) => e.description.length <= 4096)).toBe(true);
    expect(embeds.reduce((size, e) => size + e.title.length + e.description.length, 0)).toBeLessThanOrEqual(6000);
  });
});

describe('dispatchDigest', () => {
  it('previews all four payloads and counts the entire active list without contacting any provider', async () => {
    enableResend();
    for (const key of hookEnvs) vi.stubEnv(key, 'https://bot.example/secret');
    const insert = db.prepare('INSERT INTO subscribers (email, subscribed_at) VALUES (?, ?)');
    db.transaction(() => {
      for (let i = 0; i < 2005; i++) insert.run('reader-' + i + '@example.test', old);
    })();
    new SubscribersRepo(db).unsubscribe('reader-7@example.test');
    addNote('release');
    const fetcher = vi.fn<typeof fetch>();
    const result = await dispatchDigest({ db, config, fetchImpl: fetcher }, { dryRun: true });
    expect(Object.keys(result).sort()).toEqual(['items', 'payloads', 'subscriberCount']);
    expect(result.subscriberCount).toBe(2004);
    expect(result.items).toMatchObject([{ slug: 'release' }]);
    expect(Object.keys(result.payloads).sort()).toEqual(['discord', 'feishu', 'qq', 'wecom']);
    expect(JSON.stringify(result)).not.toMatch(/reader-|test-resend-key|bot\.example/);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('delivers individual HTML emails with working signed links and the correct payload to each configured bot', async () => {
    enableResend();
    const envUrls = ['wecom', 'feishu', 'qq', 'discord'].map((channel) => 'https://bot.example/' + channel);
    hookEnvs.forEach((key, i) => vi.stubEnv(key, envUrls[i]!));
    const subs = new SubscribersRepo(db);
    for (const email of ['a+wiki@example.test', 'Mixed@Example.Test', 'mixed@example.test', 'retired@example.test']) subs.subscribe({ email });
    subs.unsubscribe('retired@example.test');
    addNote('story', { title: '<b>News & updates</b>' });
    await writeSource(addNote('intro', { source_path: 'Doc/intro.md' }), '---\nnotify: true\nchangelog: "A <new> guide"\n---');
    const fetcher = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
    const result = await dispatchDigest({ db, config, salt: secret, fetchImpl: fetcher, qqWebhook: 'https://bot.example/custom-qq' },
      { discordWebhook: 'https://bot.example/custom-discord' });
    expect(result).toMatchObject({ ok: true, subscriberCount: 2, email: { sent: 2, failed: 0 } });
    expect(fetcher).toHaveBeenCalledTimes(6);
    const app = localApp();
    const addresses: string[] = [];
    for (const [url, init] of fetcher.mock.calls) {
      expect(init?.method).toBe('POST');
      const payload = JSON.parse(String(init?.body));
      if (url !== 'https://api.resend.com/emails') {
        const destinations = {
          'https://bot.example/wecom': result.payloads.wecom, 'https://bot.example/feishu': result.payloads.feishu,
          'https://bot.example/custom-qq': result.payloads.qq, 'https://bot.example/custom-discord': result.payloads.discord,
        };
        expect(payload).toEqual(destinations[String(url) as keyof typeof destinations]);
        expect(new Headers(init?.headers).has('authorization')).toBe(false);
        continue;
      }
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer test-resend-key');
      expect(new Headers(init?.headers).get('idempotency-key')).toMatch(/^[0-9a-f]{64}$/);
      expect(payload.from).toBe('Lumio <digest@example.test>');
      expect(payload.to).toHaveLength(1);
      const email = String(payload.to[0]);
      addresses.push(email.toLowerCase());
      expect(payload.html).toContain('&lt;b&gt;News &amp; updates&lt;/b&gt;');
      expect(payload.html).toContain('A &lt;new&gt; guide');
      const link = new URL(payload.headers['List-Unsubscribe'].slice(1, -1));
      expect(link.origin + link.pathname).toBe('https://blog.example/api/unsubscribe');
      expect(link.searchParams.get('email')).toBe(email);
      expect(link.searchParams.get('token')).toBe(signUnsubscribeToken(email, secret));
      expect(payload.html).toContain('href="' + link.href.replaceAll('&', '&amp;') + '"');
      expect(payload.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
      expect(payload.headers['Auto-Submitted']).toBe('auto-generated');
      expect(payload.reply_to).toBe('digest@example.test');
      expect(typeof payload.text).toBe('string');
      expect(payload.text).toContain(link.href);
      const confirmation = await app.request(link.href);
      expect(confirmation.status).toBe(200);
      expect(confirmation.headers.get('content-type')).toMatch(/^text\/html/);
      expect(await confirmation.text()).toContain('You have been unsubscribed');
      expect((await app.request(link.href)).status).toBe(200);
    }
    expect(addresses.sort()).toEqual(['a+wiki@example.test', 'mixed@example.test']);
    expect(subs.counts().active).toBe(0);
  });

  it.each(['RESEND_API_KEY', 'RESEND_FROM'])('skips unconfigured email and still sends bots when %s is absent', async (key) => {
    enableResend();
    vi.stubEnv(key, '');
    addNote('new');
    new SubscribersRepo(db).subscribe({ email: 'reader@example.test' });
    const fetcher = vi.fn<typeof fetch>(async () => Response.json({ code: 0 }));
    const result = await dispatchDigest({ db, config, fetchImpl: fetcher }, { feishuWebhook: 'https://bot.example/feishu' });
    expect(result).toMatchObject({ ok: true, email: { skipped: true, reason: 'resend_not_configured' },
      bots: { feishu: { ok: true }, discord: { skipped: true, reason: 'webhook_not_configured' } } });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('sends nothing when the window is empty, even with active subscribers and configured channels', async () => {
    enableResend();
    for (const key of hookEnvs) vi.stubEnv(key, 'https://bot.example/hook');
    new SubscribersRepo(db).subscribe({ email: 'reader@example.test' });
    const fetcher = vi.fn<typeof fetch>();
    const result = await dispatchDigest({ db, config, fetchImpl: fetcher }, {});
    expect(result).toMatchObject({ ok: true, items: [], subscriberCount: 1, email: { skipped: true, reason: 'no_items' },
      bots: { wecom: { skipped: true, reason: 'no_items' } } });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('surfaces transport, HTTP and bot rejection errors while the other recipients and channels complete', async () => {
    enableResend();
    addNote('launch');
    for (const email of ['a@example.test', 'b@example.test']) new SubscribersRepo(db).subscribe({ email });
    const fetcher = vi.fn<typeof fetch>(async (url, init) => {
      if (url === 'https://bot.example/wecom') return Response.json({ errcode: 93000 });
      if (url === 'https://bot.example/discord') throw Error('connection refused');
      if (String(init?.body).includes('"a@example.test"')) return new Response(null, { status: 503 });
      return Response.json({ code: 0 });
    });
    const result = await dispatchDigest({ db, config, fetchImpl: fetcher }, {
      wecomWebhook: 'https://bot.example/wecom', feishuWebhook: 'https://bot.example/feishu', discordWebhook: 'https://bot.example/discord',
    });
    expect(result).toMatchObject({ ok: false, email: { sent: 1, failed: 1 },
      bots: { wecom: { ok: false, status: 200 }, feishu: { ok: true }, discord: { ok: false, status: 0 } } });
  });

  it('reuses the same idempotency key for a rate-limited email and skips recipients who opted out during delivery', async () => {
    enableResend();
    addNote('launch');
    const subs = new SubscribersRepo(db);
    for (const email of ['a@example.test', 'b@example.test']) subs.subscribe({ email });
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '0' } }))
      .mockImplementationOnce(async () => { subs.unsubscribe('b@example.test'); return Response.json({ id: 'mail-id' }); });
    const result = await dispatchDigest({ db, config, fetchImpl: fetcher }, {});
    expect(result).toMatchObject({ ok: true, subscriberCount: 2, email: { sent: 1, failed: 0 } });
    expect(fetcher).toHaveBeenCalledTimes(2);
    const keys = fetcher.mock.calls.map(([, init]) => new Headers(init?.headers).get('idempotency-key'));
    expect(keys[0]).toBeTruthy();
    expect(keys[0]).toBe(keys[1]);
  });

  it('claims each bot delivery once across overlapping runs and retries just the failed destination', async () => {
    addNote('release');
    let start!: () => void;
    const started = new Promise<void>((resolve) => { start = resolve; });
    let finish!: (res: Response) => void;
    const pending = new Promise<Response>((resolve) => { finish = resolve; });
    const fetcher = vi.fn<typeof fetch>(async (url) => {
      if (url === 'https://bot.example/feishu') return Response.json({ code: 19000 });
      start();
      return pending;
    });
    const deps = { db, config, fetchImpl: fetcher };
    const opts = { wecomWebhook: 'https://bot.example/wecom', feishuWebhook: 'https://bot.example/feishu' };
    const first = dispatchDigest(deps, opts);
    await started;
    const concurrent = await dispatchDigest(deps, { wecomWebhook: opts.wecomWebhook });
    expect(concurrent).toMatchObject({ bots: { wecom: { skipped: true, reason: 'in_progress' } } });
    finish(Response.json({ errcode: 0 }));
    expect(await first).toMatchObject({ ok: false, bots: { wecom: { ok: true }, feishu: { ok: false } } });
    fetcher.mockResolvedValueOnce(Response.json({ code: 0 }));
    const retry = await dispatchDigest(deps, opts);
    expect(retry).toMatchObject({ ok: true, bots: { wecom: { skipped: true, reason: 'already_sent' }, feishu: { ok: true } } });
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual([opts.wecomWebhook, opts.feishuWebhook, opts.feishuWebhook]);
  });
});

describe('subscriber routes', () => {
  it('records JSON, form-urlencoded and multipart subscriptions and preserves the legacy JSON unsubscribe route', async () => {
    const app = localApp();
    const subs = new SubscribersRepo(db);
    const multipart = new FormData();
    multipart.set('email', 'multi@example.test');
    multipart.set('source', 'wiki-footer');
    const requests = [
      jsonPost({ email: ' Json@Example.Test ', source: ' wiki ' }),
      { method: 'POST', body: new URLSearchParams({ email: 'form+blog@example.test' }) },
      { method: 'POST', body: multipart },
    ];
    for (const request of requests) {
      const res = await app.request('/api/subscribe', request);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true, already: false });
    }
    expect(subs.getByEmail('json@example.test')).toMatchObject({ source: 'wiki', ip_hash: expect.any(String) });
    expect(subs.getByEmail('form+blog@example.test')?.source).toBe('web');
    expect(subs.getByEmail('multi@example.test')?.source).toBe('wiki-footer');
    expect(await (await app.request('/api/subscribe', jsonPost({ email: 'json@example.test' }))).json()).toEqual({ ok: true, already: true });
    const legacy = await app.request('/api/unsubscribe', jsonPost({ email: ' Json@Example.Test ' }));
    expect(await legacy.json()).toEqual({ ok: true });
    expect(subs.getByEmail('json@example.test')?.unsubscribed_at).toBeTruthy();
  });

  it('rejects malformed subscriptions and signed links without altering the active list', async () => {
    const app = localApp();
    const subs = new SubscribersRepo(db);
    subs.subscribe({ email: 'reader@example.test' });
    for (const request of [
      jsonPost({ email: 42 }), jsonPost({ email: 'one@example.test,two@example.test' }),
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' },
      { method: 'POST', body: new URLSearchParams({ email: 'no-address' }) },
    ]) expect((await app.request('/api/subscribe', request)).status).toBe(400);
    for (const query of ['', 'email=reader@example.test', 'email=reader@example.test&token=bad',
      'email=invalid&token=' + signUnsubscribeToken('invalid', secret),
      'email=reader@example.test&token=' + signUnsubscribeToken('other@example.test', secret)]) {
      expect((await app.request('/api/unsubscribe?' + query)).status).toBe(400);
    }
    expect(subs.counts().active).toBe(1);
  });

  it('supports signed one-click POSTs and uses a persistent installation key when no salt is configured', async () => {
    addNote('launch');
    enableResend();
    const email = 'reader@example.test';
    new SubscribersRepo(db).subscribe({ email });
    const fetcher = vi.fn<typeof fetch>(async () => Response.json({ id: 'email-id' }));
    await dispatchDigest({ db, config, fetchImpl: fetcher }, {});
    const emailBody = JSON.parse(String(fetcher.mock.calls[0]![1]?.body));
    const link = emailBody.headers['List-Unsubscribe'].slice(1, -1);
    const restartedApp = new Hono();
    registerSubscribers(restartedApp, { db });
    expect((await restartedApp.request(link, { method: 'HEAD' })).status).toBe(200);
    expect(new SubscribersRepo(db).counts().active).toBe(1);
    const oneClick = { method: 'POST', body: new URLSearchParams({ 'List-Unsubscribe': 'One-Click' }) };
    expect((await restartedApp.request(link.replace(/token=[0-9a-f]+/, 'token=no'), oneClick)).status).toBe(400);
    expect((await restartedApp.request(link, oneClick)).status).toBe(200);
    expect(new SubscribersRepo(db).counts().active).toBe(0);
  });
});

describe('POST /api/admin/digest/send', () => {
  const path = '/api/admin/digest/send';

  it('requires an owner session or an admin token and previews the actual vault content with either credential', async () => {
    enableResend();
    const app = buildApp({ db, config: { ...config, paths: { ...config.paths, vault: '' } }, vaultDir: vault,
      bus: new EventBus(), triggerSync: async () => {} });
    const fetcher = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetcher);
    const admin = new TokenService(db).create('cron', 'admin', null);
    const scoped = new TokenService(db).create('old reader', 'admin', null);
    db.prepare("UPDATE api_tokens SET scope = 'read' WHERE id = ?").run(scoped.id);
    const session = new AuthService(db).createSession();
    await writeSource(addNote('manual', { source_path: 'Doc/manual.md' }), '---\nnotify: true\n---');
    addNote('routine', { source_path: 'Doc/routine.md' });
    expect((await app.request(path, jsonPost({}))).status).toBe(401);
    expect((await app.request(path, jsonPost({}, { Authorization: 'Bearer ' + scoped.token }))).status).toBe(403);
    for (const headers of [{ Cookie: 'opennote_session=' + session }, { Authorization: 'Bearer ' + admin.token }] as Record<string, string>[]) {
      const res = await app.request(path, jsonPost({ dryRun: true, since: cutoff }, headers));
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ items: [{ slug: 'manual' }], subscriberCount: 0 });
    }
    const all = await app.request(path, jsonPost({ dryRun: true, includeAllWikiUpdates: true }, { Authorization: 'Bearer ' + admin.token }));
    expect((await all.json()).items).toHaveLength(2);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('rejects malformed previews before delivery and reports real sends and upstream errors to cron', async () => {
    vi.stubEnv('DISCORD_WEBHOOK_URL', 'https://bot.example/discord');
    addNote('story');
    const app = buildApp({ db, config, bus: new EventBus(), triggerSync: async () => {} });
    const headers = { Authorization: 'Bearer ' + new TokenService(db).create('cron', 'admin', null).token };
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', fetcher);
    for (const body of [{ dryRun: 'true' }, { since: 'not-a-date' }, { includeAllWikiUpdates: 1 },
      { vaultDir: '/another/vault' }, { discordWebhook: 'https://unconfigured.example' }, null, []]) {
      expect((await app.request(path, jsonPost(body, headers))).status).toBe(400);
    }
    expect((await app.request(path, { method: 'POST', headers, body: '{' })).status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
    const sent = await app.request(path, { method: 'POST', headers });
    expect(sent.status).toBe(200);
    expect(await sent.json()).toMatchObject({ ok: true, email: { skipped: true, reason: 'resend_not_configured' },
      bots: { discord: { ok: true, status: 204 } } });
    addNote('another-release');
    const failed = await app.request(path, jsonPost({ dryRun: false }, headers));
    expect(failed.status).toBe(502);
    expect(await failed.json()).toMatchObject({ ok: false, bots: { discord: { ok: false, status: 503 } } });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
