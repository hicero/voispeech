import type { SupabaseClient } from '@supabase/supabase-js';
import { listLessonProgress } from '@/lib/progress';
import { listPracticeRecords } from '@/lib/practice';

/** XHR upload against Supabase Storage REST with real progress + abort. */
export async function uploadToLessonBucketXHR(
  client: SupabaseClient,
  bucket: string,
  storagePath: string,
  file: File,
  onProgress?: (pct: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const { data: sessionData } = await client.auth.getSession();
  const token = sessionData.session?.access_token;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!token || !base || !anon) {
    throw new Error('no-session');
  }
  const url = `${base.replace(/\/$/, '')}/storage/v1/object/${bucket}/${storagePath
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    xhr.setRequestHeader('apikey', anon);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.setRequestHeader('x-upsert', 'true');
    if (signal) {
      if (signal.aborted) {
        reject(new DOMException('aborted', 'AbortError'));
        return;
      }
      signal.addEventListener('abort', () => xhr.abort(), { once: true });
    }
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onProgress?.(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new Error(`storage ${xhr.status}: ${xhr.responseText.slice(0, 200)}`));
      }
    };
    xhr.onerror = () => reject(new Error('network error during upload'));
    xhr.onabort = () => reject(new DOMException('aborted', 'AbortError'));
    xhr.send(file);
  });
}

export function isAbortError(err: unknown): boolean {
  return (
    (err instanceof DOMException && err.name === 'AbortError') ||
    (err instanceof Error && /abort/i.test(err.message))
  );
}

/** P0-2 audit row */
export type AuditLogRow = {
  id: string;
  created_at: string;
  operator_email: string;
  target_user_id: string;
  target_email: string;
  action: string;
  before_status: string | null;
  after_status: string | null;
  period_days: number | null;
  expires_at: string | null;
  reason: string;
};

function mapAudit(raw: unknown): AuditLogRow | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = r.id == null ? '' : String(r.id);
  if (!id) return null;
  const str = (v: unknown): string => (typeof v === 'string' ? v : '');
  const strNull = (v: unknown): string | null => (typeof v === 'string' ? v : null);
  const numNull = (v: unknown): number | null =>
    typeof v === 'number' && Number.isFinite(v) ? v : null;
  return {
    id,
    created_at: str(r.created_at),
    operator_email: str(r.operator_email),
    target_user_id: str(r.target_user_id),
    target_email: str(r.target_email),
    action: str(r.action),
    before_status: strNull(r.before_status),
    after_status: strNull(r.after_status),
    period_days: numNull(r.period_days),
    expires_at: strNull(r.expires_at),
    reason: str(r.reason),
  };
}

export async function listAuditLogs(
  client: SupabaseClient,
  userId?: string,
  limit = 100,
): Promise<AuditLogRow[]> {
  let q = client
    .from('voispeech_admin_audit_logs')
    .select(
      'id,created_at,operator_email,target_user_id,target_email,action,before_status,after_status,period_days,expires_at,reason',
    )
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 200));
  if (userId) q = q.eq('target_user_id', userId);
  const { data, error } = await q;
  if (error) throw error;
  return (data || []).map(mapAudit).filter((x): x is AuditLogRow => x != null);
}

/** P1-1 member learning snapshot (admin read-only; empty arrays when RLS/table missing). */
export async function getMemberLearning(
  client: SupabaseClient,
  userId: string,
): Promise<{ progress: Awaited<ReturnType<typeof listLessonProgress>>; practice: Awaited<ReturnType<typeof listPracticeRecords>> }> {
  const [progress, practice] = await Promise.all([
    listLessonProgress(client, userId).catch(() => []),
    listPracticeRecords(client, userId).catch(() => []),
  ]);
  return { progress, practice };
}

/** P0-4 community admin list (flat, newest first). */
export type AdminCommunityRow = {
  id: string;
  user_id: string;
  channel: string;
  body: string;
  created_at: string;
  parent_id: string | null;
};

export async function listCommunityAdmin(
  client: SupabaseClient,
  channel?: string,
  limit = 100,
): Promise<AdminCommunityRow[]> {
  let q = client
    .from('voispeech_community_posts')
    .select('id,user_id,channel,body,created_at,parent_id')
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 200));
  if (channel) q = q.eq('channel', channel);
  const { data, error } = await q;
  if (error) throw error;
  return (data || [])
    .map((r) => {
      const row = r as Record<string, unknown>;
      const id = row.id == null ? '' : String(row.id);
      if (!id) return null;
      return {
        id,
        user_id: row.user_id == null ? '' : String(row.user_id),
        channel: typeof row.channel === 'string' ? row.channel : '',
        body: typeof row.body === 'string' ? row.body : '',
        created_at: typeof row.created_at === 'string' ? row.created_at : '',
        parent_id:
          row.parent_id == null || row.parent_id === '' ? null : String(row.parent_id),
      } as AdminCommunityRow;
    })
    .filter((x): x is AdminCommunityRow => x != null);
}

/** P0-6 payment records (read-only; empty until a trusted backend writes rows). */
export type PaymentRecordRow = {
  id: string;
  created_at: string;
  user_id: string | null;
  email: string;
  order_id: string;
  amount_krw: number;
  status: string;
  method: string;
  receipt_url: string;
  note: string;
};

export async function listPaymentRecords(
  client: SupabaseClient,
  limit = 100,
): Promise<PaymentRecordRow[]> {
  const { data, error } = await client
    .from('voispeech_payment_records')
    .select('id,created_at,user_id,email,order_id,amount_krw,status,method,receipt_url,note')
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 200));
  if (error) throw error;
  return (data || []).map((r) => {
    const row = r as Record<string, unknown>;
    return {
      id: row.id == null ? '' : String(row.id),
      created_at: typeof row.created_at === 'string' ? row.created_at : '',
      user_id: row.user_id == null ? null : String(row.user_id),
      email: typeof row.email === 'string' ? row.email : '',
      order_id: typeof row.order_id === 'string' ? row.order_id : '',
      amount_krw: typeof row.amount_krw === 'number' ? row.amount_krw : 0,
      status: typeof row.status === 'string' ? row.status : '',
      method: typeof row.method === 'string' ? row.method : '',
      receipt_url: typeof row.receipt_url === 'string' ? row.receipt_url : '',
      note: typeof row.note === 'string' ? row.note : '',
    } as PaymentRecordRow;
  });
}

/** P1-8 site settings */
export async function getSiteSettings(
  client: SupabaseClient,
): Promise<Record<string, string>> {
  const { data, error } = await client.from('voispeech_site_settings').select('key,value');
  if (error) throw error;
  const out: Record<string, string> = {};
  for (const r of data || []) {
    const row = r as Record<string, unknown>;
    if (typeof row.key === 'string') out[row.key] = typeof row.value === 'string' ? row.value : '';
  }
  return out;
}

export async function setSiteSetting(
  client: SupabaseClient,
  key: string,
  value: string,
  updatedBy: string,
): Promise<void> {
  const { error } = await client
    .from('voispeech_site_settings')
    .upsert({ key, value, updated_by: updatedBy, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export const SITE_SETTING_LABELS: Record<string, string> = {
  contact_url: '상담 URL',
  oneday_frip_url: '원데이 신청 · 프립 URL',
  oneday_somssidang_url: '원데이 신청 · 솜씨당 URL',
  oneday_danggeun_url: '원데이 신청 · 당근 URL',
  trial_notice: '체험 운영 안내 문구',
};

/** P1-9 promo codes */
export type PromoCodeRow = {
  id: string;
  code: string;
  period_days: number;
  max_uses: number | null;
  used_count: number;
  active: boolean;
  note: string;
  created_at: string;
  expires_at: string | null;
};

export async function listPromoCodes(client: SupabaseClient): Promise<PromoCodeRow[]> {
  const { data, error } = await client
    .from('voispeech_promo_codes')
    .select('id,code,period_days,max_uses,used_count,active,note,created_at,expires_at')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data || []).map((r) => {
    const row = r as Record<string, unknown>;
    return {
      id: row.id == null ? '' : String(row.id),
      code: typeof row.code === 'string' ? row.code : '',
      period_days: typeof row.period_days === 'number' ? row.period_days : 7,
      max_uses: typeof row.max_uses === 'number' ? row.max_uses : null,
      used_count: typeof row.used_count === 'number' ? row.used_count : 0,
      active: row.active !== false,
      note: typeof row.note === 'string' ? row.note : '',
      created_at: typeof row.created_at === 'string' ? row.created_at : '',
      expires_at: typeof row.expires_at === 'string' ? row.expires_at : null,
    } as PromoCodeRow;
  });
}

export function makePromoCode(prefix = 'VDAY'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  const buf = new Uint32Array(6);
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    crypto.getRandomValues(buf);
    for (const n of buf) rand += chars[n % chars.length];
  } else {
    for (let i = 0; i < 6; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${rand}`;
}

export async function createPromoCode(
  client: SupabaseClient,
  input: { code: string; period_days: number; max_uses: number | null; note: string; expires_at: string | null },
): Promise<void> {
  const { error } = await client.from('voispeech_promo_codes').insert({
    code: input.code.trim().toUpperCase(),
    period_days: input.period_days,
    max_uses: input.max_uses,
    note: input.note,
    expires_at: input.expires_at,
  });
  if (error) throw error;
}

export async function setPromoActive(
  client: SupabaseClient,
  id: string,
  active: boolean,
): Promise<void> {
  const { error } = await client.from('voispeech_promo_codes').update({ active }).eq('id', id);
  if (error) throw error;
}

/** P1-7 storage inventory (top-level prefix walk, best-effort). */
export type StorageObjectInfo = { name: string; path: string; size: number };

export async function listLessonBucketObjects(
  client: SupabaseClient,
  prefix = '',
): Promise<StorageObjectInfo[]> {
  const out: StorageObjectInfo[] = [];
  async function walk(path: string) {
    const { data, error } = await client.storage.from('voispeech-lessons').list(path || undefined, {
      limit: 200,
    });
    if (error) throw error;
    for (const e of data || []) {
      const entry = e as { name: string; id?: string | null; metadata?: { size?: number } | null };
      if (!entry.name) continue;
      const full = path ? `${path}/${entry.name}` : entry.name;
      if (entry.id == null) {
        await walk(full);
      } else {
        out.push({
          name: entry.name,
          path: full,
          size: typeof entry.metadata?.size === 'number' ? entry.metadata.size : 0,
        });
      }
    }
  }
  await walk(prefix);
  return out;
}

/** CSV helper (P1-6). */
export function toCsv(rows: string[][]): string {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return rows.map((r) => r.map(esc).join(',')).join('\r\n');
}
