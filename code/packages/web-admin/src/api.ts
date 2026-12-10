import type {
  AdminSettings,
  AdminSettingsPatch,
  AnalyticsOverview,
  AnalyticsRange,
  ArticleAnalytics,
  TimeSeriesPoint,
} from '@opennote/core';

export type Visibility = 'public' | 'unlisted' | 'link-only' | 'private';

export interface NoteSummary {
  slug: string;
  title: string;
  visibility: Visibility;
  searchable: boolean;
  short_id: string | null;
  updated_at: string;
  word_count: number;
  /** v0.7+:vault 相对路径,目录浏览要用。老 server 可能不返回,前端做防御。 */
  source_path?: string;
}

export interface FolderEntry {
  name: string;
  /** vault 相对路径,'/' 分隔,无前后斜杠;根目录是 '' */
  path: string;
  note_count: number;
  updated_at: string | null;
  /** 当前目录卡(含其子目录)下所有笔记按可见性聚合的计数 */
  visibility_counts?: VisibilityCounts;
}

export type VisibilityCounts = Record<Visibility | 'all', number>;

export interface FolderTreeResponse {
  path: string;
  breadcrumbs: { name: string; path: string }[];
  folders: FolderEntry[];
  notes: NoteSummary[];
  /** 当前路径(含子目录)下所有笔记按可见性聚合的计数,用于 chip 筛选 */
  visibility_counts?: VisibilityCounts;
}

export interface SyncDiagnostics {
  files_scanned: number;
  parse_failed: { source_path: string; message: string }[];
  normalize_warnings: { source_path: string; message: string }[];
  slug_conflicts: { source_path: string; desired: string; final: string }[];
  process_failed: { source_path: string; slug: string; message: string }[];
  removed_slugs: string[];
}

export interface SyncDiagnosticsResponse {
  /** 上次 syncAll 完成的时间戳;从未跑过则为 null */
  at: string | null;
  diag: SyncDiagnostics;
}

export interface NoteDetail {
  slug: string;
  title: string;
  summary: string | null;
  body_html: string;
  visibility: Visibility;
  searchable: 0 | 1;
  seo_indexable: 0 | 1;
  rss_includable: 0 | 1;
  featured_on_home: 0 | 1;
  short_id: string | null;
  source_path: string;
  word_count: number;
  reading_minutes: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  scheduled_at: string | null;
  cover: string | null;
  tags: string[];
}

export interface IdleShortLinkItem {
  short_id: string;
  slug: string;
  created_at: string;
  last_accessed_at: string | null;
}

export interface IdleShortLinksResponse {
  count: number;
  days: number;
  items: IdleShortLinkItem[];
}

export interface ShortLinkInfo {
  short_id: string;
  has_password: boolean;
  access_count: number;
  last_accessed_at: string | null;
}


export interface HealthInfo {
  ok: boolean;
  note_count: number;
  visibility_counts: Record<Visibility, number>;
}

export interface DigestItem {
  section: 'posts' | 'docs';
  slug: string;
  title: string;
  url: string;
  timestamp: string;
  changelog?: string;
}

export interface DigestPreviewResponse {
  items: DigestItem[];
  payloads: {
    wecom: { msgtype: 'markdown'; markdown: { content: string } };
    feishu: unknown;
    qq: { message: string; title: string; items: DigestItem[] };
    discord: unknown;
  };
  subscriberCount: number;
}

export interface DigestSendResponse extends DigestPreviewResponse {
  email: { sent: number; failed: number; provider?: 'smtp' | 'resend' } | { skipped: true; reason: string };
  bots: Record<'wecom' | 'feishu' | 'qq' | 'discord', { ok: boolean; status: number } | { skipped: true; reason: string }>;
  ok: boolean;
}

export interface QqBotGroupRow {
  group_openid: string;
  added_at: string;
  last_event: string | null;
  enabled: number;
}

export interface DigestStatusResponse {
  channels: {
    email: { configured: boolean; provider: 'smtp' | 'resend' | null; host?: string; from?: string };
    feishu: { configured: boolean };
    qq: { configured: boolean; mode: 'official' | 'onebot' | 'webhook' | null; allowUrls?: boolean; groupCount: number; groups: QqBotGroupRow[] };
    wecom: { configured: boolean };
    discord: { configured: boolean };
  };
  schedule: {
    enabled: boolean;
    schedule: string;
    hour: number;
    minute: number;
    timezone: string;
    lastRun: { run_date: string; ran_at: string; items_count: number; ok: number } | null;
  };
}

export interface AuditEntry {
  id: number;
  ts: string;
  actor: string;
  action: string;
  target: string | null;
  ip: string | null;
  /** WS-E:用于行内展开 diff */
  diff?: string | null;
  ua?: string | null;
}

/** WS-E:tokens 行(对应 server.tokens.list 的返回) */
export interface TokenRow {
  id: number;
  name: string;
  scope: 'read' | 'write' | 'admin';
  created_at: string;
  expires_at: string | null;
  last_used_at: string | null;
  revoked_at: string | null;
}

/** WS-E:webhook 行 */
export interface WebhookRow {
  id: number;
  url: string;
  secret?: string;
  events: string;
  created_at: string;
  disabled_at: string | null;
}

export interface AuditListOpts {
  limit?: number;
  /** 精确匹配 actor */
  actor?: string;
  /** 前缀匹配,如 'auth.' / 'note.' */
  action_prefix?: string;
}

export interface WebhookDelivery {
  id: number;
  webhook_id: number;
  event_kind: string;
  payload: string;
  status: number | null;
  response: string | null;
  attempt: number;
  attempted_at: string;
  /** ISO date,null = 不再重试 */
  next_attempt_at: string | null;
}

export interface VaultAttachment {
  rel_path: string;
  filename: string;
  bytes: number;
  mime: string;
  modified_at: string;
}

export interface MediaItem {
  id: string;
  filename: string;
  mime: string;
  bytes: number;
  url: string;
  uploaded_at: string;
  reference_count: number;
}

export interface MediaListPage {
  items: MediaItem[];
  next_cursor: string | null;
}

export interface MediaReference {
  slug: string;
  title: string;
}

export type OgTemplate = 'minimal' | 'newspaper' | 'terminal' | 'magazine';

export interface OgPreviewParams {
  slug: string;
  template: OgTemplate;
  overrides?: Record<string, string>;
}

export interface BackupJob {
  id: string;
  status: 'pending' | 'running' | 'done' | 'failed';
  progress: number;
  bytes: number | null;
  download_url: string | null;
  error: string | null;
  created_at: string;
  finished_at: string | null;
}

export interface TagCount { tag: string; count: number }
export interface TaggedNote {
  slug: string;
  title: string;
  visibility: Visibility;
  updated_at: string;
}

export type CommentStatus = 'pending' | 'approved' | 'rejected' | 'spam';
export interface CommentRow {
  id: number;
  slug: string;
  author: string;
  email: string | null;
  website: string | null;
  body: string;
  status: CommentStatus;
  ip_hash: string | null;
  ua: string | null;
  created_at: string;
  moderated_at: string | null;
}
export interface CommentCounts {
  pending: number;
  approved: number;
  rejected: number;
  spam: number;
}

export interface SubscriberRow {
  email: string;
  source: string;
  subscribed_at: string;
  unsubscribed_at: string | null;
  ip_hash: string | null;
}
export interface SubscriberCounts {
  total: number;
  active: number;
  unsubscribed: number;
}

async function req(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(path, { credentials: 'same-origin', ...init });
  return res;
}

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: { code?: string; message?: string } };
    const msg = body?.error?.message ?? body?.error?.code ?? `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  async me(): Promise<{ authenticated: boolean }> {
    return jsonOrThrow(await req('/api/auth/me'));
  },
  async login(password: string): Promise<void> {
    await jsonOrThrow(
      await req('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      }),
    );
  },
  async logout(): Promise<void> {
    await req('/api/auth/logout', { method: 'POST' });
  },
  async changePassword(currentPassword: string, newPassword: string): Promise<{ ok: true; has_stored_password: boolean }> {
    return jsonOrThrow(
      await req('/api/admin/auth/password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      }),
    );
  },
  async health(): Promise<HealthInfo> {
    return jsonOrThrow(await req('/api/health'));
  },
  async listNotes(): Promise<{ notes: NoteSummary[] }> {
    return jsonOrThrow(await req('/api/admin/notes'));
  },
  async notesTree(path = ''): Promise<FolderTreeResponse> {
    const qs = path ? `?path=${encodeURIComponent(path)}` : '';
    return jsonOrThrow(await req(`/api/admin/notes/tree${qs}`));
  },
  async syncDiagnostics(): Promise<SyncDiagnosticsResponse> {
    return jsonOrThrow(await req('/api/admin/sync/diagnostics'));
  },
  async getNote(slug: string): Promise<{
    note: NoteDetail;
    backlinks: { src_slug: string; title: string }[];
    outlinks: { dst_slug: string; title: string }[];
    short_link: ShortLinkInfo | null;
  }> {
    return jsonOrThrow(await req(`/api/admin/notes/${encodeURIComponent(slug)}`));
  },
  async patchMeta(
    slug: string,
    patch: {
      visibility?: Visibility;
      searchable?: boolean;
      seo_indexable?: boolean;
      rss_includable?: boolean;
      featured_on_home?: boolean;
      scheduled_at?: string | null;
    },
  ): Promise<void> {
    await jsonOrThrow(
      await req(`/api/admin/notes/${encodeURIComponent(slug)}/meta`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(patch),
      }),
    );
  },
  async deleteNote(slug: string): Promise<void> {
    await jsonOrThrow(
      await req(`/api/admin/notes/${encodeURIComponent(slug)}`, { method: 'DELETE' }),
    );
  },
  /** 生成短链(若已存在则原样返回);用 rotate=true 强制旋转。返回 short_id。 */
  async createShortLink(
    slug: string,
    opts: { rotate?: boolean } = {},
  ): Promise<{ short_id: string; rotated: boolean }> {
    return jsonOrThrow(
      await req(`/api/admin/notes/${encodeURIComponent(slug)}/short-link`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rotate: !!opts.rotate }),
      }),
    );
  },
  async rotateShortLink(slug: string): Promise<{ short_id: string; rotated: boolean }> {
    return this.createShortLink(slug, { rotate: true });
  },
  async idleShortLinks(days = 30): Promise<IdleShortLinksResponse> {
    return jsonOrThrow(await req(`/api/admin/short-links/idle?days=${days}`));
  },
  async getShortLink(shortId: string): Promise<ShortLinkInfo> {
    return jsonOrThrow(
      await req(`/api/admin/short-links/${encodeURIComponent(shortId)}`),
    );
  },
  async setShortLinkPassword(shortId: string, password: string | null): Promise<{ ok: true; has_password: boolean }> {
    return jsonOrThrow(
      await req(`/api/admin/short-links/${encodeURIComponent(shortId)}/password`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      }),
    );
  },
  async sync(): Promise<void> {
    await jsonOrThrow(await req('/api/admin/sync', { method: 'POST' }));
  },
  async restartFns(): Promise<{ ok: true }> {
    return jsonOrThrow(await req('/api/admin/fns/restart', { method: 'POST' }));
  },
  async audit(limit = 50): Promise<{ entries: AuditEntry[] }> {
    return jsonOrThrow(await req(`/api/admin/audit?limit=${limit}`));
  },
  /** WS-E:带 actor / action_prefix 过滤的审计列表 */
  async listAudit(opts: AuditListOpts = {}): Promise<{ entries: AuditEntry[] }> {
    const params = new URLSearchParams();
    if (opts.limit) params.set('limit', String(opts.limit));
    if (opts.actor) params.set('actor', opts.actor);
    if (opts.action_prefix) params.set('action_prefix', opts.action_prefix);
    const qs = params.toString();
    return jsonOrThrow(await req(`/api/admin/audit${qs ? `?${qs}` : ''}`));
  },
  /** WS-E:整合 config.yaml + features.yaml 的设置 */
  settings: {
    async get(): Promise<AdminSettings> {
      return jsonOrThrow(await req('/api/admin/settings'));
    },
    async patch(patch: AdminSettingsPatch): Promise<{ ok: true; patched: string[] }> {
      return jsonOrThrow(
        await req('/api/admin/settings', {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(patch),
        }),
      );
    },
  },
  analytics: {
    async overview(range: AnalyticsRange = '7d'): Promise<AnalyticsOverview> {
      return jsonOrThrow(await req(`/api/admin/analytics/overview?range=${range}`));
    },
    async timeseries(
      range: AnalyticsRange = '30d',
      metric: 'views' | 'unique_visitors' | 'avg_dwell' = 'views',
    ): Promise<{ range: AnalyticsRange; metric: string; points: TimeSeriesPoint[] }> {
      return jsonOrThrow(
        await req(`/api/admin/analytics/timeseries?range=${range}&metric=${metric}`),
      );
    },
    async article(slug: string): Promise<ArticleAnalytics> {
      return jsonOrThrow(
        await req(`/api/admin/analytics/posts/${encodeURIComponent(slug)}`),
      );
    },
  },
  async listTokens(): Promise<{ tokens: TokenRow[] }> {
    return jsonOrThrow(await req('/api/admin/tokens'));
  },
  async createToken(name: string, scope: 'admin', ttl_days = 90): Promise<{ id: number; token: string }> {
    return jsonOrThrow(await req('/api/admin/tokens', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, scope, ttl_days }) }));
  },
  async revokeToken(id: number): Promise<void> {
    await jsonOrThrow(await req(`/api/admin/tokens/${id}`, { method: 'DELETE' }));
  },
  async listWebhooks(): Promise<{ webhooks: WebhookRow[] }> {
    return jsonOrThrow(await req('/api/admin/webhooks'));
  },
  async createWebhook(url: string, events: string[], secret?: string): Promise<{ id: number; secret: string }> {
    return jsonOrThrow(
      await req('/api/admin/webhooks', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url, events, secret }),
      }),
    );
  },
  async deleteWebhook(id: number): Promise<void> {
    await jsonOrThrow(await req(`/api/admin/webhooks/${id}`, { method: 'DELETE' }));
  },
  /** WS-E:某 webhook 的最近投递历史 */
  async webhookDeliveries(id: number, limit = 20): Promise<{ deliveries: WebhookDelivery[] }> {
    return jsonOrThrow(
      await req(`/api/admin/webhooks/${id}/deliveries?limit=${limit}`),
    );
  },
  /** WS-E:重新投递某条历史 */
  async redeliverWebhook(id: number, eventId: number): Promise<{ ok: true }> {
    return jsonOrThrow(
      await req(`/api/admin/webhooks/${id}/redeliver/${eventId}`, { method: 'POST' }),
    );
  },

  // ---- media ----
  media: {
    async list(cursor?: string | null, limit = 50): Promise<MediaListPage> {
      const qs = new URLSearchParams();
      if (cursor) qs.set('cursor', cursor);
      qs.set('limit', String(limit));
      return jsonOrThrow(await req(`/api/admin/media?${qs.toString()}`));
    },
    async upload(file: File, onProgress?: (pct: number) => void): Promise<MediaItem> {
      // 用 XMLHttpRequest 以支持上传进度
      return new Promise<MediaItem>((resolve, reject) => {
        const fd = new FormData();
        fd.append('file', file);
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/admin/media');
        xhr.withCredentials = true;
        xhr.responseType = 'json';
        if (onProgress && xhr.upload) {
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) onProgress(e.loaded / e.total);
          };
        }
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.response as MediaItem);
          } else {
            const body = xhr.response as { error?: { message?: string; code?: string } } | null;
            const msg = body?.error?.message ?? body?.error?.code ?? `HTTP ${xhr.status}`;
            reject(new Error(msg));
          }
        };
        xhr.onerror = () => reject(new Error('network_error'));
        xhr.send(fd);
      });
    },
    async delete(id: string, force = false): Promise<void> {
      const qs = force ? '?force=1' : '';
      await jsonOrThrow(await req(`/api/admin/media/${encodeURIComponent(id)}${qs}`, { method: 'DELETE' }));
    },
    async refs(id: string): Promise<{ refs: MediaReference[] }> {
      return jsonOrThrow(await req(`/api/admin/media/${encodeURIComponent(id)}/refs`));
    },
    async vault(): Promise<{
      enabled: boolean;
      vault: string | null;
      items: VaultAttachment[];
    }> {
      return jsonOrThrow(await req('/api/admin/media/vault'));
    },
  },

  // ---- og ----
  og: {
    /** 返回 admin 预览的图片 URL(浏览器自己拉) */
    previewUrl(params: OgPreviewParams): string {
      const qs = new URLSearchParams();
      qs.set('slug', params.slug);
      qs.set('template', params.template);
      if (params.overrides) qs.set('overrides', JSON.stringify(params.overrides));
      return `/api/admin/og/preview?${qs.toString()}`;
    },
    publicUrl(slug: string, template?: OgTemplate): string {
      const qs = template ? `?template=${template}` : '';
      return `/og/${encodeURIComponent(slug)}.png${qs}`;
    },
  },

  // ---- backup ----
  backup: {
    async create(): Promise<BackupJob> {
      return jsonOrThrow(await req('/api/admin/backup', { method: 'POST' }));
    },
    async status(jobId: string): Promise<BackupJob> {
      return jsonOrThrow(await req(`/api/admin/backup/${encodeURIComponent(jobId)}/status`));
    },
    downloadUrl(jobId: string): string {
      return `/api/admin/backup/${encodeURIComponent(jobId)}/download`;
    },
  },

  // ---- tags ----
  tags: {
    async list(): Promise<{ tags: TagCount[] }> {
      return jsonOrThrow(await req('/api/admin/tags'));
    },
    async notesForTag(tag: string): Promise<{ tag: string; notes: TaggedNote[] }> {
      return jsonOrThrow(await req(`/api/admin/tags/${encodeURIComponent(tag)}`));
    },
  },

  // ---- comments ----
  comments: {
    async list(opts: { status?: CommentStatus; slug?: string; limit?: number } = {}): Promise<{
      counts: CommentCounts;
      comments: CommentRow[];
    }> {
      const qs = new URLSearchParams();
      if (opts.status) qs.set('status', opts.status);
      if (opts.slug) qs.set('slug', opts.slug);
      if (opts.limit) qs.set('limit', String(opts.limit));
      const q = qs.toString();
      return jsonOrThrow(await req(`/api/admin/comments${q ? `?${q}` : ''}`));
    },
    async setStatus(id: number, status: CommentStatus): Promise<void> {
      await jsonOrThrow(
        await req(`/api/admin/comments/${id}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ status }),
        }),
      );
    },
    async delete(id: number): Promise<void> {
      await jsonOrThrow(await req(`/api/admin/comments/${id}`, { method: 'DELETE' }));
    },
  },

  // ---- subscribers ----
  subscribers: {
    async list(activeOnly = false): Promise<{ counts: SubscriberCounts; subscribers: SubscriberRow[] }> {
      const qs = activeOnly ? '?active=1' : '';
      return jsonOrThrow(await req(`/api/admin/subscribers${qs}`));
    },
    async add(email: string, source = 'admin'): Promise<{ ok: true; already: boolean }> {
      return jsonOrThrow(
        await req('/api/admin/subscribers', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email, source }),
        }),
      );
    },
    async unsubscribe(email: string): Promise<void> {
      await jsonOrThrow(
        await req(`/api/admin/subscribers/${encodeURIComponent(email)}/unsubscribe`, {
          method: 'POST',
        }),
      );
    },
    async delete(email: string): Promise<void> {
      await jsonOrThrow(
        await req(`/api/admin/subscribers/${encodeURIComponent(email)}`, { method: 'DELETE' }),
      );
    },
  },

  // ---- digest ----
  digest: {
    async status(): Promise<DigestStatusResponse> {
      return jsonOrThrow(await req('/api/admin/digest/status'));
    },
    async preview(opts: { since?: string; includeAllWikiUpdates?: boolean } = {}): Promise<DigestPreviewResponse> {
      return jsonOrThrow(
        await req('/api/admin/digest/send', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ dryRun: true, ...opts }),
        }),
      );
    },
    async send(opts: { since?: string; includeAllWikiUpdates?: boolean } = {}): Promise<DigestSendResponse> {
      const r = await req('/api/admin/digest/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ dryRun: false, ...opts }),
      });
      const body = (await r.json().catch(() => null)) as DigestSendResponse | { error?: { message?: string; code?: string } } | null;
      if (body && 'ok' in body && 'bots' in body) return body;
      const msg = (body && 'error' in body && (body.error?.message ?? body.error?.code)) || `HTTP ${r.status}`;
      throw new Error(msg);
    },
    async addQqGroup(groupOpenId: string): Promise<{ ok: true; groups: QqBotGroupRow[] }> {
      return jsonOrThrow(
        await req('/api/admin/digest/qq-groups', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ group_openid: groupOpenId }),
        }),
      );
    },
    async removeQqGroup(groupOpenId: string): Promise<{ ok: true; groups: QqBotGroupRow[] }> {
      return jsonOrThrow(
        await req(`/api/admin/digest/qq-groups/${encodeURIComponent(groupOpenId)}`, { method: 'DELETE' }),
      );
    },
  },
};
