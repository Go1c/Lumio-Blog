import { createServer as createNetServer, type AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import {
  buildMimePayload,
  decodeQuotedPrintable,
  encodeQuotedPrintable,
  encodeSubjectHeader,
  formatRfc5322Date,
  isValidFqdn,
  resolveEhloDomain,
  resolveSmtpConfigFromEnv,
  sendSmtpMail,
  type SmtpConfig,
} from './smtp-client.js';

describe('smtp-client RFC 2045 / RFC 5322 compliance', () => {
  it('encodes and decodes Quoted-Printable losslessly with <=76 char lines, trailing whitespace, leading dots, and UTF-8/emoji', () => {
    const samples = [
      'Hello world!',
      'Trailing spaces   \nTrailing tab\t\nSingle dot:\n.\n..double dot\nEquals =3D and a=1&b=2',
      'Lumio 技术博客：游戏系统、AI 工作流与独立开发踩坑记录 🎮🚀✨',
      'The Last Elevator (最後のエレベーター) & 게임 개발 가이드 — 100% lossless!',
      'a'.repeat(75) + '.after-wrap-dot',
      'b'.repeat(74) + ' trailing-after-space-wrap',
      '<p style="margin:0 0 12px;color:#374151;"><a href="https://blog.lumiogames.cn/api/unsubscribe?email=dev%40example.com&amp;token=0123456789abcdef0123456789abcdef">取消订阅 · Unsubscribe</a></p>\n.\n<p>中文段落测试，确保每一行长度不超过 76 字符且多字节字符不会被拆断。</p>',
    ];

    for (const input of samples) {
      const encoded = encodeQuotedPrintable(input);
      const lines = encoded.split('\r\n');
      for (const line of lines) {
        expect(line.length).toBeLessThanOrEqual(76);
        expect(line).not.toMatch(/[ \t]$/);
        expect(line.startsWith('.')).toBe(false);
        expect(line).toMatch(/^[\x09\x20-\x7e]*$/);
      }
      const expectedNormalized = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n/g, '\r\n');
      expect(decodeQuotedPrintable(encoded)).toBe(expectedNormalized);
    }
  });

  it('never splits a multi-byte UTF-8 code point across a Quoted-Printable soft line break', () => {
    const text = 'x'.repeat(70) + '中文🚀测试';
    const encoded = encodeQuotedPrintable(text);
    const lines = encoded.split('\r\n');
    expect(lines.every((l) => l.length <= 76)).toBe(true);
    // '中' is 3 UTF-8 bytes (=E4=B8=AD, 9 chars); 70 + 9 > 75 so it must start intact on the next line
    expect(lines[0]).toBe('x'.repeat(70) + '=');
    expect(lines[1]?.startsWith('=E4=B8=AD')).toBe(true);
    expect(decodeQuotedPrintable(encoded)).toBe(text);
  });

  it('formats RFC 5322 Date headers with numeric +0000 timezone instead of obsolete GMT', () => {
    const date = new Date('2026-12-13T10:00:42.000Z');
    const formatted = formatRfc5322Date(date);
    expect(formatted).toBe('Sun, 13 Dec 2026 10:00:42 +0000');
    expect(formatted).not.toContain('GMT');
    expect(formatted).toMatch(
      /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} \+0000$/,
    );
  });

  it('validates FQDNs and derives EHLO domain from sender/user with safe fallback', () => {
    expect(isValidFqdn('mail.lumiogames.cn')).toBe(true);
    expect(isValidFqdn('mail.lumio.games')).toBe(true);
    expect(isValidFqdn('opennote-digest')).toBe(false);
    expect(isValidFqdn('localhost')).toBe(false);
    expect(isValidFqdn('host.local')).toBe(false);
    expect(isValidFqdn('127.0.0.1')).toBe(false);

    expect(resolveEhloDomain({ fromAddress: 'digest@mail.lumiogames.cn', username: 'digest@mail.lumiogames.cn' })).toBe(
      'mail.lumiogames.cn',
    );
    expect(resolveEhloDomain({ fromAddress: 'digest@mail.lumio.games', username: 'apikey' })).toBe('mail.lumio.games');
    expect(resolveEhloDomain({ fromAddress: 'bot@localhost', username: 'bot@mail.lumiogames.cn' })).toBe(
      'mail.lumiogames.cn',
    );
    expect(resolveEhloDomain({ fromAddress: 'bot@localhost', username: 'opennote-digest' })).toBe('mail.lumio.games');
    expect(
      resolveEhloDomain({
        fromAddress: 'digest@mail.lumiogames.cn',
        username: 'digest@mail.lumiogames.cn',
        ehloDomain: 'relay.lumio.games',
      }),
    ).toBe('relay.lumio.games');
  });

  it('folds long UTF-8 Subject headers into RFC 2047 encoded-words <= 75 chars each', () => {
    const longZh = 'Lumio 技术博客｜Vibe Games: All You Need — 面向全球 20 家小游戏平台的开源发行知识库与实操指南';
    const encoded = encodeSubjectHeader(longZh);
    const words = encoded.split('\r\n ');
    expect(words.length).toBeGreaterThan(1);
    for (const word of words) {
      expect(word.length).toBeLessThanOrEqual(75);
      expect(word).toMatch(/^=\?UTF-8\?B\?[A-Za-z0-9+/=]+\?=$/);
    }
    const decoded = words
      .map((w) => Buffer.from(w.slice('=?UTF-8?B?'.length, -2), 'base64').toString('utf8'))
      .join('');
    expect(decoded).toBe(longZh);

    expect(encodeSubjectHeader('Lumio Daily Digest')).toBe('Lumio Daily Digest');
  });

  it('builds multipart/alternative Quoted-Printable MIME payload with RFC 5322 Date, Auto-Submitted, and aligned Reply-To', () => {
    const cfg = resolveSmtpConfigFromEnv({
      SMTP_HOST: 'smtpdm.aliyun.com',
      SMTP_PORT: '465',
      SMTP_USER: 'digest@mail.lumiogames.cn',
      SMTP_PASS: 'top-secret',
      SMTP_FROM: 'Lumio 技术博客 <digest@mail.lumiogames.cn>',
    })!;
    expect(cfg.ehloDomain).toBe('mail.lumiogames.cn');

    const originalText = '【测试文章】\n摘要：含等号 a=1&b=2 与中文。\n.\n取消订阅: https://blog.lumiogames.cn/api/unsubscribe?email=a&token=b';
    const originalHtml = '<!doctype html><html><body><p style="color:#111;">你好，Lumio！<a href="https://blog.lumiogames.cn/posts/a.html?x=1&amp;y=2">阅读全文</a></p></body></html>';

    const payload = buildMimePayload(cfg, {
      to: 'reader@example.com',
      subject: 'Lumio 技术博客 · Daily Digest · 2026-12-14',
      text: originalText,
      html: originalHtml,
      headers: {
        'List-Unsubscribe': '<https://blog.lumiogames.cn/api/unsubscribe?email=reader%40example.com&token=abc>',
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      idempotencyKey: 'key-qp-1',
    });

    expect(payload).toContain('Content-Transfer-Encoding: quoted-printable');
    expect(payload).not.toContain('Content-Transfer-Encoding: base64');
    expect(payload).toMatch(/^Date: [A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} \+0000$/m);
    expect(payload).not.toMatch(/^Date: .*GMT$/m);
    expect(payload).toContain('Auto-Submitted: auto-generated');
    expect(payload).toContain('Reply-To: <digest@mail.lumiogames.cn>');
    expect(payload).toMatch(/^Message-ID: <[0-9a-f]{32}@mail\.lumiogames\.cn>$/m);

    // Extract multipart parts and verify 100% lossless round-trip decoding
    const boundary = /boundary="([^"]+)"/.exec(payload)![1]!;
    const rawParts = payload.split(`--${boundary}`).slice(1, 3);
    expect(rawParts).toHaveLength(2);
    const [plainPart, htmlPart] = rawParts.map((p) => p.split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/, ''));
    expect(decodeQuotedPrintable(plainPart!)).toBe(originalText.replace(/\n/g, '\r\n'));
    expect(decodeQuotedPrintable(htmlPart!)).toBe(originalHtml.replace(/\n/g, '\r\n'));
  });

  it('respects SMTP_REPLY_TO and avoids duplicate Auto-Submitted / Reply-To headers', () => {
    const cfg = resolveSmtpConfigFromEnv({
      SMTP_HOST: 'smtpdm.aliyun.com',
      SMTP_USER: 'digest@mail.lumiogames.cn',
      SMTP_PASS: 'top-secret',
      SMTP_REPLY_TO: 'Lumio Support <admin@lumio.games>',
    })!;
    const payload = buildMimePayload(cfg, {
      to: 'reader@example.com',
      subject: 'Test',
      text: 'plain',
      html: '<p>html</p>',
      headers: {
        'Reply-To': 'Custom <reply@mail.lumiogames.cn>',
        'Auto-Submitted': 'auto-generated',
      },
      idempotencyKey: 'k-dedup',
    });
    expect(payload.match(/^Reply-To:/gim)).toHaveLength(1);
    expect(payload).toContain('Reply-To: Custom <reply@mail.lumiogames.cn>');
    expect(payload.match(/^Auto-Submitted:/gim)).toHaveLength(1);
  });

  it('sends FQDN EHLO on the wire, sanitizes SMTP error details, and retries transient 4xx once', async () => {
    const seenEhlo: string[] = [];
    let connections = 0;

    const server = createNetServer((socket) => {
      connections++;
      const attempt = connections;
      socket.write('220 mock-smtp.example.test ESMTP\r\n');
      let buf = '';
      socket.on('data', (chunk) => {
        buf += chunk.toString('utf8');
        let idx: number;
        while ((idx = buf.indexOf('\r\n')) >= 0) {
          const line = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          if (line.startsWith('EHLO ')) {
            seenEhlo.push(line);
            if (attempt === 1) {
              socket.write('454 Transient reject by behaviour spam for reader@example.com\r\n');
            } else {
              socket.write('554 Reject by content spam for reader@example.com\r\n');
            }
            socket.end();
          }
        }
      });
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const { port } = server.address() as AddressInfo;

    try {
      const cfg: SmtpConfig = {
        host: '127.0.0.1',
        port,
        security: 'starttls',
        username: 'digest@mail.lumiogames.cn',
        password: 'secret',
        fromAddress: 'digest@mail.lumiogames.cn',
        fromHeader: '<digest@mail.lumiogames.cn>',
      };
      const res = await sendSmtpMail(
        cfg,
        {
          to: 'reader@example.com',
          subject: 'Hello',
          text: 'Hi',
          html: '<p>Hi</p>',
          idempotencyKey: 'wire-test',
        },
        AbortSignal.timeout(5000),
        { maxRetries: 1, retryDelayMs: 0 },
      );

      expect(connections).toBe(2);
      expect(seenEhlo).toEqual(['EHLO mail.lumiogames.cn', 'EHLO mail.lumiogames.cn']);
      expect(res.ok).toBe(false);
      expect(res.status).toBe(554);
      expect(res.error).toContain('Reject by content spam');
      expect(res.error).not.toContain('reader@example.com');
      expect(res.error).toContain('[redacted-email]');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
