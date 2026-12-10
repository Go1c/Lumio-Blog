import { createHash } from 'node:crypto';
import { connect as netConnect, type Socket } from 'node:net';
import { connect as tlsConnect } from 'node:tls';

export interface SmtpConfig {
  readonly host: string;
  readonly port: number;
  readonly security: 'tls' | 'starttls';
  readonly username: string;
  readonly password: string;
  readonly fromAddress: string;
  readonly fromHeader: string;
}

export interface SmtpMessage {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
  readonly html: string;
  readonly headers?: Record<string, string>;
  readonly idempotencyKey: string;
}

export type SmtpSendFn = (config: SmtpConfig, message: SmtpMessage, signal?: AbortSignal) => Promise<{ ok: boolean; status: number }>;

/**
 * Node 20/24 Happy Eyeballs gives the first address only 250ms by default before aborting it
 * and trying IPv6, which fails with ENETUNREACH on IPv4-only hosts during slower TLS handshakes.
 */
export const SMTP_CONNECT_ATTEMPT_TIMEOUT_MS = 10_000;

const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/u;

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

function encodeHeaderWord(value: string): string {
  const clean = value.replace(/[\r\n]+/g, ' ').trim();
  if (/^[\x20-\x7e]*$/.test(clean)) {
    const escaped = clean.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return /[(),.:;<>@[\]\\"]/.test(clean) ? `"${escaped}"` : clean;
  }
  return `=?UTF-8?B?${Buffer.from(clean, 'utf8').toString('base64')}?=`;
}

export function formatFromHeader(address: string, displayName?: string): string {
  return displayName ? `${encodeHeaderWord(displayName)} <${address}>` : `<${address}>`;
}

/**
 * Resolve SMTP settings from environment variables.
 * Supports either:
 *  - SMTP_URL=smtps://user:pass@smtpdm.aliyun.com:465 (optional SMTP_FROM)
 *  - SMTP_HOST + SMTP_USER + SMTP_PASS (optional SMTP_PORT=465, SMTP_SECURE=tls|starttls, SMTP_FROM)
 */
export function resolveSmtpConfigFromEnv(env: NodeJS.ProcessEnv = process.env): SmtpConfig | null {
  const rawUrl = env.SMTP_URL?.trim();
  const rawFrom = env.SMTP_FROM?.trim();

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
      return {
        host: url.hostname,
        port,
        security,
        username,
        password,
        fromAddress: mailbox.address,
        fromHeader: formatFromHeader(mailbox.address, mailbox.displayName),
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

  return {
    host,
    port,
    security,
    username,
    password,
    fromAddress: mailbox.address,
    fromHeader: formatFromHeader(mailbox.address, mailbox.displayName),
  };
}

interface Reply {
  readonly code: number;
  readonly lines: readonly string[];
}

class SmtpProtocolError extends Error {
  constructor(readonly code: number) {
    super(`smtp_${code}`);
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

  private readonly onError = () => this.fail(new SmtpProtocolError(0));
  private readonly onClose = () => this.fail(new SmtpProtocolError(0));

  private readonly onData = (chunk: Buffer) => {
    this.#bytes += chunk.length;
    if (this.#bytes > 64 * 1024) {
      this.fail(new SmtpProtocolError(0));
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
        this.fail(new SmtpProtocolError(0));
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
        this.fail(new SmtpProtocolError(0));
        this.socket.destroy();
      }
    }
  };

  fail(error: SmtpProtocolError): void {
    this.#failed = error;
    this.#pending?.reject(error);
    this.#pending = null;
  }

  detach(): void {
    this.socket.off('data', this.onData);
    this.socket.off('error', this.onError);
    this.socket.off('close', this.onClose);
  }

  async read(signal: AbortSignal, command?: string): Promise<Reply> {
    if (signal.aborted) throw new SmtpProtocolError(0);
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
        finish(new SmtpProtocolError(0));
        this.socket.destroy();
      };
      const timer = setTimeout(onAbort, 10_000);
      signal.addEventListener('abort', onAbort, { once: true });
      const queued = this.#responses.shift();
      if (queued) finish(null, queued);
      else this.#pending = { resolve: (r) => finish(null, r), reject: (e) => finish(e) };
      if (command !== undefined) {
        this.socket.write(`${command}\r\n`, (err) => {
          if (err) this.fail(new SmtpProtocolError(0));
        });
      }
    });
  }

  async expect(expected: number | readonly number[], signal: AbortSignal, command?: string): Promise<readonly string[]> {
    const reply = await this.read(signal, command);
    const allowed = typeof expected === 'number' ? [expected] : expected;
    if (!allowed.includes(reply.code)) throw new SmtpProtocolError(reply.code);
    return reply.lines;
  }
}

export function buildMimePayload(config: SmtpConfig, message: SmtpMessage): string {
  const id = createHash('sha256').update(message.idempotencyKey).digest('hex').slice(0, 32);
  const boundary = `lumio-${id}`;
  const domain = config.fromAddress.split('@')[1] || 'localhost';
  const encodeBase64 = (value: string) =>
    Buffer.from(value, 'utf8')
      .toString('base64')
      .replace(/(.{76})/g, '$1\r\n');
  const part = (mimeType: string, value: string) =>
    `Content-Type: ${mimeType}; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${encodeBase64(value)}`;

  const cleanSubject = message.subject.replace(/[\r\n]+/g, ' ').trim();
  const headers = [
    `From: ${config.fromHeader}`,
    `To: <${message.to}>`,
    `Subject: =?UTF-8?B?${Buffer.from(cleanSubject, 'utf8').toString('base64')}?=`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${id}@${domain}>`,
    'MIME-Version: 1.0',
  ];

  for (const [k, v] of Object.entries(message.headers ?? {})) {
    if (!/^[A-Za-z0-9-]+$/.test(k)) continue;
    const cleanVal = v.replace(/[\r\n]+/g, ' ').trim();
    if (cleanVal) headers.push(`${k}: ${cleanVal}`);
  }

  const body = `Content-Type: multipart/alternative; boundary="${boundary}"\r\n\r\n--${boundary}\r\n${part('text/plain', message.text)}\r\n--${boundary}\r\n${part('text/html', message.html)}\r\n--${boundary}--`;
  return `${headers.join('\r\n')}\r\n${body}`;
}

export async function sendSmtpMail(
  config: SmtpConfig,
  message: SmtpMessage,
  signal: AbortSignal = AbortSignal.timeout(20_000),
): Promise<{ ok: boolean; status: number }> {
  if (!EMAIL_RE.test(message.to) || message.to.length > 254) {
    return { ok: false, status: 550 };
  }
  const direct = {
    host: config.host,
    port: config.port,
    autoSelectFamily: true,
    autoSelectFamilyAttemptTimeout: SMTP_CONNECT_ATTEMPT_TIMEOUT_MS,
  };
  let socket: Socket =
    config.security === 'tls'
      ? tlsConnect({ ...direct, servername: config.host, rejectUnauthorized: true })
      : netConnect(direct);
  let reader = new ReplyReader(socket);
  try {
    socket.setNoDelay(true);
    await reader.expect(220, signal);
    let hello = await reader.expect(250, signal, 'EHLO opennote-digest');
    if (config.security === 'starttls') {
      await reader.expect(220, signal, 'STARTTLS');
      reader.detach();
      socket = tlsConnect({ socket, servername: config.host, rejectUnauthorized: true });
      reader = new ReplyReader(socket);
      socket.setNoDelay(true);
      hello = await reader.expect(250, signal, 'EHLO opennote-digest');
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
    // Dot-stuff lines starting with '.' per RFC 5321 §4.5.2 (base64 never starts with '.', headers checked defensively).
    const payload = buildMimePayload(config, message).replace(/(^|\r\n)\./g, '$1..');
    await reader.expect(250, signal, `${payload}\r\n.`);
    await reader.read(signal, 'QUIT').catch(() => undefined);
    return { ok: true, status: 250 };
  } catch (err) {
    const code = err instanceof SmtpProtocolError ? err.code : 0;
    return { ok: false, status: code };
  } finally {
    socket.on('error', () => undefined);
    socket.destroy();
    reader.detach();
  }
}
