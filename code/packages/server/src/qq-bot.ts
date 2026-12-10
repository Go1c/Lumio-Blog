import { createPrivateKey, createPublicKey, sign as cryptoSign, verify as cryptoVerify, type KeyObject } from 'node:crypto';
import type { Database } from 'better-sqlite3';
import type { Hono } from 'hono';

/** ASN.1 PKCS#8 DER prefix wrapping a raw 32-byte Ed25519 private key seed. */
const ED25519_PKCS8_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');

export interface QqBotGroupRow {
  group_openid: string;
  added_at: string;
  last_event: string | null;
  enabled: number;
}

export interface QqOfficialConfig {
  readonly appId: string;
  readonly clientSecret: string;
  readonly apiOrigin: string;
  readonly envGroupOpenIds: readonly string[];
  readonly allowUrls: boolean;
}

export interface QqOneBotConfig {
  readonly baseUrl: string;
  readonly groupIds: readonly string[];
  readonly token?: string;
}

export function deriveQqEd25519Keys(secret: string): { privateKey: KeyObject; publicKey: KeyObject } {
  let seed = secret;
  while (Buffer.byteLength(seed, 'utf8') < 32) seed += secret;
  const seedBuf = Buffer.from(seed, 'utf8').subarray(0, 32);
  const privateKey = createPrivateKey({
    key: Buffer.concat([ED25519_PKCS8_PREFIX, seedBuf]),
    format: 'der',
    type: 'pkcs8',
  });
  const publicKey = createPublicKey(privateKey);
  return { privateKey, publicKey };
}

/** QQ Open Platform Webhook op=13 callback URL validation signature. */
export function signQqValidation(secret: string, eventTs: string, plainToken: string): string {
  const { privateKey } = deriveQqEd25519Keys(secret);
  const message = Buffer.from(eventTs + plainToken, 'utf8');
  return cryptoSign(null, message, privateKey).toString('hex');
}

/** Verify incoming QQ Open Platform Webhook op=0 Ed25519 signature headers. */
export function verifyQqWebhookSignature(
  secret: string,
  timestamp: string,
  signatureHex: string,
  rawBody: string,
): boolean {
  if (!timestamp || !signatureHex || signatureHex.length !== 128 || /[^0-9a-f]/i.test(signatureHex)) {
    return false;
  }
  try {
    const { publicKey } = deriveQqEd25519Keys(secret);
    const sig = Buffer.from(signatureHex, 'hex');
    const msg = Buffer.from(timestamp + rawBody, 'utf8');
    return cryptoVerify(null, msg, publicKey, sig);
  } catch {
    return false;
  }
}

export function ensureQqBotGroupsTable(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS qq_bot_groups (
      group_openid TEXT PRIMARY KEY,
      added_at TEXT NOT NULL,
      last_event TEXT,
      enabled INTEGER NOT NULL DEFAULT 1
    );
  `);
}

export function upsertQqBotGroup(db: Database, groupOpenId: string, eventName: string): void {
  const clean = groupOpenId.trim();
  if (!clean) return;
  ensureQqBotGroupsTable(db);
  db.prepare(`
    INSERT INTO qq_bot_groups (group_openid, added_at, last_event, enabled)
    VALUES (?, ?, ?, 1)
    ON CONFLICT(group_openid) DO UPDATE SET last_event = excluded.last_event, enabled = 1
  `).run(clean, new Date().toISOString(), eventName);
}

export function disableQqBotGroup(db: Database, groupOpenId: string, eventName: string): void {
  const clean = groupOpenId.trim();
  if (!clean) return;
  ensureQqBotGroupsTable(db);
  db.prepare(`
    UPDATE qq_bot_groups SET enabled = 0, last_event = ? WHERE group_openid = ?
  `).run(eventName, clean);
}

export function deleteQqBotGroup(db: Database, groupOpenId: string): void {
  ensureQqBotGroupsTable(db);
  db.prepare('DELETE FROM qq_bot_groups WHERE group_openid = ?').run(groupOpenId.trim());
}

export function listAllQqBotGroups(db: Database): QqBotGroupRow[] {
  ensureQqBotGroupsTable(db);
  return db
    .prepare<[], QqBotGroupRow>('SELECT group_openid, added_at, last_event, enabled FROM qq_bot_groups ORDER BY added_at DESC')
    .all();
}

export function listEnabledQqBotGroupIds(db: Database, envGroupOpenIds: readonly string[] = []): string[] {
  ensureQqBotGroupsTable(db);
  const rows = db
    .prepare<[], { group_openid: string }>('SELECT group_openid FROM qq_bot_groups WHERE enabled = 1 ORDER BY added_at ASC')
    .all();
  const merged = new Set<string>();
  for (const id of envGroupOpenIds) {
    const clean = id.trim();
    if (clean) merged.add(clean);
  }
  for (const row of rows) {
    if (row.group_openid.trim()) merged.add(row.group_openid.trim());
  }
  return [...merged];
}

export function resolveQqOfficialConfig(env: NodeJS.ProcessEnv = process.env): QqOfficialConfig | null {
  const appId = env.QQ_BOT_APP_ID?.trim();
  const clientSecret = env.QQ_BOT_APP_SECRET?.trim();
  if (!appId || !clientSecret) return null;
  const sandbox = /^(?:1|true|yes)$/i.test(env.QQ_BOT_SANDBOX?.trim() ?? '');
  const allowUrls = /^(?:1|true|yes)$/i.test(env.QQ_BOT_ALLOW_URLS?.trim() ?? '');
  const envGroupOpenIds = (env.QQ_BOT_GROUP_OPENIDS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    appId,
    clientSecret,
    apiOrigin: sandbox ? 'https://sandbox.api.sgroup.qq.com' : 'https://api.sgroup.qq.com',
    envGroupOpenIds,
    allowUrls,
  };
}

export function resolveQqOneBotConfig(env: NodeJS.ProcessEnv = process.env): QqOneBotConfig | null {
  const baseUrl = env.QQ_ONEBOT_URL?.trim().replace(/\/+$/, '');
  const groupIds = (env.QQ_ONEBOT_GROUP_IDS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^\d+$/.test(s));
  if (!baseUrl || !groupIds.length) return null;
  const token = env.QQ_ONEBOT_TOKEN?.trim();
  return token ? { baseUrl, groupIds, token } : { baseUrl, groupIds };
}

/**
 * Strip `https://` / `http://` schemes for QQ Official Bot proactive group messages unless
 * URL whitelisting is explicitly enabled, since Tencent's group anti-spam filter blocks raw URLs.
 */
export function sanitizeQqOfficialMessage(text: string, allowUrls: boolean): string {
  if (allowUrls) return text;
  return text.replace(/https?:\/\//gi, '');
}

const tokenCache = new Map<string, { token: string; expiresAt: number }>();

export function clearQqTokenCache(): void {
  tokenCache.clear();
}

export async function getQqAccessToken(
  cfg: Pick<QqOfficialConfig, 'appId' | 'clientSecret'>,
  fetcher: typeof fetch = fetch,
): Promise<string | null> {
  const cacheKey = `${cfg.appId}:${cfg.clientSecret.slice(0, 6)}`;
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now() + 60_000) {
    return cached.token;
  }
  try {
    const res = await fetcher('https://bots.qq.com/app/getAppAccessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appId: cfg.appId, clientSecret: cfg.clientSecret }),
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { access_token?: string; expires_in?: number | string } | null;
    const token = data?.access_token?.trim();
    if (!token) return null;
    const ttlSec = Math.max(60, Number(data?.expires_in ?? 7200) || 7200);
    tokenCache.set(cacheKey, { token, expiresAt: Date.now() + ttlSec * 1000 });
    return token;
  } catch {
    return null;
  }
}

async function uploadQqGroupImage(
  cfg: QqOfficialConfig,
  token: string,
  groupOpenId: string,
  imageUrl: string,
  fetcher: typeof fetch,
): Promise<string | null> {
  if (!/^https?:\/\//i.test(imageUrl)) return null;
  try {
    const res = await fetcher(`${cfg.apiOrigin}/v2/groups/${encodeURIComponent(groupOpenId)}/files`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `QQBot ${token}`,
      },
      body: JSON.stringify({ file_type: 1, url: imageUrl, srv_send_msg: false }),
      signal: AbortSignal.timeout(10_000),
      redirect: 'error',
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { file_info?: string; code?: number } | null;
    if (typeof data?.code === 'number' && data.code !== 0) return null;
    return data?.file_info?.trim() || null;
  } catch {
    return null;
  }
}

export async function sendQqOfficialMessage(
  db: Database,
  cfg: QqOfficialConfig,
  rawMessage: string,
  fetcher: typeof fetch = fetch,
  opts: { coverUrl?: string } = {},
): Promise<{ ok: boolean; status: number } | { skipped: true; reason: 'no_qq_groups' }> {
  const groups = listEnabledQqBotGroupIds(db, cfg.envGroupOpenIds);
  if (!groups.length) return { skipped: true, reason: 'no_qq_groups' };

  const token = await getQqAccessToken(cfg, fetcher);
  if (!token) return { ok: false, status: 401 };

  const content = sanitizeQqOfficialMessage(rawMessage, cfg.allowUrls).slice(0, 2000);
  const coverUrl = opts.coverUrl?.trim();
  let allOk = true;
  let lastStatus = 200;

  for (const groupOpenId of groups) {
    try {
      let sent = false;
      if (coverUrl) {
        const fileInfo = await uploadQqGroupImage(cfg, token, groupOpenId, coverUrl, fetcher);
        if (fileInfo) {
          const mediaRes = await fetcher(`${cfg.apiOrigin}/v2/groups/${encodeURIComponent(groupOpenId)}/messages`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `QQBot ${token}`,
            },
            body: JSON.stringify({ content, msg_type: 7, media: { file_info: fileInfo } }),
            signal: AbortSignal.timeout(10_000),
            redirect: 'error',
          });
          lastStatus = mediaRes.status;
          const mediaBody = (await mediaRes.json().catch(() => null)) as { code?: number; id?: string } | null;
          if (mediaRes.ok && !(typeof mediaBody?.code === 'number' && mediaBody.code !== 0)) {
            sent = true;
          }
        }
      }

      if (!sent) {
        const res = await fetcher(`${cfg.apiOrigin}/v2/groups/${encodeURIComponent(groupOpenId)}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `QQBot ${token}`,
          },
          body: JSON.stringify({ content, msg_type: 0 }),
          signal: AbortSignal.timeout(8000),
          redirect: 'error',
        });
        lastStatus = res.status;
        const body = (await res.json().catch(() => null)) as { code?: number; id?: string } | null;
        if (!res.ok || (typeof body?.code === 'number' && body.code !== 0)) {
          allOk = false;
        }
      }
    } catch {
      allOk = false;
      lastStatus = 0;
    }
  }

  return { ok: allOk, status: lastStatus };
}

export async function sendQqOneBotMessage(
  cfg: QqOneBotConfig,
  message: string,
  fetcher: typeof fetch = fetch,
): Promise<{ ok: boolean; status: number }> {
  let allOk = true;
  let lastStatus = 200;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (cfg.token) headers.Authorization = `Bearer ${cfg.token}`;

  for (const groupId of cfg.groupIds) {
    try {
      const res = await fetcher(`${cfg.baseUrl}/send_group_msg`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ group_id: Number(groupId), message }),
        signal: AbortSignal.timeout(8000),
        redirect: 'error',
      });
      lastStatus = res.status;
      const ack = (await res.json().catch(() => null)) as { status?: string; retcode?: number } | null;
      const retcode = ack?.retcode ?? 0;
      if (!res.ok || Number(retcode) !== 0 || ack?.status === 'failed') {
        allOk = false;
      }
    } catch {
      allOk = false;
      lastStatus = 0;
    }
  }

  return { ok: allOk, status: lastStatus };
}

export interface QqWebhookDeps {
  db: Database;
  getSecret?: () => string | undefined;
}

/**
 * Register QQ Open Platform Webhook endpoint: `POST /api/webhooks/qq-bot`.
 * - Handles `op=13` callback URL validation via Ed25519 signature.
 * - Verifies `op=0` events and auto-records `group_openid` on `GROUP_ADD_ROBOT`,
 *   `GROUP_DEL_ROBOT`, and `GROUP_AT_MESSAGE_CREATE`.
 */
export function registerQqBotWebhook(app: Hono, deps: QqWebhookDeps): void {
  app.post('/api/webhooks/qq-bot', async (c) => {
    const secret = (deps.getSecret ? deps.getSecret() : process.env.QQ_BOT_APP_SECRET)?.trim();
    if (!secret) {
      return c.json({ error: { code: 'qq_bot_not_configured' } }, 503);
    }

    const rawBody = await c.req.text();
    let payload: { op?: unknown; t?: unknown; d?: Record<string, unknown> };
    try {
      payload = JSON.parse(rawBody) as { op?: unknown; t?: unknown; d?: Record<string, unknown> };
    } catch {
      return c.json({ error: { code: 'invalid_json' } }, 400);
    }

    if (payload.op === 13) {
      const plainToken = typeof payload.d?.plain_token === 'string' ? payload.d.plain_token : '';
      const eventTs = typeof payload.d?.event_ts === 'string' ? payload.d.event_ts : '';
      if (!plainToken || !eventTs) {
        return c.json({ error: { code: 'validation_failed' } }, 400);
      }
      return c.json({
        plain_token: plainToken,
        signature: signQqValidation(secret, eventTs, plainToken),
      });
    }

    if (payload.op === 0) {
      const timestamp = c.req.header('x-signature-timestamp') ?? '';
      const signature = c.req.header('x-signature-ed25519') ?? '';
      if (!verifyQqWebhookSignature(secret, timestamp, signature, rawBody)) {
        return c.json({ error: { code: 'invalid_signature' } }, 401);
      }
      const eventType = typeof payload.t === 'string' ? payload.t : '';
      const d = payload.d ?? {};
      const groupOpenId = typeof d.group_openid === 'string' ? d.group_openid : '';
      if (groupOpenId) {
        if (eventType === 'GROUP_ADD_ROBOT' || eventType === 'GROUP_AT_MESSAGE_CREATE') {
          upsertQqBotGroup(deps.db, groupOpenId, eventType);
        } else if (eventType === 'GROUP_DEL_ROBOT') {
          disableQqBotGroup(deps.db, groupOpenId, eventType);
        }
      }
      return c.json({ op: 12, d: 0 });
    }

    return c.json({ error: { code: 'unsupported_op' } }, 400);
  });
}
