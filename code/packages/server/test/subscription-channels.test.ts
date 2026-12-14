import { sign as cryptoSign } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NoteRow, SiteConfig } from '@opennote/core';
import { NoteRepo, runMigrations, SubscribersRepo } from '@opennote/db';
import { buildApp } from '../src/routes.js';
import { EventBus } from '../src/events.js';
import { TokenService } from '../src/tokens.js';
import { dispatchDigest, getDigestChannelStatus, sanitizeHtmlForEmail } from '../src/digest-notifier.js';
import { buildMimePayload, resolveSmtpConfigFromEnv, type SmtpSendFn } from '../src/smtp-client.js';
import { clearQqTokenCache, deriveQqEd25519Keys, verifyQqWebhookSignature } from '../src/qq-bot.js';
import { parseDigestSchedule, startDigestScheduler } from '../src/cron/digest-scheduler.js';

const now = '2026-06-08T10:03:00.000Z'; // 18:03 Asia/Shanghai
const recent = '2026-06-08T09:00:00.000Z';
const old = '2026-05-01T00:00:00.000Z';

const envKeys = [
  'SMTP_URL', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM', 'SMTP_SECURE',
  'SMTP_REPLY_TO', 'SMTP_EHLO_DOMAIN', 'RESEND_REPLY_TO', 'DIGEST_REPLY_TO',
  'RESEND_API_KEY', 'RESEND_FROM',
  'QQ_BOT_APP_ID', 'QQ_BOT_APP_SECRET', 'QQ_BOT_GROUP_OPENIDS', 'QQ_BOT_ALLOW_URLS', 'QQ_BOT_SANDBOX',
  'QQ_ONEBOT_URL', 'QQ_ONEBOT_GROUP_IDS', 'QQ_ONEBOT_TOKEN',
  'LUMIO_WECOM_WEBHOOK', 'LUMIO_FEISHU_WEBHOOK', 'LUMIO_QQ_WEBHOOK', 'LUMIO_DISCORD_WEBHOOK',
  'WECOM_WEBHOOK_URL', 'FEISHU_WEBHOOK_URL', 'QQ_WEBHOOK_URL', 'DISCORD_WEBHOOK_URL',
  'FEISHU_APP_ID', 'FEISHU_APP_SECRET', 'DIGEST_LOCALES',
  'DIGEST_SCHEDULE', 'DIGEST_TZ',
];

let db: Database.Database;
let vault: string;
let config: SiteConfig;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
  clearQqTokenCache();
  for (const key of envKeys) vi.stubEnv(key, '');
  db = new Database(':memory:');
  runMigrations(db);
  vault = await mkdtemp(join(tmpdir(), 'lumio-sub-'));
  config = {
    site: { title: 'Lumio 技术博客', url: 'https://blog.lumiogames.cn', timezone: 'Asia/Shanghai' },
    docs: { folder: 'Doc', url: 'https://wiki.lumiogames.cn' },
    author: { name: 'Lumio' },
    paths: { vault, out: '', db: '' },
  };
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
    slug, title: slug, source_path: `Posts/${slug}.md`, visibility: 'public',
    created_at: old, published_at: recent, updated_at: recent, scheduled_at: null,
    body_html: '', body_text: '', summary: null, cover: null, short_id: null, hash: 'h',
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

describe('Aliyun DirectMail / SMTP digest delivery', () => {
  it('parses discrete SMTP env vars and URL configs and builds RFC-compliant UTF-8 MIME payload', () => {
    const cfg = resolveSmtpConfigFromEnv({
      SMTP_HOST: 'smtpdm.aliyun.com',
      SMTP_PORT: '465',
      SMTP_USER: 'digest@mail.lumiogames.cn',
      SMTP_PASS: 'top-secret',
      SMTP_FROM: 'Lumio 游戏 <digest@mail.lumiogames.cn>',
    });
    expect(cfg).toMatchObject({
      host: 'smtpdm.aliyun.com',
      port: 465,
      security: 'tls',
      fromAddress: 'digest@mail.lumiogames.cn',
    });
    expect(cfg?.fromHeader).toContain('=?UTF-8?B?');
    expect(cfg?.fromHeader).toContain('<digest@mail.lumiogames.cn>');

    const mime = buildMimePayload(cfg!, {
      to: 'reader@qq.com',
      subject: 'Lumio 每日更新',
      text: '纯文本内容',
      html: '<p>HTML 内容</p>',
      headers: {
        'List-Unsubscribe': '<https://blog.lumiogames.cn/api/unsubscribe?email=reader%40qq.com&token=abc>',
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      idempotencyKey: 'k1',
    });
    expect(mime).toContain('Subject: =?UTF-8?B?');
    expect(mime).toContain('List-Unsubscribe: <https://blog.lumiogames.cn/api/unsubscribe');
    expect(mime).toContain('List-Unsubscribe-Post: List-Unsubscribe=One-Click');
    expect(mime).toContain('Auto-Submitted: auto-generated');
    expect(mime).toContain('Reply-To: <digest@mail.lumiogames.cn>');
    expect(mime).toMatch(/^Date: .*\+0000$/m);
    expect(mime).not.toMatch(/^Date: .*GMT$/m);
    expect(mime).toContain('Content-Type: multipart/alternative;');
    expect(mime).toContain('Content-Type: text/plain; charset=UTF-8');
    expect(mime).toContain('Content-Type: text/html; charset=UTF-8');
    expect(mime).toContain('Content-Transfer-Encoding: quoted-printable');
    expect(mime).not.toContain('Content-Transfer-Encoding: base64');

    const urlCfg = resolveSmtpConfigFromEnv({
      SMTP_URL: 'smtps://digest%40mail.lumiogames.cn:p%40ss@smtpdm.aliyun.com:465',
    });
    expect(urlCfg).toMatchObject({
      host: 'smtpdm.aliyun.com',
      port: 465,
      security: 'tls',
      username: 'digest@mail.lumiogames.cn',
      password: 'p@ss',
      fromAddress: 'digest@mail.lumiogames.cn',
    });
  });

  it('delivers digest emails via SMTP when configured (preferring SMTP over Resend)', async () => {
    vi.stubEnv('SMTP_HOST', 'smtpdm.aliyun.com');
    vi.stubEnv('SMTP_PORT', '465');
    vi.stubEnv('SMTP_USER', 'digest@mail.lumiogames.cn');
    vi.stubEnv('SMTP_PASS', 'secret-smtp-pass');
    vi.stubEnv('SMTP_FROM', 'Lumio Games <digest@mail.lumiogames.cn>');
    vi.stubEnv('RESEND_API_KEY', 'unused-resend-key');
    vi.stubEnv('RESEND_FROM', 'unused@example.test');

    new SubscribersRepo(db).subscribe({ email: 'dev@qq.com' });
    addNote('new-post', { title: '阿里云发信实测' });
    const smtpSender = vi.fn<SmtpSendFn>(async () => ({ ok: true, status: 250 }));
    const fetcher = vi.fn<typeof fetch>();

    const result = await dispatchDigest({ db, config, fetchImpl: fetcher, smtpSender }, {});
    expect(result).toMatchObject({ ok: true, email: { sent: 1, failed: 0, provider: 'smtp' } });
    expect(fetcher).not.toHaveBeenCalled();
    expect(smtpSender).toHaveBeenCalledTimes(1);
    const [usedCfg, msg] = smtpSender.mock.calls[0]!;
    expect(usedCfg.host).toBe('smtpdm.aliyun.com');
    expect(msg.to).toBe('dev@qq.com');
    expect(msg.html).toContain('阿里云发信实测');
    expect(msg.text).toContain('取消订阅');
    expect(msg.headers?.['List-Unsubscribe']).toContain('/api/unsubscribe');
    expect(msg.headers?.['Auto-Submitted']).toBe('auto-generated');
    expect(msg.headers?.['Reply-To']).toBe('<digest@mail.lumiogames.cn>');
  });

  it('logs sanitized email failure diagnostics and bot statuses in digest scheduler runs', async () => {
    vi.stubEnv('SMTP_HOST', 'smtpdm.aliyun.com');
    vi.stubEnv('SMTP_PORT', '465');
    vi.stubEnv('SMTP_USER', 'digest@mail.lumiogames.cn');
    vi.stubEnv('SMTP_PASS', 'super-secret-smtp-pass');
    vi.stubEnv('DISCORD_WEBHOOK_URL', 'https://discord.com/api/webhooks/123/secret-token');

    new SubscribersRepo(db).subscribe({ email: 'private-user@gmail.com' });
    addNote('sched-fail-post', { title: '调度排障测试' });

    const smtpSender = vi.fn<SmtpSendFn>(async () => ({
      ok: false,
      status: 554,
      error: 'Reject by content spam',
    }));
    const fetcher = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
    const logs: Array<{ level: string; msg: string; meta?: Record<string, unknown> }> = [];

    let clock = new Date('2026-06-08T09:59:00.000Z');
    const sched = startDigestScheduler({
      db,
      config,
      vaultDir: vault,
      schedule: '18:00',
      timezone: 'Asia/Shanghai',
      now: () => clock,
      fetchImpl: fetcher,
      smtpSender,
      log: (level, msg, meta) => logs.push({ level, msg, ...(meta && { meta }) }),
    });
    sched.stop();
    clock = new Date('2026-06-08T10:03:00.000Z');
    expect(await sched.tick()).toBe(true);

    const entry = logs.find((l) => l.msg === 'digest.schedule.completed');
    expect(entry).toBeDefined();
    expect(entry?.level).toBe('warn');
    expect(entry?.meta).toMatchObject({
      ok: false,
      email: {
        sent: 0,
        failed: 1,
        provider: 'smtp',
        errors: [{ status: 554, reason: 'Reject by content spam' }],
      },
      bots: {
        discord: { ok: true, status: 204 },
      },
    });
    const serialized = JSON.stringify(entry);
    expect(serialized).not.toContain('private-user@gmail.com');
    expect(serialized).not.toContain('super-secret-smtp-pass');
    expect(serialized).not.toContain('secret-token');
  });
});

describe('QQ Official Bot webhook, auto-discovery and proactive delivery', () => {
  const appId = '102030405';
  const appSecret = 'qq-bot-test-secret';

  it('validates op=13 callback challenge and records/disables group_openid on signed op=0 events', async () => {
    vi.stubEnv('QQ_BOT_APP_ID', appId);
    vi.stubEnv('QQ_BOT_APP_SECRET', appSecret);
    const app = buildApp({ db, config, vaultDir: vault, bus: new EventBus(), triggerSync: async () => {} });

    // op=13 callback URL validation
    const challengeRes = await app.request('/api/webhooks/qq-bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op: 13, d: { plain_token: 'abc123token', event_ts: '1700000000' } }),
    });
    expect(challengeRes.status).toBe(200);
    const challengeBody = (await challengeRes.json()) as { plain_token: string; signature: string };
    expect(challengeBody.plain_token).toBe('abc123token');
    expect(verifyQqWebhookSignature(appSecret, '1700000000', challengeBody.signature, 'abc123token')).toBe(true);

    // op=0 forged signature rejected
    const forged = await app.request('/api/webhooks/qq-bot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Signature-Timestamp': '1700000001',
        'X-Signature-Ed25519': '0'.repeat(128),
      },
      body: JSON.stringify({ op: 0, t: 'GROUP_ADD_ROBOT', d: { group_openid: 'FORGED' } }),
    });
    expect(forged.status).toBe(401);

    // op=0 valid GROUP_ADD_ROBOT
    const { privateKey } = deriveQqEd25519Keys(appSecret);
    const ts = '1700000002';
    const addPayload = JSON.stringify({ op: 0, t: 'GROUP_ADD_ROBOT', d: { group_openid: 'GRP_OPENID_01' } });
    const addSig = cryptoSign(null, Buffer.from(ts + addPayload, 'utf8'), privateKey).toString('hex');
    const addRes = await app.request('/api/webhooks/qq-bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Signature-Timestamp': ts, 'X-Signature-Ed25519': addSig },
      body: addPayload,
    });
    expect(addRes.status).toBe(200);
    expect(getDigestChannelStatus(db).qq).toMatchObject({ configured: true, mode: 'official', groupCount: 1 });

    // op=0 valid GROUP_DEL_ROBOT disables the group
    const delPayload = JSON.stringify({ op: 0, t: 'GROUP_DEL_ROBOT', d: { group_openid: 'GRP_OPENID_01' } });
    const delSig = cryptoSign(null, Buffer.from(ts + delPayload, 'utf8'), privateKey).toString('hex');
    const delRes = await app.request('/api/webhooks/qq-bot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Signature-Timestamp': ts, 'X-Signature-Ed25519': delSig },
      body: delPayload,
    });
    expect(delRes.status).toBe(200);
    expect(getDigestChannelStatus(db).qq.groupCount).toBe(0);
  });

  it('fetches QQBot access_token and pushes URL-sanitized proactive message to bound groups', async () => {
    vi.stubEnv('QQ_BOT_APP_ID', appId);
    vi.stubEnv('QQ_BOT_APP_SECRET', appSecret);
    vi.stubEnv('QQ_BOT_GROUP_OPENIDS', 'GRP_ALPHA');
    addNote('qq-launch', { title: 'QQ 机器人打通了' });

    const fetcher = vi.fn<typeof fetch>(async (url) => {
      if (url === 'https://bots.qq.com/app/getAppAccessToken') {
        return Response.json({ access_token: 'tok-xyz', expires_in: 7200 });
      }
      return Response.json({ id: 'msg-1', timestamp: 1700000000 });
    });

    const result = await dispatchDigest({ db, config, fetchImpl: fetcher }, {});
    expect(result).toMatchObject({ ok: true, bots: { qq: { ok: true, status: 200 } } });
    expect(fetcher).toHaveBeenCalledTimes(2);
    const [msgUrl, init] = fetcher.mock.calls[1]!;
    expect(msgUrl).toBe('https://api.sgroup.qq.com/v2/groups/GRP_ALPHA/messages');
    expect(new Headers(init?.headers).get('authorization')).toBe('QQBot tok-xyz');
    const body = JSON.parse(String(init?.body)) as { content: string; msg_type: number };
    expect(body.msg_type).toBe(0);
    expect(body.content).toContain('QQ 机器人打通了');
    expect(body.content).toContain('blog.lumiogames.cn/posts/qq-launch.html');
    expect(body.content).not.toContain('https://');
  });

  it('supports OneBot v11 fallback mode when QQ_ONEBOT_URL is configured', async () => {
    vi.stubEnv('QQ_ONEBOT_URL', 'http://127.0.0.1:3009');
    vi.stubEnv('QQ_ONEBOT_GROUP_IDS', '972220164');
    vi.stubEnv('QQ_ONEBOT_TOKEN', 'onebot-secret');
    addNote('onebot-post', { title: 'OneBot 推送测试' });

    const fetcher = vi.fn<typeof fetch>(async () => Response.json({ status: 'ok', retcode: 0 }));
    const result = await dispatchDigest({ db, config, fetchImpl: fetcher }, {});
    expect(result).toMatchObject({ ok: true, bots: { qq: { ok: true, status: 200 } } });
    const [url, init] = fetcher.mock.calls[0]!;
    expect(url).toBe('http://127.0.0.1:3009/send_group_msg');
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer onebot-secret');
    expect(JSON.parse(String(init?.body))).toMatchObject({ group_id: 972220164 });
  });
});

describe('Daily digest scheduler & admin status API', () => {
  it('parses schedules and dispatches once inside the target Asia/Shanghai window', async () => {
    expect(parseDigestSchedule('08:00', 'Asia/Shanghai')).toMatchObject({ enabled: true, schedule: '08:00', hour: 8, minute: 0 });
    expect(parseDigestSchedule('off', 'Asia/Shanghai')).toMatchObject({ enabled: false, schedule: 'off' });

    vi.stubEnv('FEISHU_WEBHOOK_URL', 'https://open.feishu.cn/open-apis/bot/v2/hook/test');
    await writeSource(addNote('guide', { source_path: 'Doc/guide.md' }), '---\nnotify: true\nchangelog: "实测跑通"\n---');
    const fetcher = vi.fn<typeof fetch>(async () => Response.json({ StatusCode: 0 }));

    // 17:59 Asia/Shanghai (09:59 UTC) -> outside window, should not run
    let clock = new Date('2026-06-08T09:59:00.000Z');
    const sched = startDigestScheduler({
      db, config, vaultDir: vault, schedule: '18:00', timezone: 'Asia/Shanghai',
      now: () => clock, fetchImpl: fetcher, log: () => {},
    });
    sched.stop();
    expect(fetcher).not.toHaveBeenCalled();

    // 18:03 Asia/Shanghai (10:03 UTC) -> inside [18:00, 18:15), runs once
    clock = new Date('2026-06-08T10:03:00.000Z');
    expect(await sched.tick()).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);

    // Subsequent tick same day -> already ran, skipped
    expect(await sched.tick()).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('exposes sanitized channel status and manual QQ group CRUD under admin API', async () => {
    vi.stubEnv('SMTP_HOST', 'smtpdm.aliyun.com');
    vi.stubEnv('SMTP_USER', 'digest@mail.lumiogames.cn');
    vi.stubEnv('SMTP_PASS', 'super-secret-password');
    vi.stubEnv('QQ_BOT_APP_ID', '102030405');
    vi.stubEnv('QQ_BOT_APP_SECRET', 'super-secret-qq');

    const app = buildApp({ db, config, vaultDir: vault, bus: new EventBus(), triggerSync: async () => {} });
    const token = new TokenService(db).create('admin', 'admin', null).token;
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    const stRes = await app.request('/api/admin/digest/status', { headers });
    expect(stRes.status).toBe(200);
    const stText = await stRes.text();
    expect(stText).not.toContain('super-secret-password');
    expect(stText).not.toContain('super-secret-qq');
    const st = JSON.parse(stText);
    expect(st.channels.email).toMatchObject({ configured: true, provider: 'smtp', host: 'smtpdm.aliyun.com:465' });
    expect(st.channels.qq).toMatchObject({ configured: true, mode: 'official', groupCount: 0 });
    expect(st.schedule).toMatchObject({ enabled: true, schedule: '18:00', timezone: 'Asia/Shanghai' });

    const addRes = await app.request('/api/admin/digest/qq-groups', {
      method: 'POST', headers, body: JSON.stringify({ group_openid: 'MANUAL_GRP_1' }),
    });
    expect(addRes.status).toBe(200);
    expect((await addRes.json()).groups).toHaveLength(1);

    const delRes = await app.request('/api/admin/digest/qq-groups/MANUAL_GRP_1', { method: 'DELETE', headers });
    expect(delRes.status).toBe(200);
    expect((await delRes.json()).groups).toHaveLength(0);
  });
});

describe('Rich editorial digest formatting (covers, TL;DR, full email body, Feishu img_key, QQ msg_type=7, locale filter)', () => {
  it('renders hero cover, TL;DR, sanitized full body for short single post, and rich Discord/Feishu/QQ cards', async () => {
    vi.stubEnv('SMTP_HOST', 'smtpdm.aliyun.com');
    vi.stubEnv('SMTP_USER', 'digest@mail.lumiogames.cn');
    vi.stubEnv('SMTP_PASS', 'secret');
    vi.stubEnv('SMTP_FROM', 'Lumio Games <digest@mail.lumiogames.cn>');
    vi.stubEnv('FEISHU_WEBHOOK_URL', 'https://open.feishu.cn/open-apis/bot/v2/hook/test-rich');
    vi.stubEnv('FEISHU_APP_ID', 'cli_test_app');
    vi.stubEnv('FEISHU_APP_SECRET', 'cli_test_secret');
    vi.stubEnv('DISCORD_WEBHOOK_URL', 'https://discord.com/api/webhooks/123/abc');
    vi.stubEnv('QQ_BOT_APP_ID', '1906669403');
    vi.stubEnv('QQ_BOT_APP_SECRET', 'qq-secret-rich');
    vi.stubEnv('QQ_BOT_GROUP_OPENIDS', 'GRP_RICH');

    new SubscribersRepo(db).subscribe({ email: 'reader@qq.com' });
    const row = addNote('nano-banana-3', {
      title: 'Nano Banana 3 实测',
      summary: '实测透明底 UI 切图与 100 美元赠金调用 API。',
      cover: 'https://s3.lumio.games/lumio-blog/cover.jpg',
      reading_minutes: 6,
      body_text: '第一段导语介绍游戏 UI 实测效果。透明底切图、去背景、局部修改都非常稳定。',
      body_html:
        '<p>第一段导语介绍游戏 UI 实测效果。透明底切图、去背景、局部修改都非常稳定。</p>'
        + '<h2>一、透明底切图实测</h2>'
        + '<p>实测结果很好。<img src="/static/demo.png" onerror="alert(1)"></p>'
        + '<script>alert("xss")</script>'
        + '<a href="javascript:alert(2)">bad</a>'
        + '<h2>二、100 美元赠金调用 API</h2><p>可以直接调用。</p>',
    });
    new NoteRepo(db).upsert(row, ['AI', '游戏UI'], []);

    const smtpSender = vi.fn<SmtpSendFn>(async () => ({ ok: true, status: 250 }));
    const fetcher = vi.fn<typeof fetch>(async (url) => {
      const u = String(url);
      if (u === 'https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal') {
        return Response.json({ code: 0, tenant_access_token: 't-feishu' });
      }
      if (u === 'https://s3.lumio.games/lumio-blog/cover.jpg') {
        return new Response(new Uint8Array([0xff, 0xd8, 0xff]), { status: 200, headers: { 'Content-Type': 'image/jpeg' } });
      }
      if (u === 'https://open.feishu.cn/open-apis/im/v1/images') {
        return Response.json({ code: 0, data: { image_key: 'img_v3_cached_key' } });
      }
      if (u === 'https://bots.qq.com/app/getAppAccessToken') {
        return Response.json({ access_token: 'qq-tok', expires_in: 7200 });
      }
      if (u.endsWith('/v2/groups/GRP_RICH/files')) {
        return Response.json({ file_info: 'qq-file-info-123' });
      }
      if (u.endsWith('/v2/groups/GRP_RICH/messages')) {
        return Response.json({ id: 'qq-msg-7' });
      }
      if (u.includes('discord.com')) return new Response(null, { status: 204 });
      return Response.json({ StatusCode: 0 });
    });

    const res = await dispatchDigest({ db, config, fetchImpl: fetcher, smtpSender }, {});
    expect(res.ok).toBe(true);
    expect(res.email).toMatchObject({ sent: 1, failed: 0, provider: 'smtp' });
    expect(res.bots.feishu).toMatchObject({ ok: true });
    expect(res.bots.discord).toMatchObject({ ok: true, status: 204 });
    expect(res.bots.qq).toMatchObject({ ok: true, status: 200 });

    // Email checks: hero cover, TL;DR, full body sanitized, relative img resolved, no XSS
    const [, mail] = smtpSender.mock.calls[0]!;
    expect(mail.subject).toContain('Nano Banana 3 实测');
    expect(mail.html).toContain('https://s3.lumio.games/lumio-blog/cover.jpg');
    expect(mail.html).toContain('实测透明底 UI 切图与 100 美元赠金调用 API');
    expect(mail.html).toContain('https://blog.lumiogames.cn/static/demo.png');
    expect(mail.html).not.toContain('<script');
    expect(mail.html).not.toContain('onerror=');
    expect(mail.html).not.toContain('javascript:');

    // Feishu checks: img_key hero image + TL;DR + CTA button
    const feishuCall = fetcher.mock.calls.find(([u]) => String(u).includes('open.feishu.cn/open-apis/bot/v2/hook'));
    const feishuBody = JSON.parse(String(feishuCall?.[1]?.body)) as { card: { elements: Array<Record<string, unknown>> } };
    expect(feishuBody.card.elements[0]).toMatchObject({ tag: 'img', img_key: 'img_v3_cached_key' });
    expect(JSON.stringify(feishuBody.card)).toContain('实测透明底 UI 切图');
    expect(JSON.stringify(feishuBody.card)).toContain('查看更多详情 ↗');

    // Discord checks: hero cover image + rich TL;DR embed
    const discordCall = fetcher.mock.calls.find(([u]) => String(u).includes('discord.com'));
    const discordBody = JSON.parse(String(discordCall?.[1]?.body)) as { embeds: Array<{ image?: { url: string }; description: string }> };
    expect(discordBody.embeds[0]?.image?.url).toBe('https://s3.lumio.games/lumio-blog/cover.jpg');
    expect(discordBody.embeds[0]?.description).toContain('实测透明底 UI 切图');
    expect(discordBody.embeds[0]?.description).toContain('透明底切图实测');

    // QQ checks: uploaded cover -> sent msg_type 7 with content + media
    const qqMsgCall = fetcher.mock.calls.find(([u]) => String(u).endsWith('/v2/groups/GRP_RICH/messages'));
    const qqBody = JSON.parse(String(qqMsgCall?.[1]?.body)) as { msg_type: number; content: string; media?: { file_info: string } };
    expect(qqBody.msg_type).toBe(7);
    expect(qqBody.media?.file_info).toBe('qq-file-info-123');
    expect(qqBody.content).toContain('实测透明底 UI 切图');
    expect(qqBody.content).not.toContain('https://');
  });

  it('switches to summary + section outline for long emails, filters DIGEST_LOCALES, and sanitizes unsafe HTML', async () => {
    vi.stubEnv('DIGEST_LOCALES', 'en');
    vi.stubEnv('SMTP_HOST', 'smtpdm.aliyun.com');
    vi.stubEnv('SMTP_USER', 'digest@mail.lumiogames.cn');
    vi.stubEnv('SMTP_PASS', 'secret');
    const i18nConfig: SiteConfig = {
      ...config,
      site: { title: 'Lumio Games Tech Blog', url: 'https://blog.lumio.games', language: 'en' },
      i18n: {
        default_locale: 'en',
        locales: {
          en: { label: 'English', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en' },
          zh: { label: '中文', html_lang: 'zh', og_locale: 'zh_CN', path_prefix: '/zh', content_lang: 'zh-CN' },
        },
      },
    };
    new SubscribersRepo(db).subscribe({ email: 'dev@example.test' });
    addNote('en--deep-dive', {
      lang: 'en',
      url_slug: 'deep-dive',
      title: 'Deep Dive Architecture',
      summary: 'Concise English summary for Discord and Email.',
      reading_minutes: 12,
      body_text: 'Long architecture analysis. '.repeat(260),
      body_html:
        '<p>Opening paragraph explaining the real-world scaling bottleneck in detail.</p>'
        + '<h2>Part 1: Storage Engine</h2><p>Details...</p>'
        + '<h2>Part 2: Edge Routing</h2><p>Details...</p>',
    });
    addNote('zh--deep-dive', {
      lang: 'zh-CN',
      url_slug: 'deep-dive',
      title: '中文翻译不应该出现在英文站摘要里',
      summary: '中文摘要',
      body_text: '中文正文内容',
    });

    const smtpSender = vi.fn<SmtpSendFn>(async () => ({ ok: true, status: 250 }));
    const res = await dispatchDigest({ db, config: i18nConfig, smtpSender }, {});
    expect(res.items).toHaveLength(1);
    expect(res.items[0]?.title).toBe('Deep Dive Architecture');
    expect(res.items[0]?.coverUrl).toBe('https://blog.lumio.games/og/en--deep-dive.png');
    const [, mail] = smtpSender.mock.calls[0]!;
    expect(mail.html).toContain('Concise English summary');
    expect(mail.html).toContain('Part 1: Storage Engine');
    expect(mail.html).toContain('Read full article (12 min)');
    expect(mail.html).not.toContain('中文翻译');

    const safe = sanitizeHtmlForEmail('<h2 id="s1">小节标题<a class="heading-anchor" href="#s1">#</a></h2><p onclick="x()">ok</p><iframe src="https://evil"></iframe><img src="data:image/png;base64,abc">', 'https://blog.lumio.games');
    expect(safe).toContain('小节标题');
    expect(safe).not.toContain('heading-anchor');
    expect(safe).not.toContain('>#<');
    expect(safe).toContain('ok');
    expect(safe).not.toContain('onclick');
    expect(safe).not.toContain('iframe');
    expect(safe).not.toContain('data:image');
  });

  it('preserves inline code in excerpts, excludes trailing recommendation headings from highlights, and auto-renders recent recommendations + WeChat MP QR in emails with deduplication', async () => {
    vi.stubEnv('SMTP_HOST', 'smtpdm.aliyun.com');
    vi.stubEnv('SMTP_USER', 'digest@mail.lumiogames.cn');
    vi.stubEnv('SMTP_PASS', 'secret');
    const richConfig: SiteConfig = {
      ...config,
      docs: {
        folder: 'Doc',
        url: 'https://wiki.lumiogames.cn',
        channels: {
          wechat_mp_title: 'Lumio 微信公众号',
          wechat_mp_desc: '新博客同步推送与专题合集，微信扫码关注不错过。',
          wechat_mp_qr: 'https://s3.lumio.games/lumio-blog/brand/wechat-qr.png',
          qq_url: 'https://qm.qq.com/q/PGkXh4tCyQ',
          feishu_url: 'https://applink.feishu.cn/client/chat/example',
          discord_url: 'https://lumio.games/discord',
        },
      },
    };
    new SubscribersRepo(db).subscribe({ email: 'reader@example.test' });

    // Older published posts for automatic "往期推荐"
    addNote('past-post-1', {
      title: 'Bowerbird 游戏美术资产管理实战',
      summary: '本地资产库与 MCP 联调指南。',
      published_at: '2026-06-04T00:00:00.000Z',
      reading_minutes: 5,
    });
    addNote('past-post-2', {
      title: 'LGUI 面向 Agent 的游戏 UI 框架',
      summary: '让 AI 直接写出可维护的游戏界面。',
      published_at: '2026-06-02T00:00:00.000Z',
      reading_minutes: 7,
    });
    // Wiki docs (even 50 newer ones!) should NOT starve or appear in blog recent recommendations
    for (let i = 0; i < 50; i++) {
      addNote(`doc-guide-${i}`, {
        source_path: `Doc/guide-${i}.md`,
        title: `内部知识库指南 ${i}`,
        published_at: '2026-06-07T00:00:00.000Z',
      });
    }

    // Case 1: New post WITHOUT manual recommendations or WeChat QR -> auto-appends both
    addNote('fresh-post', {
      title: 'Nano Banana 3 深度实测',
      summary: '一句话 TLDR。',
      reading_minutes: 6,
      body_text: '今天测了 gemini-nano-banana-3 生图效果非常好。',
      body_html:
        '<p>今天测了最新模型 Nano Banana 3（<code>gemini-nano-banana-3</code>），透明底切图非常干净，可以直接导入游戏引擎使用。</p>'
        + '<h2>一、核心实测效果<a class="heading-anchor" href="#s1">#</a></h2><p>详细内容。</p>'
        + '<h2>往期推荐<a class="heading-anchor" href="#rec">#</a></h2><ul><li>old</li></ul>',
    });

    const smtpSender1 = vi.fn<SmtpSendFn>(async () => ({ ok: true, status: 250 }));
    const res1 = await dispatchDigest({ db, config: richConfig, smtpSender: smtpSender1 }, {});
    expect(res1.items[0]?.excerpt).toContain('gemini-nano-banana-3');
    expect(res1.items[0]?.excerpt).not.toContain('（）');
    expect(res1.items[0]?.highlights).toEqual(['一、核心实测效果']);
    expect(res1.items[0]?.highlights).not.toContain('往期推荐');

    // Because fresh-post had an inline <h2>往期推荐</h2>, auto-recs deduplicate; WeChat QR was NOT inline so QR renders!
    const mail1 = smtpSender1.mock.calls[0]![1];
    expect(mail1.html).not.toContain('📚 往期推荐');
    expect(mail1.html).toContain('https://s3.lumio.games/lumio-blog/brand/wechat-qr.png');
    expect(mail1.html).toContain('Lumio 微信公众号');
    expect(mail1.html).toContain('飞书开发者社区');
    expect(mail1.html).toContain('QQ 交流群 (972220164)');
    expect(mail1.html).toContain('https://wiki.lumiogames.cn/docs/community-and-links.html');
    expect(mail1.html).toContain('https://blog.lumiogames.cn/feed/index.html');
    expect(mail1.html).not.toContain('qm.qq.com');
    expect(mail1.html).not.toContain('applink.feishu.cn');
    expect(mail1.text).not.toContain('qm.qq.com');
    expect(mail1.text).not.toContain('applink.feishu.cn');

    // Even if an article body itself contains qm.qq.com / applink.feishu.cn links, sanitizeHtmlForEmail rewrites them
    const sanitizedShortlinks = sanitizeHtmlForEmail(
      '<p>加入 <a href="https://qm.qq.com/q/PGkXh4tCyQ">QQ群</a> 或 <a href="https://applink.feishu.cn/client/chat/abc">飞书群</a></p>',
      'https://blog.lumiogames.cn',
      'https://wiki.lumiogames.cn/docs/community-and-links.html',
    );
    expect(sanitizedShortlinks).not.toContain('qm.qq.com');
    expect(sanitizedShortlinks).not.toContain('applink.feishu.cn');
    expect(sanitizedShortlinks).toContain('https://wiki.lumiogames.cn/docs/community-and-links.html');

    // Case 2: New post WITHOUT any inline 往期推荐 or QR -> auto-appends BOTH recent recommendations AND WeChat QR
    db.prepare('DELETE FROM notes WHERE slug = ?').run('fresh-post');
    addNote('clean-post', {
      title: '零手写页脚的新博客',
      summary: '验证邮件自动附带往期推荐和公众号二维码。',
      reading_minutes: 4,
      body_text: '这是一篇没有手动写往期推荐的普通博客正文。',
      body_html: '<p>这是一篇没有手动写往期推荐也没有手动贴公众号二维码的普通博客正文。</p><h2>核心架构</h2><p>详情。</p>',
    });

    const smtpSender2 = vi.fn<SmtpSendFn>(async () => ({ ok: true, status: 250 }));
    await dispatchDigest({ db, config: richConfig, smtpSender: smtpSender2 }, {});
    const mail2 = smtpSender2.mock.calls[0]![1];
    expect(mail2.html).toContain('📚 往期推荐');
    expect(mail2.html).toContain('Bowerbird 游戏美术资产管理实战');
    expect(mail2.html).toContain('LGUI 面向 Agent 的游戏 UI 框架');
    expect(mail2.html).not.toContain('内部知识库指南');
    expect(mail2.html).toContain('https://s3.lumio.games/lumio-blog/brand/wechat-qr.png');
    expect(mail2.html).toContain('Lumio 微信公众号');

    // Case 3: Post that ALREADY embeds wechat-qr.png inline -> does NOT duplicate the QR image
    db.prepare('DELETE FROM notes WHERE slug = ?').run('clean-post');
    addNote('post-with-qr', {
      title: '正文已放二维码的文章',
      summary: '验证二维码智能去重。',
      body_text: '正文里已经贴了二维码。',
      body_html: '<p>正文内容很丰富，最后已经手动贴了公众号二维码。</p><p><img src="https://s3.lumio.games/lumio-blog/brand/wechat-qr.png" alt="qr"></p>',
    });

    const smtpSender3 = vi.fn<SmtpSendFn>(async () => ({ ok: true, status: 250 }));
    await dispatchDigest({ db, config: richConfig, smtpSender: smtpSender3 }, {});
    const mail3 = smtpSender3.mock.calls[0]![1];
    const qrMatches = mail3.html.match(/brand\/wechat-qr\.png/g) ?? [];
    expect(qrMatches).toHaveLength(1);
    expect(mail3.html).toContain('📚 往期推荐');
    expect(mail3.html).toContain('加入社区 &amp; 更多订阅方式');
  });
});
