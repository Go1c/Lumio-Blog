import { createHash } from 'node:crypto';
import { Hono, type Context, type MiddlewareHandler, type Next } from 'hono';
import type { Database } from 'better-sqlite3';
import { SubscribersRepo } from '@opennote/db';
import { AuthService, getSessionToken } from '../auth.js';
import { TokenService, requireToken } from '../tokens.js';
import { AuditLog } from '../audit.js';
import { isSubscriberEmail, subscriberSalt, verifyUnsubscribeToken } from '../digest-notifier.js';

export interface SubscribersDeps {
  db: Database;
  ipSalt?: string;
}

export function register(app: Hono, deps: SubscribersDeps): void {
  const repo = new SubscribersRepo(deps.db);
  const auth = new AuthService(deps.db);
  const tokens = new TokenService(deps.db);
  const audit = new AuditLog(deps.db);
  let salt: string | undefined;
  const getSalt = () => salt ??= subscriberSalt(deps.db, deps.ipSalt);
  const limiter = new RateLimiter(5, 60_000);

  // ---------------- public ----------------
  // 公开订阅(本地;Buttondown 走 /api/newsletter/subscribe)
  app.post('/api/subscribe', async (c) => {
    const ip = clientIp(c);
    if (!limiter.allow(ip)) return c.json({ error: { code: 'rate_limited' } }, 429);
    const contentType = c.req.header('content-type') ?? '';
    let body: { email?: unknown; source?: unknown } | null;
    if (/^(application\/x-www-form-urlencoded|multipart\/form-data)\b/i.test(contentType)) {
      const form = await c.req.formData().catch(() => null);
      body = { email: form?.get('email'), source: form?.get('source') };
    } else {
      body = await c.req.json().catch(() => null);
    }
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!isSubscriberEmail(email)) {
      return c.json({ error: { code: 'validation_failed', field: 'email' } }, 400);
    }
    const source = typeof body?.source === 'string' ? body.source.trim() : '';
    const r = repo.subscribe({ email, source: source || 'web', ip_hash: hashIp(ip, getSalt()) });
    return c.json({ ok: true, already: r.already });
  });

  function unsubscribeSigned(c: Context): boolean {
    const email = (c.req.query('email') ?? '').trim();
    const token = c.req.query('token');
    if (!isSubscriberEmail(email) || !token || !verifyUnsubscribeToken(email, token, getSalt())) return false;
    // Hono also matches HEAD against GET. Mail clients can probe a link before the reader clicks it.
    if (c.req.method === 'HEAD') return true;
    // Newsletter fallback in earlier versions preserved casing. A signed link covers those rows too.
    deps.db.prepare(`UPDATE subscribers SET unsubscribed_at = ?
      WHERE unsubscribed_at IS NULL AND (email = ? COLLATE NOCASE OR email = ?)`)
      .run(new Date().toISOString(), email, email.toLowerCase());
    return true;
  }

  app.get('/api/unsubscribe', (c) => {
    c.header('Cache-Control', 'no-store');
    c.header('Referrer-Policy', 'no-referrer');
    if (!unsubscribeSigned(c)) return c.text('Invalid unsubscribe link.', 400);
    return c.html('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Unsubscribed</title></head><body><main><h1>You have been unsubscribed.</h1><p lang="zh-CN">已取消订阅，您将不再收到每日更新邮件。</p></main></body></html>');
  });

  app.post('/api/unsubscribe', async (c) => {
    // Mail clients POST the signed List-Unsubscribe URL. The original JSON API remains available.
    if (c.req.query('token') !== undefined && !/application\/json/i.test(c.req.header('content-type') ?? '')) {
      return unsubscribeSigned(c) ? c.json({ ok: true }) : c.text('Invalid unsubscribe link.', 400);
    }
    const body = (await c.req.json().catch(() => null)) as { email?: string } | null;
    const email = body?.email?.trim().toLowerCase();
    if (!email) return c.json({ error: { code: 'validation_failed', field: 'email' } }, 400);
    repo.unsubscribe(email);
    return c.json({ ok: true });
  });

  // ---------------- admin ----------------
  const adm = new Hono();
  adm.use('*', actorMw(auth, tokens, 'admin'));

  adm.get('/', (c) => {
    const activeOnly = c.req.query('active') === '1';
    return c.json({
      counts: repo.counts(),
      subscribers: repo.list({ activeOnly }),
    });
  });

  adm.post('/', async (c) => {
    const body = (await c.req.json().catch(() => null)) as { email?: string; source?: string } | null;
    const email = body?.email?.trim().toLowerCase();
    if (!email || !/.+@.+\..+/.test(email)) {
      return c.json({ error: { code: 'validation_failed', field: 'email' } }, 400);
    }
    const r = repo.subscribe({ email, source: body?.source ?? 'admin' });
    audit.write({
      actor: c.get('actor') ?? 'owner',
      action: 'subscriber.add',
      target: email,
    });
    return c.json({ ok: true, already: r.already });
  });

  adm.delete('/:email', (c) => {
    const email = decodeURIComponent(c.req.param('email')).toLowerCase();
    repo.delete(email);
    audit.write({
      actor: c.get('actor') ?? 'owner',
      action: 'subscriber.delete',
      target: email,
    });
    return c.json({ ok: true });
  });

  adm.post('/:email/unsubscribe', (c) => {
    const email = decodeURIComponent(c.req.param('email')).toLowerCase();
    repo.unsubscribe(email);
    audit.write({
      actor: c.get('actor') ?? 'owner',
      action: 'subscriber.unsubscribe',
      target: email,
    });
    return c.json({ ok: true });
  });

  app.route('/api/admin/subscribers', adm);
}

// ---------------------------------------------------------------------
function clientIp(c: Context): string {
  const xf = c.req.header('x-forwarded-for');
  if (xf) {
    const first = xf.split(',')[0]?.trim();
    if (first) return first;
  }
  return c.req.header('x-real-ip') ?? '0.0.0.0';
}

function hashIp(ip: string, salt: string): string {
  return createHash('sha256').update(`${salt}|${ip}`).digest('hex').slice(0, 32);
}

class RateLimiter {
  private buckets = new Map<string, number[]>();
  constructor(private limit: number, private windowMs: number) {}
  allow(key: string): boolean {
    const now = Date.now();
    const bucket = this.buckets.get(key) ?? [];
    const fresh = bucket.filter((t) => now - t < this.windowMs);
    if (fresh.length >= this.limit) {
      this.buckets.set(key, fresh);
      return false;
    }
    fresh.push(now);
    this.buckets.set(key, fresh);
    if (this.buckets.size > 5000) this.buckets.clear();
    return true;
  }
}

function actorMw(
  auth: AuthService,
  tokens: TokenService,
  minScope: 'read' | 'write' | 'admin',
): MiddlewareHandler {
  return async (c: Context, next: Next) => {
    const cookie = getSessionToken(c);
    if (cookie && auth.isValidSession(cookie)) {
      c.set('actor', 'owner');
      return next();
    }
    return requireToken(tokens, minScope)(c, async () => {
      c.set('actor', `token:${c.get('tokenScope')}`);
      await next();
    });
  };
}
