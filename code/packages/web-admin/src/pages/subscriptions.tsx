import { useEffect, useState } from 'preact/hooks';
import { Tag } from '@opennote/ui';
import {
  api,
  type DigestPreviewResponse,
  type DigestSendResponse,
  type DigestStatusResponse,
  type SubscriberRow,
  type SubscriberCounts,
} from '../api.js';
import { WsEStyles } from '../components/ws-e-styles.js';

function fmtTs(iso: string): string {
  return iso.replace('T', ' ').slice(0, 19);
}

function fmtBotResult(r: { ok: boolean; status: number } | { skipped: true; reason: string }): string {
  if ('skipped' in r) return `跳过 (${r.reason})`;
  return r.ok ? `✅ 成功 (HTTP ${r.status})` : `❌ 失败 (HTTP ${r.status})`;
}

export function SubscriptionsPage() {
  const [list, setList] = useState<SubscriberRow[] | null>(null);
  const [counts, setCounts] = useState<SubscriberCounts | null>(null);
  const [activeOnly, setActiveOnly] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Digest status, preview & send state
  const [digestStatus, setDigestStatus] = useState<DigestStatusResponse | null>(null);
  const [windowHours, setWindowHours] = useState<number>(24);
  const [includeAllWiki, setIncludeAllWiki] = useState(false);
  const [preview, setPreview] = useState<DigestPreviewResponse | null>(null);
  const [sendResult, setSendResult] = useState<DigestSendResponse | null>(null);
  const [digestBusy, setDigestBusy] = useState(false);
  const [copiedForward, setCopiedForward] = useState(false);
  const [newQqGroupId, setNewQqGroupId] = useState('');

  const load = async () => {
    setError(null);
    try {
      const [r, st] = await Promise.all([
        api.subscribers.list(activeOnly),
        api.digest.status().catch(() => null),
      ]);
      setList(r.subscribers);
      setCounts(r.counts);
      if (st) setDigestStatus(st);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [activeOnly]);

  const onAdd = async (e: Event) => {
    e.preventDefault();
    const email = newEmail.trim().toLowerCase();
    if (!email) return;
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const r = await api.subscribers.add(email);
      setNewEmail('');
      setInfo(r.already ? `${email} 已经在订阅列表中` : `已添加 ${email}`);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onUnsubscribe = async (email: string) => {
    if (!confirm(`将 ${email} 标记为已退订?`)) return;
    try {
      await api.subscribers.unsubscribe(email);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const onDelete = async (email: string) => {
    if (!confirm(`永久删除订阅者 ${email} 的记录?`)) return;
    try {
      await api.subscribers.delete(email);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const digestOpts = () => ({
    since: new Date(Date.now() - windowHours * 3600_000).toISOString(),
    includeAllWikiUpdates: includeAllWiki,
  });

  const onPreviewDigest = async () => {
    setDigestBusy(true);
    setError(null);
    setSendResult(null);
    try {
      const r = await api.digest.preview(digestOpts());
      setPreview(r);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDigestBusy(false);
    }
  };

  const onSendDigest = async () => {
    if (!confirm(`确认立即向所有已配置渠道（邮箱 + 飞书/QQ/Discord 机器人）推送近 ${windowHours} 小时的更新日报？`)) return;
    setDigestBusy(true);
    setError(null);
    try {
      const r = await api.digest.send(digestOpts());
      setPreview(r);
      setSendResult(r);
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDigestBusy(false);
    }
  };

  const onCopyForward = async () => {
    const text = preview?.payloads.qq.message;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedForward(true);
      setTimeout(() => setCopiedForward(false), 1800);
    } catch {
      setError('复制失败，请手动选中文本框复制');
    }
  };

  const onAddQqGroup = async (e: Event) => {
    e.preventDefault();
    const id = newQqGroupId.trim();
    if (!id) return;
    setError(null);
    try {
      await api.digest.addQqGroup(id);
      setNewQqGroupId('');
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const onRemoveQqGroup = async (openid: string) => {
    if (!confirm(`移除 QQ 群绑定 ${openid}？`)) return;
    try {
      await api.digest.removeQqGroup(openid);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const exportCsv = () => {
    if (!list) return;
    const rows = ['email,source,subscribed_at,unsubscribed_at'];
    for (const s of list) {
      rows.push([s.email, s.source, s.subscribed_at, s.unsubscribed_at ?? ''].join(','));
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ch = digestStatus?.channels;
  const sched = digestStatus?.schedule;

  return (
    <div class="ws-e">
      <WsEStyles />
      <div class="ws-e__header">
        <h1 class="ws-e__h1"><span aria-hidden="true">📬 </span>订阅与每日推送</h1>
        <p class="ws-e__lead">
          管理本地邮箱订阅者与多渠道每日聚合推送（阿里云 SMTP / Resend、飞书话题群、QQ 官方机器人 / OneBot、Discord）。
          新博客文章自动纳入日报；知识库文档仅在 frontmatter 标记 <code>notify: true</code> 时纳入，避免日常修错字刷屏。
        </p>
      </div>

      {/* 每日聚合推送面板 */}
      <section class="ws-e__panel" aria-labelledby="digest-h">
        <header class="ws-e__panel-head">
          <h2 id="digest-h">🔔 每日聚合推送（Daily Digest）</h2>
          {sched && (
            <span class="hf-tiny hf-muted">
              {sched.enabled
                ? `定时：每日 ${sched.schedule} (${sched.timezone})`
                : '定时推送已关闭'}
              {sched.lastRun ? ` · 上次自动运行：${fmtTs(sched.lastRun.ran_at)}（${sched.lastRun.items_count} 条）` : ''}
            </span>
          )}
        </header>

        {ch && (
          <div style={{ display: 'flex', gap: 10, padding: '12px 12px 4px', flexWrap: 'wrap', alignItems: 'center' }}>
            <Tag tone={ch.email.configured ? 'ok' : 'warn'}>
              📧 邮件：{ch.email.configured ? `${ch.email.provider === 'smtp' ? 'SMTP' : 'Resend'} (${ch.email.from ?? ''})` : '未配置'}
            </Tag>
            <Tag tone={ch.feishu.configured ? 'ok' : 'warn'}>
              🐦 飞书群：{ch.feishu.configured ? '已配置' : '未配置'}
            </Tag>
            <Tag tone={ch.qq.configured && ch.qq.groupCount > 0 ? 'ok' : 'warn'}>
              🐧 QQ 机器人：{!ch.qq.configured ? '未配置' : ch.qq.mode === 'official' ? `官方 API（已绑 ${ch.qq.groupCount} 群）` : `${ch.qq.mode}（${ch.qq.groupCount} 群）`}
            </Tag>
            <Tag tone={ch.discord.configured ? 'ok' : 'warn'}>
              👾 Discord：{ch.discord.configured ? '已配置' : '未配置'}
            </Tag>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, padding: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <label class="hf-tiny" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            时间窗口
            <select
              value={String(windowHours)}
              onChange={(e) => setWindowHours(Number((e.target as HTMLSelectElement).value))}
              style={{ padding: '4px 8px' }}
            >
              <option value="24">近 24 小时</option>
              <option value="72">近 3 天</option>
              <option value="168">近 7 天</option>
            </select>
          </label>
          <label class="hf-tiny" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <input
              type="checkbox"
              checked={includeAllWiki}
              onChange={(e) => setIncludeAllWiki((e.target as HTMLInputElement).checked)}
            />
            包含未标 notify 的 Wiki 修改
          </label>
          <button type="button" class="ws-e__row-btn" onClick={onPreviewDigest} disabled={digestBusy}>
            {digestBusy ? '处理中…' : '预览本期更新'}
          </button>
          <button type="button" class="primary" onClick={onSendDigest} disabled={digestBusy}>
            立即推送全渠道
          </button>
        </div>

        {preview && (
          <div style={{ padding: '0 12px 12px' }}>
            <p class="hf-tiny hf-muted" style={{ margin: '0 0 8px' }}>
              匹配到 <strong>{preview.items.length}</strong> 条更新，活跃邮箱订阅者 <strong>{preview.subscriberCount}</strong> 人。
            </p>
            {preview.items.length > 0 ? (
              <>
                <ul style={{ margin: '0 0 10px', paddingLeft: 18, fontSize: 13 }}>
                  {preview.items.map((item) => (
                    <li key={item.url}>
                      <span>{item.section === 'docs' ? '📘' : '📝'} </span>
                      <a href={item.url} target="_blank" rel="noopener">{item.title}</a>
                      {item.changelog ? <span class="hf-muted"> — {item.changelog}</span> : null}
                    </li>
                  ))}
                </ul>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span class="hf-tiny hf-muted">微信群 / QQ 群纯文本转发稿</span>
                  <button type="button" class="ws-e__row-btn" onClick={onCopyForward}>
                    {copiedForward ? '✓ 已复制' : '复制微信群转发文案'}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={5}
                  value={preview.payloads.qq.message}
                  style={{ width: '100%', fontFamily: 'monospace', fontSize: 12, padding: 8, boxSizing: 'border-box' }}
                />
              </>
            ) : (
              <p class="hf-tiny hf-muted">该时间窗口内没有新博客或标记 <code>notify: true</code> 的知识库更新（不会触发群发）。</p>
            )}

            {sendResult && (
              <div style={{ marginTop: 10, padding: 10, borderRadius: 6, border: '1px solid var(--line)', fontSize: 12 }}>
                <strong>推送回执（{sendResult.ok ? '全部正常' : '部分渠道异常'}）：</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                  <li>
                    邮件：{'skipped' in sendResult.email
                      ? `跳过 (${sendResult.email.reason})`
                      : `✅ 成功 ${sendResult.email.sent} / 失败 ${sendResult.email.failed} (${sendResult.email.provider ?? 'mail'})`}
                  </li>
                  <li>飞书群：{fmtBotResult(sendResult.bots.feishu)}</li>
                  <li>QQ 群：{fmtBotResult(sendResult.bots.qq)}</li>
                  <li>Discord：{fmtBotResult(sendResult.bots.discord)}</li>
                  <li>企业微信：{fmtBotResult(sendResult.bots.wecom)}</li>
                </ul>
              </div>
            )}
          </div>
        )}

        {ch?.qq.mode === 'official' && (
          <div style={{ borderTop: '1px solid var(--line)', padding: 12 }}>
            <div class="hf-tiny hf-muted" style={{ marginBottom: 6 }}>
              QQ 官方机器人已绑定群（拉进群或在群里 <code>@机器人</code> 会通过 <code>/api/webhooks/qq-bot</code> 自动登记 <code>group_openid</code>，也可手工录入）：
            </div>
            <form onSubmit={onAddQqGroup} style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="手动添加 group_openid…"
                value={newQqGroupId}
                onInput={(e) => setNewQqGroupId((e.target as HTMLInputElement).value)}
                style={{ flex: '1 1 220px', minHeight: 30, padding: '4px 8px' }}
              />
              <button type="submit" class="ws-e__row-btn">绑定群</button>
            </form>
            {ch.qq.groups.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12 }}>
                {ch.qq.groups.map((g) => (
                  <li key={g.group_openid} style={{ marginBottom: 4 }}>
                    <code>{g.group_openid}</code>{' '}
                    <span class="hf-muted">({g.enabled ? '启用' : '已移出'} · {g.last_event ?? 'manual'})</span>{' '}
                    <button type="button" class="ws-e__row-btn ws-e__row-btn--danger" onClick={() => onRemoveQqGroup(g.group_openid)}>移除</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* 统计 */}
      <section class="ws-e__panel" aria-label="订阅统计">
        <div style={{ display: 'flex', gap: 16, padding: 12, flexWrap: 'wrap' }}>
          <Stat label="活跃" value={counts?.active ?? 0} tone="ok" />
          <Stat label="已退订" value={counts?.unsubscribed ?? 0} tone="warn" />
          <Stat label="累计" value={counts?.total ?? 0} />
          <div class="hf-grow" />
          <button
            type="button"
            class="ws-e__row-btn"
            onClick={exportCsv}
            disabled={!list || list.length === 0}
            aria-label="导出 CSV"
          >
            导出 CSV
          </button>
        </div>
      </section>

      {/* 添加 */}
      <section class="ws-e__panel" aria-labelledby="sub-add-h">
        <header class="ws-e__panel-head">
          <h2 id="sub-add-h">手动添加</h2>
        </header>
        <form
          onSubmit={onAdd}
          style={{ display: 'flex', gap: 8, padding: 12, flexWrap: 'wrap', alignItems: 'center' }}
        >
          <input
            type="email"
            placeholder="email@example.com"
            aria-label="订阅邮箱"
            value={newEmail}
            onInput={(e) => setNewEmail((e.target as HTMLInputElement).value)}
            style={{ flex: '1 1 240px', minHeight: 32, padding: '6px 10px' }}
            required
          />
          <button type="submit" class="primary" disabled={busy}>
            {busy ? '提交中…' : '添加订阅者'}
          </button>
        </form>
      </section>

      {info && <p role="status" aria-live="polite" class="hf-tiny hf-muted">{info}</p>}
      {error && <p role="alert" class="error">{error}</p>}

      {/* 列表 */}
      <section aria-labelledby="sub-h" class="ws-e__panel">
        <header class="ws-e__panel-head">
          <h2 id="sub-h">订阅者</h2>
          <label class="hf-tiny" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(e) => setActiveOnly((e.target as HTMLInputElement).checked)}
            />
            仅显示活跃
          </label>
        </header>

        {list === null ? (
          <p role="status" aria-live="polite" class="ws-e__empty">loading…</p>
        ) : list.length === 0 ? (
          <p class="ws-e__empty">还没有订阅者。</p>
        ) : (
          <div class="ws-e__table-wrap">
            <table class="ws-e__table" aria-label="订阅者列表">
              <thead>
                <tr>
                  <th scope="col">邮箱</th>
                  <th scope="col">来源</th>
                  <th scope="col">状态</th>
                  <th scope="col">订阅时间</th>
                  <th scope="col">退订时间</th>
                  <th scope="col"><span class="sr-only">操作</span></th>
                </tr>
              </thead>
              <tbody>
                {list.map((s) => {
                  const active = !s.unsubscribed_at;
                  return (
                    <tr key={s.email} class={active ? '' : 'ws-e__row--dim'}>
                      <td data-label="邮箱"><code class="hf-mono hf-tiny">{s.email}</code></td>
                      <td data-label="来源"><span class="hf-mono hf-tiny hf-muted">{s.source}</span></td>
                      <td data-label="状态">
                        {active ? <Tag tone="ok">活跃</Tag> : <Tag tone="warn">退订</Tag>}
                      </td>
                      <td data-label="订阅时间" class="hf-mono hf-tiny hf-muted">{fmtTs(s.subscribed_at)}</td>
                      <td data-label="退订时间" class="hf-mono hf-tiny hf-muted">{s.unsubscribed_at ? fmtTs(s.unsubscribed_at) : '—'}</td>
                      <td data-label="操作">
                        {active && (
                          <button
                            type="button"
                            class="ws-e__row-btn"
                            onClick={() => onUnsubscribe(s.email)}
                          >
                            退订
                          </button>
                        )}{' '}
                        <button
                          type="button"
                          class="ws-e__row-btn ws-e__row-btn--danger"
                          onClick={() => onDelete(s.email)}
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: 'ok' | 'warn' }) {
  const color = tone === 'ok' ? 'var(--ok)' : tone === 'warn' ? 'var(--warn)' : 'var(--ink-1)';
  return (
    <div>
      <div class="hf-tiny hf-muted" style={{ textTransform: 'uppercase', letterSpacing: '.05em' }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}
