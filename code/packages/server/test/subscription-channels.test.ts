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
import { dispatchDigest, getDigestChannelStatus } from '../src/digest-notifier.js';
import { buildMimePayload, resolveSmtpConfigFromEnv, type SmtpSendFn } from '../src/smtp-client.js';
import { clearQqTokenCache, deriveQqEd25519Keys, verifyQqWebhookSignature } from '../src/qq-bot.js';
import { parseDigestSchedule, startDigestScheduler } from '../src/cron/digest-scheduler.js';

const now = '2026-06-08T10:03:00.000Z'; // 18:03 Asia/Shanghai
const recent = '2026-06-08T09:00:00.000Z';
const old = '2026-05-01T00:00:00.000Z';

const envKeys = [
  'SMTP_URL', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM', 'SMTP_SECURE',
  'RESEND_API_KEY', 'RESEND_FROM',
  'QQ_BOT_APP_ID', 'QQ_BOT_APP_SECRET', 'QQ_BOT_GROUP_OPENIDS', 'QQ_BOT_ALLOW_URLS', 'QQ_BOT_SANDBOX',
  'QQ_ONEBOT_URL', 'QQ_ONEBOT_GROUP_IDS', 'QQ_ONEBOT_TOKEN',
  'LUMIO_WECOM_WEBHOOK', 'LUMIO_FEISHU_WEBHOOK', 'LUMIO_QQ_WEBHOOK', 'LUMIO_DISCORD_WEBHOOK',
  'WECOM_WEBHOOK_URL', 'FEISHU_WEBHOOK_URL', 'QQ_WEBHOOK_URL', 'DISCORD_WEBHOOK_URL',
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
    expect(mime).toContain('Content-Type: multipart/alternative;');
    expect(mime).toContain('Content-Type: text/plain; charset=UTF-8');
    expect(mime).toContain('Content-Type: text/html; charset=UTF-8');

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
