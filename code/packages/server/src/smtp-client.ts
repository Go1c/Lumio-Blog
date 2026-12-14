import { createHash } from 'node:crypto';
import { connect as netConnect, type Socket } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { connect as tlsConnect } from 'node:tls';

export interface SmtpConfig {
  readonly host: string;
  readonly port: number;
  readonly security: 'tls' | 'starttls';
  readonly username: string;
  readonly password: string;
  readonly fromAddress: string;
  readonly fromHeader: string;
  readonly replyToHeader?: string;
  readonly ehloDomain?: string;
}

export interface SmtpMessage {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
  readonly html: string;
  readonly headers?: Record<string, string>;
  readonly idempotencyKey: string;
}

export interface SmtpSendResult {
  readonly ok: boolean;
  readonly status: number;
  readonly error?: string;
}

export interface SmtpSendOptions {
  readonly maxRetries?: number;
  readonly retryDelayMs?: number;
}

export type SmtpSendFn = (config: SmtpConfig, message: SmtpMessage, signal?: AbortSignal) => Promise<SmtpSendResult>;

/**
 * Node 20/24 Happy Eyeballs gives the first address only 250ms by default before aborting it
 * and trying IPv6, which fails with ENETUNREACH on IPv4-only hosts during slower TLS handshakes.
 */
export const SMTP_CONNECT_ATTEMPT_TIMEOUT_MS = 10_000;

const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/u;
const FQDN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const DEFAULT_EHLO_DOMAIN = 'mail.lumio.games';
const RFC5322_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const RFC5322_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const QP_HEX = '0123456789ABCDEF';

const qpHex = (byte: number): string => `=${QP_HEX[(byte >> 4) & 0x0f]}${QP_HEX[byte & 0x0f]}`;

export function isValidFqdn(hostname: string): boolean {
  const clean = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!clean || clean.length > 253 || !clean.includes('.')) return false;
  if (
    clean === 'localhost'
    || clean.endsWith('.localhost')
    || clean.endsWith('.local')
    || clean.endsWith('.invalid')
  ) {
    return false;
  }
  const labels = clean.split('.');
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1]!;
  if (!/^[a-z]{2,63}$/.test(tld) && !/^xn--[a-z0-9-]{2,59}$/.test(tld)) return false;
  return labels.every((label) => FQDN_LABEL_RE.test(label));
}

export function resolveEhloDomain(
  config: Pick<SmtpConfig, 'fromAddress' | 'username' | 'ehloDomain'>,
  fallback: string = DEFAULT_EHLO_DOMAIN,
): string {
  const candidates = [
    config.ehloDomain,
    config.fromAddress.includes('@') ? config.fromAddress.split('@')[1] : undefined,
    config.username.includes('@') ? config.username.split('@')[1] : undefined,
  ];
  for (const candidate of candidates) {
    if (candidate && isValidFqdn(candidate)) {
      return candidate.trim().toLowerCase().replace(/\.$/, '');
    }
  }
  return isValidFqdn(fallback) ? fallback.trim().toLowerCase().replace(/\.$/, '') : DEFAULT_EHLO_DOMAIN;
}

export function formatRfc5322Date(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = RFC5322_DAYS[date.getUTCDay()]!;
  const month = RFC5322_MONTHS[date.getUTCMonth()]!;
  return `${day}, ${pad(date.getUTCDate())} ${month} ${date.getUTCFullYear()} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())} +0000`;
}

/**
 * Encode UTF-8 text as RFC 2045 §6.7 Quoted-Printable:
 * - Canonical CRLF line endings;
 * - Strict <= 76 character line limit using `=\r\n` soft line breaks;
 * - Trailing SPACE/HTAB encoded as `=20`/`=09`;
 * - Leading `.` on any output line encoded as `=2E`;
 * - Multi-byte UTF-8 code points kept atomic (never split across soft line breaks).
 */
export function encodeQuotedPrintable(value: string): string {
  const normalized = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const inputLines = normalized.split('\n');
  const outLines: string[] = [];

  for (const rawLine of inputLines) {
    const chars = Array.from(rawLine);
    let line = '';

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i]!;
      const isLast = i === chars.length - 1;
      const code = ch.codePointAt(0)!;

      const encodeUnit = (atLineStart: boolean): string => {
        if (code <= 0x7f) {
          if (code === 0x20 || code === 0x09) {
            return isLast ? qpHex(code) : ch;
          }
          if (code === 0x2e && atLineStart) {
            return '=2E';
          }
          if (code >= 0x21 && code <= 0x7e && code !== 0x3d) {
            return ch;
          }
          return qpHex(code);
        }
        const bytes = Buffer.from(ch, 'utf8');
        let hex = '';
        for (const b of bytes) hex += qpHex(b);
        return hex;
      };

      let token = encodeUnit(line.length === 0);
      const maxLineLen = isLast ? 76 : 75;
      if (line.length + token.length > maxLineLen) {
        if (line.endsWith(' ') || line.endsWith('\t')) {
          const lastCode = line.charCodeAt(line.length - 1);
          const prefix = line.slice(0, -1);
          const encodedWs = qpHex(lastCode);
          if (prefix.length + encodedWs.length <= 75) {
            outLines.push(`${prefix}${encodedWs}=`);
            line = '';
          } else {
            outLines.push(`${prefix}=`);
            line = encodedWs;
          }
        } else {
          outLines.push(`${line}=`);
          line = '';
        }
        token = encodeUnit(line.length === 0);
      }
      line += token;
    }

    outLines.push(line);
  }

  return outLines.join('\r\n');
}

export function decodeQuotedPrintable(encoded: string): string {
  const unfolded = encoded.replace(/=\r?\n/g, '');
  const bytes: number[] = [];
  for (let i = 0; i < unfolded.length; i++) {
    if (unfolded[i] === '=' && i + 2 < unfolded.length && /^[0-9A-Fa-f]{2}$/.test(unfolded.slice(i + 1, i + 3))) {
      bytes.push(parseInt(unfolded.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(unfolded.charCodeAt(i) & 0xff);
    }
  }
  return Buffer.from(bytes).toString('utf8');
}

export function parseMailbox(raw: string): { address: string; displayName?: string } | null {
  const trimmed = raw.trim().replace(/[\r\n]/g, '');
  if (!trimmed) return null;
  const angle = /^(.*)<([^<>]+)>$/.exec(trimmed);
  if (angle) {
    const address = angle[2]!.trim();
    const displayName = angle[1]!.trim().replace(/^"(.*)"$/, '$1').trim();
    if (!EMAIL_RE.test(address) || address.length > 254) return null;
    return displayName ? { address, displayName } : { address };
  }
  if (!EMAIL_RE.test(trimmed) || trimmed.length > 254) return null;
  return { address: trimmed };
}

function encodeUtf8Base64Words(value: string): string {
  // RFC 2047 §2: each encoded-word <= 75 chars; `=?UTF-8?B?` (10) + 60 b64 (45 bytes) + `?=` (2) = 72 chars.
  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  for (const ch of Array.from(value)) {
    const charBytes = Buffer.byteLength(ch, 'utf8');
    if (currentBytes + charBytes > 45 && current.length > 0) {
      chunks.push(`=?UTF-8?B?${Buffer.from(current, 'utf8').toString('base64')}?=`);
      current = ch;
      currentBytes = charBytes;
    } else {
      current += ch;
      currentBytes += charBytes;
    }
  }
  if (current.length > 0) {
    chunks.push(`=?UTF-8?B?${Buffer.from(current, 'utf8').toString('base64')}?=`);
  }
  return chunks.join('\r\n ');
}

function encodeHeaderWord(value: string): string {
  const clean = value.replace(/[\r\n]+/g, ' ').trim();
  if (/^[\x20-\x7e]*$/.test(clean)) {
    const escaped = clean.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return /[(),.:;<>@[\]\\"]/.test(clean) ? `"${escaped}"` : clean;
  }
  return encodeUtf8Base64Words(clean);
}

export function encodeSubjectHeader(subject: string): string {
  const clean = subject.replace(/[\r\n]+/g, ' ').trim();
  if (!clean) return '';
  if (/^[\x20-\x7e]*$/.test(clean)) {
    if (clean.length <= 70) return clean;
    const words = clean.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length > 74 && current) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
    return lines.join('\r\n ');
  }
  return encodeUtf8Base64Words(clean);
}

export function formatFromHeader(address: string, displayName?: string): string {
  return displayName ? `${encodeHeaderWord(displayName)} <${address}>` : `<${address}>`;
}

function resolveOptionalReplyTo(env: NodeJS.ProcessEnv): string | undefined {
  const raw = env.SMTP_REPLY_TO?.trim() || env.DIGEST_REPLY_TO?.trim();
  if (!raw) return undefined;
  const mailbox = parseMailbox(raw);
  return mailbox ? formatFromHeader(mailbox.address, mailbox.displayName) : undefined;
}

function resolveOptionalEhlo(env: NodeJS.ProcessEnv): string | undefined {
  const raw = env.SMTP_EHLO_DOMAIN?.trim();
  return raw && isValidFqdn(raw) ? raw.toLowerCase().replace(/\.$/, '') : undefined;
}

/**
 * Resolve SMTP settings from environment variables.
 * Supports either:
 *  - SMTP_URL=smtps://user:pass@smtpdm.aliyun.com:465 (optional SMTP_FROM, SMTP_REPLY_TO, SMTP_EHLO_DOMAIN)
 *  - SMTP_HOST + SMTP_USER + SMTP_PASS (optional SMTP_PORT=465, SMTP_SECURE=tls|starttls, SMTP_FROM, SMTP_REPLY_TO, SMTP_EHLO_DOMAIN)
 */
export function resolveSmtpConfigFromEnv(env: NodeJS.ProcessEnv = process.env): SmtpConfig | null {
  const rawUrl = env.SMTP_URL?.trim();
  const rawFrom = env.SMTP_FROM?.trim();
  const replyToHeader = resolveOptionalReplyTo(env);
  const explicitEhlo = resolveOptionalEhlo(env);

  if (rawUrl) {
    try {
      const url = new URL(rawUrl);
      if (!['smtp:', 'smtps:'].includes(url.protocol) || !url.hostname || url.hash) return null;
      const username = decodeURIComponent(url.username);
      const password = decodeURIComponent(url.password);
      const port = Number(url.port || (url.protocol === 'smtps:' ? '465' : '587'));
      if (!username || !password || !Number.isInteger(port) || port < 1 || port > 65535) return null;
      const fromCandidate = rawFrom || url.searchParams.get('from')?.trim() || username;
      const mailbox = parseMailbox(fromCandidate);
      if (!mailbox) return null;
      const security: 'tls' | 'starttls' = url.protocol === 'smtps:' ? 'tls' : 'starttls';
      const ehloDomain = resolveEhloDomain({ fromAddress: mailbox.address, username, ...(explicitEhlo && { ehloDomain: explicitEhlo }) });
      return {
        host: url.hostname,
        port,
        security,
        username,
        password,
        fromAddress: mailbox.address,
        fromHeader: formatFromHeader(mailbox.address, mailbox.displayName),
        ...(replyToHeader && { replyToHeader }),
        ehloDomain,
      };
    } catch {
      return null;
    }
  }

  const host = env.SMTP_HOST?.trim();
  const username = env.SMTP_USER?.trim();
  const password = env.SMTP_PASS?.trim();
  if (!host || !username || !password) return null;

  const portRaw = env.SMTP_PORT?.trim();
  const port = portRaw ? Number(portRaw) : 465;
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;

  const secureRaw = env.SMTP_SECURE?.trim().toLowerCase();
  const security: 'tls' | 'starttls' =
    secureRaw === 'starttls' || secureRaw === 'false' || secureRaw === '0'
      ? 'starttls'
      : secureRaw === 'tls' || secureRaw === 'ssl' || secureRaw === 'true' || secureRaw === '1'
        ? 'tls'
        : port === 465
          ? 'tls'
          : 'starttls';

  const mailbox = parseMailbox(rawFrom || username);
  if (!mailbox) return null;
  const ehloDomain = resolveEhloDomain({ fromAddress: mailbox.address, username, ...(explicitEhlo && { ehloDomain: explicitEhlo }) });

  return {
    host,
    port,
    security,
    username,
    password,
    fromAddress: mailbox.address,
    fromHeader: formatFromHeader(mailbox.address, mailbox.displayName),
    ...(replyToHeader && { replyToHeader }),
    ehloDomain,
  };
}

interface Reply {
  readonly code: number;
  readonly lines: readonly string[];
}

function sanitizeSmtpDetail(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const clean = raw
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[redacted-email]')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 160);
  return clean || undefined;
}

class SmtpProtocolError extends Error {
  constructor(readonly code: number, readonly detail?: string) {
    super(detail ? `smtp_${code}: ${detail}` : `smtp_${code}`);
  }
}

class ReplyReader {
  #buffer = '';
  #bytes = 0;
  #responses: Reply[] = [];
  #lineCode: number | null = null;
  #lines: string[] = [];
  #failed: SmtpProtocolError | null = null;
  #pending: { resolve(r: Reply): void; reject(err: Error): void } | null = null;

  constructor(readonly socket: Socket) {
    socket.on('data', this.onData);
    socket.on('error', this.onError);
    socket.on('close', this.onClose);
  }

  private readonly onError = (err: Error & { code?: string }) =>
    this.fail(new SmtpProtocolError(0, sanitizeSmtpDetail(err?.code || err?.message || 'socket_error')));

  private readonly onClose = () => this.fail(new SmtpProtocolError(0, 'socket_closed'));

  private readonly onData = (chunk: Buffer) => {
    this.#bytes += chunk.length;
    if (this.#bytes > 64 * 1024) {
      this.fail(new SmtpProtocolError(0, 'reply_too_large'));
      this.socket.destroy();
      return;
    }
    this.#buffer += chunk.toString('utf8');
    let at: number;
    while ((at = this.#buffer.indexOf('\r\n')) >= 0) {
      const line = this.#buffer.slice(0, at);
      this.#buffer = this.#buffer.slice(at + 2);
      const match = /^(\d{3})([- ]|$)(.*)$/.exec(line);
      if (!match || (this.#lineCode !== null && this.#lineCode !== Number(match[1]))) {
        this.fail(new SmtpProtocolError(0, 'malformed_reply'));
        return;
      }
      this.#lineCode = Number(match[1]);
      this.#lines.push(match[3] ?? '');
      if (match[2] === '-') continue;
      this.#bytes = 0;
      const reply: Reply = { code: this.#lineCode, lines: this.#lines };
      this.#lineCode = null;
      this.#lines = [];
      if (this.#pending) {
        const p = this.#pending;
        this.#pending = null;
        p.resolve(reply);
      } else if (this.#responses.length < 8) {
        this.#responses.push(reply);
      } else {
        this.fail(new SmtpProtocolError(0, 'reply_queue_overflow'));
        this.socket.destroy();
      }
    }
  };

  fail(error: SmtpProtocolError): void {
    if (!this.#failed) this.#failed = error;
    this.#pending?.reject(this.#failed);
    this.#pending = null;
  }

  detach(): void {
    this.socket.off('data', this.onData);
    this.socket.off('error', this.onError);
    this.socket.off('close', this.onClose);
  }

  async read(signal: AbortSignal, command?: string): Promise<Reply> {
    if (signal.aborted) throw new SmtpProtocolError(0, 'aborted');
    if (this.#failed) throw this.#failed;
    return await new Promise<Reply>((resolve, reject) => {
      const finish = (err: Error | null, reply?: Reply) => {
        clearTimeout(timer);
        signal.removeEventListener('abort', onAbort);
        this.#pending = null;
        if (err) reject(err);
        else resolve(reply!);
      };
      const onAbort = () => {
        finish(new SmtpProtocolError(0, 'timeout_or_aborted'));
        this.socket.destroy();
      };
      const timer = setTimeout(onAbort, 10_000);
      signal.addEventListener('abort', onAbort, { once: true });
      const queued = this.#responses.shift();
      if (queued) finish(null, queued);
      else this.#pending = { resolve: (r) => finish(null, r), reject: (e) => finish(e) };
      if (command !== undefined) {
        this.socket.write(`${command}\r\n`, (err) => {
          if (err) this.fail(new SmtpProtocolError(0, sanitizeSmtpDetail(err.message || 'write_failed')));
        });
      }
    });
  }

  async expect(expected: number | readonly number[], signal: AbortSignal, command?: string): Promise<readonly string[]> {
    const reply = await this.read(signal, command);
    const allowed = typeof expected === 'number' ? [expected] : expected;
    if (!allowed.includes(reply.code)) {
      throw new SmtpProtocolError(reply.code, sanitizeSmtpDetail(reply.lines.join(' ')));
    }
    return reply.lines;
  }
}

export function buildMimePayload(config: SmtpConfig, message: SmtpMessage): string {
  const id = createHash('sha256').update(message.idempotencyKey).digest('hex').slice(0, 32);
  const boundary = `lumio-${id}`;
  const domain = resolveEhloDomain(config);
  const part = (mimeType: string, value: string) =>
    `Content-Type: ${mimeType}; charset=UTF-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n${encodeQuotedPrintable(value)}`;

  const headers = [
    `From: ${config.fromHeader}`,
    `To: <${message.to}>`,
    `Subject: ${encodeSubjectHeader(message.subject)}`,
    `Date: ${formatRfc5322Date(new Date())}`,
    `Message-ID: <${id}@${domain}>`,
    'MIME-Version: 1.0',
  ];

  const seenHeaders = new Set<string>(['from', 'to', 'subject', 'date', 'message-id', 'mime-version', 'content-type']);
  for (const [k, v] of Object.entries(message.headers ?? {})) {
    if (!/^[A-Za-z0-9-]+$/.test(k)) continue;
    const lower = k.toLowerCase();
    if (seenHeaders.has(lower)) continue;
    const cleanVal = v.replace(/[\r\n]+/g, ' ').trim();
    if (cleanVal) {
      headers.push(`${k}: ${cleanVal}`);
      seenHeaders.add(lower);
    }
  }

  if (!seenHeaders.has('reply-to')) {
    headers.push(`Reply-To: ${config.replyToHeader ?? `<${config.fromAddress}>`}`);
  }
  if (!seenHeaders.has('auto-submitted')) {
    headers.push('Auto-Submitted: auto-generated');
  }

  const body = `Content-Type: multipart/alternative; boundary="${boundary}"\r\n\r\n--${boundary}\r\n${part('text/plain', message.text)}\r\n--${boundary}\r\n${part('text/html', message.html)}\r\n--${boundary}--`;
  return `${headers.join('\r\n')}\r\n${body}`;
}

async function sendSmtpMailOnce(
  config: SmtpConfig,
  message: SmtpMessage,
  signal: AbortSignal,
): Promise<SmtpSendResult> {
  const direct = {
    host: config.host,
    port: config.port,
    autoSelectFamily: true,
    autoSelectFamilyAttemptTimeout: SMTP_CONNECT_ATTEMPT_TIMEOUT_MS,
  };
  const ehloHost = resolveEhloDomain(config);
  let socket: Socket =
    config.security === 'tls'
      ? tlsConnect({ ...direct, servername: config.host, rejectUnauthorized: true })
      : netConnect(direct);
  let reader = new ReplyReader(socket);
  try {
    socket.setNoDelay(true);
    await reader.expect(220, signal);
    let hello = await reader.expect(250, signal, `EHLO ${ehloHost}`);
    if (config.security === 'starttls') {
      await reader.expect(220, signal, 'STARTTLS');
      reader.detach();
      socket = tlsConnect({ socket, servername: config.host, rejectUnauthorized: true });
      reader = new ReplyReader(socket);
      socket.setNoDelay(true);
      hello = await reader.expect(250, signal, `EHLO ${ehloHost}`);
    }

    const capabilities = hello.slice(1).map((line) => line.trim().toUpperCase());
    const supportsPlain = capabilities.some(
      (line) => /^AUTH(?: |=)/.test(line) && line.slice(5).split(/\s+/).includes('PLAIN'),
    );
    const plainCmd = `AUTH PLAIN ${Buffer.from(`\0${config.username}\0${config.password}`, 'utf8').toString('base64')}`;
    if (
      supportsPlain &&
      !config.username.includes('\0') &&
      !config.password.includes('\0') &&
      Buffer.byteLength(plainCmd) <= 510
    ) {
      await reader.expect(235, signal, plainCmd);
    } else {
      await reader.expect(334, signal, 'AUTH LOGIN');
      await reader.expect(334, signal, Buffer.from(config.username, 'utf8').toString('base64'));
      await reader.expect(235, signal, Buffer.from(config.password, 'utf8').toString('base64'));
    }

    await reader.expect(250, signal, `MAIL FROM:<${config.fromAddress}>`);
    await reader.expect([250, 251], signal, `RCPT TO:<${message.to}>`);
    await reader.expect(354, signal, 'DATA');
    // Dot-stuff lines starting with '.' per RFC 5321 §4.5.2 (QP already encodes leading '.', checked defensively).
    const payload = buildMimePayload(config, message).replace(/(^|\r\n)\./g, '$1..');
    await reader.expect(250, signal, `${payload}\r\n.`);
    await reader.read(signal, 'QUIT').catch(() => undefined);
    return { ok: true, status: 250 };
  } catch (err) {
    if (err instanceof SmtpProtocolError) {
      return { ok: false, status: err.code, ...(err.detail && { error: err.detail }) };
    }
    const detail = sanitizeSmtpDetail(err instanceof Error ? err.message : String(err));
    return { ok: false, status: 0, ...(detail && { error: detail }) };
  } finally {
    socket.on('error', () => undefined);
    socket.destroy();
    reader.detach();
  }
}

export async function sendSmtpMail(
  config: SmtpConfig,
  message: SmtpMessage,
  signal: AbortSignal = AbortSignal.timeout(20_000),
  opts: SmtpSendOptions = {},
): Promise<SmtpSendResult> {
  if (!EMAIL_RE.test(message.to) || message.to.length > 254) {
    return { ok: false, status: 550, error: 'invalid_recipient' };
  }
  const maxRetries = Math.max(0, Math.min(opts.maxRetries ?? 1, 3));
  const retryDelayMs = Math.max(0, opts.retryDelayMs ?? 1500);

  let attempt = 0;
  while (true) {
    const result = await sendSmtpMailOnce(config, message, signal);
    const isTransient = !result.ok && result.status >= 400 && result.status < 500;
    if (!isTransient || attempt >= maxRetries || signal.aborted) {
      return result;
    }
    attempt++;
    if (retryDelayMs > 0) {
      try {
        await delay(retryDelayMs * attempt, undefined, { signal });
      } catch {
        return result;
      }
    }
  }
}
