'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { getMemberClient } from '@/lib/member-client';
import {
  adminListMembers,
  adminSetSubscription,
  isVoiSpeechAdmin,
  type AdminMemberRow,
} from '@/lib/admin';
import {
  clearLessonThumbnail,
  createLesson,
  deleteLesson,
  lessonPublicUrl,
  listAllLessons,
  syncLessonSessions,
  updateLesson,
  uploadLessonThumbnail,
  uploadLessonVideo,
  uploadSessionVideo,
  type Lesson,
  type LessonAccess,
  type SessionDraft,
} from '@/lib/lessons';
import { TOSS_STATUS } from '@/lib/toss';
import {
  getMemberLearning,
  isAbortError,
  listAuditLogs,
  toCsv,
  uploadToLessonBucketXHR,
  type AuditLogRow,
} from '@/lib/admin-ext';
import type { LessonProgress } from '@/lib/progress';
import type { PracticeRecord } from '@/lib/practice';
import AdminBookingPanel from '@/components/AdminBookingPanel';
import AdminCommunityPanel from '@/components/AdminCommunityPanel';
import AdminOpsPanel from '@/components/AdminOpsPanel';
import AdminPaymentsPanel from '@/components/AdminPaymentsPanel';

const STATUS_LABELS: Record<string, string> = {
  inactive: '구독 전',
  active: '구독 중',
  past_due: '결제 확인 필요',
  expired: '만료',
  revoked: '이용종료',
};

type AdminTab = 'subscriptions' | 'lessons' | 'community' | 'payments' | 'booking' | 'ops';

type StatusConfirm = {
  userId: string;
  email: string;
  status: string;
  periodDays: number;
  customDate: string;
  reason: string;
};

type LessonFormState = {
  id: string | null;
  title: string;
  category: string;
  description: string;
  body: string;
  access: LessonAccess;
  sort_order: number;
  duration_label: string;
  published: boolean;
};

type SessionFormRow = SessionDraft & {
  file: File | null;
};

const SESSION_PRESETS = ['안내', '루틴', '노래에 적용'] as const;

const EMPTY_FORM: LessonFormState = {
  id: null,
  title: '',
  category: '기초',
  description: '',
  body: '',
  access: 'subscribers',
  sort_order: 1,
  duration_label: '',
  published: true,
};

function newSessionKey(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `s-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function blankSession(sortOrder: number, title = ''): SessionFormRow {
  return {
    id: null,
    key: newSessionKey(),
    sort_order: sortOrder,
    title,
    description: '',
    duration_label: '',
    published: true,
    storage_path: null,
    file: null,
  };
}

function sessionsFromLesson(l: Lesson): SessionFormRow[] {
  return (l.sessions || []).map((s) => ({
    id: s.id,
    key: s.id,
    sort_order: s.sort_order,
    title: s.title,
    description: s.description,
    duration_label: s.duration_label,
    published: s.published,
    storage_path: s.storage_path,
    file: null,
  }));
}

function renumberSessions(rows: SessionFormRow[]): SessionFormRow[] {
  return rows.map((s, i) => ({ ...s, sort_order: i }));
}

function nextSortOrder(lessons: Lesson[]): number {
  if (!lessons.length) return 1;
  const max = Math.max(...lessons.map((l) => Number(l.sort_order) || 0));
  return (Number.isFinite(max) ? max : lessons.length) + 1;
}

function blankForm(lessons: Lesson[]): LessonFormState {
  return { ...EMPTY_FORM, sort_order: nextSortOrder(lessons) };
}

function formatSeoul(iso: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
}

function shortStorageName(path: string | null | undefined): string {
  if (!path) return '';
  const parts = path.split('/').filter(Boolean);
  return parts[parts.length - 1] || path;
}


/** Surface Supabase/storage upload failures in Korean for admins. */
function formatUploadError(err: unknown, context: 'lesson' | 'session' | 'thumb' = 'lesson'): string {
  const raw =
    err && typeof err === 'object' && 'message' in err && typeof (err as { message: unknown }).message === 'string'
      ? (err as { message: string }).message
      : err instanceof Error
        ? err.message
        : typeof err === 'string'
          ? err
          : '';
  const msg = raw.trim();
  const lower = msg.toLowerCase();
  const prefix =
    context === 'session' ? '세션 영상' : context === 'thumb' ? '썸네일' : '강의 영상';

  if (!msg) return `${prefix} 업로드에 실패했습니다. 잠시 후 다시 시도해 주세요.`;
  if (
    lower.includes('payload too large') ||
    lower.includes('maximum allowed size') ||
    lower.includes('file size') ||
    lower.includes('entity too large') ||
    lower.includes('413')
  ) {
    return `${prefix} 파일이 너무 큽니다. 용량을 줄이거나 짧은 영상으로 나눠 올려 주세요.`;
  }
  if (
    lower.includes('mime') ||
    lower.includes('not allowed') ||
    lower.includes('invalid content') ||
    lower.includes('content-type') ||
    lower.includes('unsupported')
  ) {
    if (context === 'thumb') {
      return '썸네일은 jpeg, png, webp 형식만 업로드할 수 있습니다.';
    }
    return `${prefix}은 mp4 또는 webm 형식만 업로드할 수 있습니다.`;
  }
  if (
    lower.includes('row-level security') ||
    lower.includes('permission') ||
    lower.includes('not authorized') ||
    lower.includes('jwt') ||
    lower.includes('401') ||
    lower.includes('403')
  ) {
    return '업로드 권한이 없습니다. 관리자 계정으로 다시 로그인한 뒤 시도해 주세요.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('timeout')) {
    return '네트워크 오류로 업로드에 실패했습니다. 연결을 확인한 뒤 다시 시도해 주세요.';
  }
  if (lower.includes('bucket') || lower.includes('storage')) {
    return `저장소 오류로 ${prefix} 업로드에 실패했습니다. (${msg})`;
  }
  return `${prefix} 업로드 실패: ${msg}`;
}

function formFromLesson(l: Lesson): LessonFormState {
  return {
    id: l.id,
    title: l.title,
    category: l.category,
    description: l.description,
    body: l.body || '',
    access: l.access,
    sort_order: l.sort_order,
    duration_label: l.duration_label,
    published: l.published,
  };
}

export default function AdminConsole() {
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [members, setMembers] = useState<AdminMemberRow[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('로그인 상태를 확인하고 있습니다.');
  const [tab, setTab] = useState<AdminTab>('subscriptions');
  const [form, setForm] = useState<LessonFormState>(EMPTY_FORM);
  const [sessionRows, setSessionRows] = useState<SessionFormRow[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState<string | null>(null);
  const [currentThumbPath, setCurrentThumbPath] = useState<string | null>(null);
  const [clearThumb, setClearThumb] = useState(false);
  const [lessonQuery, setLessonQuery] = useState('');
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [lessonError, setLessonError] = useState<string | null>(null);
  // P0-1 confirm modal
  const [confirm, setConfirm] = useState<StatusConfirm | null>(null);
  // P0-3 filters / sort
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortKey, setSortKey] = useState<'updated' | 'expires'>('updated');
  // P1-6 pagination + CSV
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(0);
  // P1-1 + P0-2 member detail
  const [detailUserId, setDetailUserId] = useState<string | null>(null);
  const [detailProgress, setDetailProgress] = useState<LessonProgress[]>([]);
  const [detailPractice, setDetailPractice] = useState<PracticeRecord[]>([]);
  const [detailAudit, setDetailAudit] = useState<AuditLogRow[] | null>(null);
  // P0-5 video preview + cancel + video-only delete
  const [uploadAbort, setUploadAbort] = useState<AbortController | null>(null);
  const [uploadFileUrl, setUploadFileUrl] = useState<string | null>(null);
  const [captionFile, setCaptionFile] = useState<File | null>(null);
  // P1-2 bulk select, P1-5 dirty guard
  const [selectedLessons, setSelectedLessons] = useState<Set<string>>(new Set());
  const [formDirty, setFormDirty] = useState(false);

  const admin = isVoiSpeechAdmin(user);

  const loadMembers = useCallback(async () => {
    const client = getMemberClient();
    if (!client) return;
    const rows = await adminListMembers(client);
    setMembers(rows);
  }, []);

  const loadLessons = useCallback(async () => {
    const client = getMemberClient();
    if (!client) return [] as Lesson[];
    const rows = await listAllLessons(client);
    setLessons(rows);
    return rows;
  }, []);

  useEffect(() => {
    const client = getMemberClient();
    if (!client) {
      setBusy(false);
      setMessage('관리 콘솔 연결을 준비하고 있습니다. 연결이 끝나면 바로 이용할 수 있습니다.');
      return;
    }
    setReady(true);
    let mounted = true;
    let revision = 0;

    async function refresh() {
      const request = ++revision;
      const { data, error } = await client!.auth.getUser();
      if (!mounted || request !== revision) return;
      const nextUser = error ? null : data.user;
      setUser(nextUser);

      if (error || !nextUser) {
        setMembers([]);
        setLessons([]);
        setMessage('운영자 계정으로 Google 로그인해 주세요.');
        setBusy(false);
        return;
      }

      if (!isVoiSpeechAdmin(nextUser)) {
        setMembers([]);
        setLessons([]);
        setMessage(
          '접근 권한이 없습니다. 운영자 권한을 방금 부여했다면 로그아웃한 뒤 다시 로그인해 주세요.',
        );
        setBusy(false);
        return;
      }

      try {
        await Promise.all([loadMembers(), loadLessons()]);
        if (!mounted || request !== revision) return;
        setMessage('관리 데이터를 불러왔습니다.');
      } catch {
        if (!mounted || request !== revision) return;
        setMembers([]);
        setLessons([]);
        setMessage('목록을 불러오지 못했습니다. 권한·재로그인 후 다시 시도해 주세요.');
      } finally {
        if (mounted && request === revision) setBusy(false);
      }
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const { data: listener } = client.auth.onAuthStateChange(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void refresh();
      }, 0);
    });
    void refresh();
    return () => {
      mounted = false;
      revision++;
      clearTimeout(timer);
      listener.subscription.unsubscribe();
    };
  }, [loadMembers, loadLessons]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = members;
    if (statusFilter) rows = rows.filter((m) => m.status === statusFilter);
    if (q) {
      rows = rows.filter((m) => {
        const hay = `${m.email} ${m.display_name} ${m.status} ${m.user_id}`.toLowerCase();
        return hay.includes(q);
      });
    }
    const sorted = [...rows].sort((a, b) => {
      if (sortKey === 'expires') {
        const ea = a.current_period_end ? new Date(a.current_period_end).getTime() : NaN;
        const eb = b.current_period_end ? new Date(b.current_period_end).getTime() : NaN;
        if (Number.isNaN(ea) && Number.isNaN(eb)) return 0;
        if (Number.isNaN(ea)) return 1;
        if (Number.isNaN(eb)) return -1;
        return ea - eb;
      }
      const ua = a.updated_at ? new Date(a.updated_at).getTime() : 0;
      const ub = b.updated_at ? new Date(b.updated_at).getTime() : 0;
      return ub - ua;
    });
    return sorted;
  }, [members, query, statusFilter, sortKey]);

  // P0-3 KPI summary
  const kpi = useMemo(() => {
    const now = Date.now();
    const in7d = now + 7 * 24 * 3600 * 1000;
    let active = 0;
    let expiring = 0;
    for (const m of members) {
      if (m.status === 'active') active++;
      if (m.status === 'active' && m.current_period_end) {
        const t = new Date(m.current_period_end).getTime();
        if (Number.isFinite(t) && t >= now && t <= in7d) expiring++;
      }
    }
    const unpublished = lessons.filter((l) => !l.published).length;
    const noVideo = lessons.filter((l) => !l.storage_path && (l.sessions || []).length === 0).length;
    return { total: members.length, active, expiring, unpublished, noVideo, lessons: lessons.length };
  }, [members, lessons]);

  // P1-3 existing categories for autocomplete
  const knownCategories = useMemo(() => {
    const set = new Set<string>();
    for (const l of lessons) {
      const c = (l.category || '').trim();
      if (c) set.add(c);
    }
    return [...set].sort((a, b) => a.localeCompare(b, 'ko'));
  }, [lessons]);

  // P1-6 current page slice
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const paged = useMemo(
    () => filtered.slice(safePage * pageSize, safePage * pageSize + pageSize),
    [filtered, safePage, pageSize],
  );

  const filteredLessons = useMemo(() => {
    const q = lessonQuery.trim().toLowerCase();
    if (!q) return lessons;
    return lessons.filter((l) => {
      const hay = [l.title, l.description, l.category, l.body || '']
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [lessons, lessonQuery]);

  useEffect(() => {
    if (!thumbFile) {
      setThumbPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(thumbFile);
    setThumbPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbFile]);

  function resetThumbState(lesson?: Lesson | null) {
    setThumbFile(null);
    setClearThumb(false);
    setCurrentThumbPath(lesson?.thumbnail_path ?? null);
  }

  // P0-5: local preview URL for the newly picked lesson video.
  useEffect(() => {
    if (!uploadFile) {
      setUploadFileUrl(null);
      return;
    }
    const url = URL.createObjectURL(uploadFile);
    setUploadFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadFile]);

  // P1-5: warn before leaving with unsaved lesson edits.
  useEffect(() => {
    if (!formDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [formDirty]);

  // P1-7: expose DB-referenced storage paths for the ops storage scan.
  useEffect(() => {
    const refs: string[] = [];
    for (const l of lessons) {
      if (l.storage_path) refs.push(l.storage_path);
      if (l.thumbnail_path) refs.push(l.thumbnail_path);
      if (l.caption_path) refs.push(l.caption_path);
      for (const s of l.sessions || []) {
        if (s.storage_path) refs.push(s.storage_path);
      }
    }
    (window as unknown as { __voispeechRefs?: string[] }).__voispeechRefs = refs;
  }, [lessons]);


  async function signIn() {
    const client = getMemberClient();
    if (!client) return;
    setBusy(true);
    setMessage('구글 로그인 화면으로 이동합니다.');
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/admin/` },
      });
      if (error) throw error;
    } catch {
      setMessage('로그인 화면을 열지 못했습니다. 잠시 후 다시 시도해 주세요.');
      setBusy(false);
    }
  }

  async function signOut() {
    const client = getMemberClient();
    if (!client) return;
    setBusy(true);
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      setUser(null);
      setMembers([]);
      setLessons([]);
      setMessage('로그아웃되었습니다.');
    } catch {
      setMessage('로그아웃하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function refreshList() {
    setActionBusy(true);
    try {
      await loadMembers();
      setMessage('회원 목록을 새로고침했습니다.');
    } catch {
      setMessage('새로고침에 실패했습니다. 재로그인 후 다시 시도해 주세요.');
    } finally {
      setActionBusy(false);
    }
  }

  // P0-1: destructive subscription changes go through a confirm modal.
  function openConfirm(m: AdminMemberRow, status: string) {
    setConfirm({
      userId: m.user_id,
      email: m.email,
      status,
      periodDays: 30,
      customDate: '',
      reason: '',
    });
  }

  async function confirmStatus() {
    const client = getMemberClient();
    if (!client || !confirm) return;
    let expiresAtIso: string | null = null;
    let days = confirm.periodDays;
    if (confirm.status === 'active' && confirm.customDate) {
      const d = new Date(`${confirm.customDate}T23:59:59+09:00`);
      if (Number.isNaN(d.getTime())) {
        setMessage('만료일 형식이 올바르지 않습니다. (YYYY-MM-DD)');
        return;
      }
      expiresAtIso = d.toISOString();
      const diffDays = Math.max(1, Math.round((d.getTime() - Date.now()) / 86400000));
      days = diffDays;
    }
    setActionBusy(true);
    try {
      await adminSetSubscription(client, confirm.userId, confirm.status, days, {
        periodDays: days,
        reason: confirm.reason.trim(),
        expiresAtIso,
      });
      await loadMembers();
      setMessage(
        confirm.status === 'active'
          ? `구독을 활성으로 설정했습니다. (${days}일${confirm.reason.trim() ? ` · 사유: ${confirm.reason.trim()}` : ''})`
          : `상태를 ${STATUS_LABELS[confirm.status] || confirm.status}(으)로 변경했습니다.${confirm.reason.trim() ? ` 사유: ${confirm.reason.trim()}` : ''}`,
      );
      setConfirm(null);
    } catch {
      setMessage('구독 상태를 변경하지 못했습니다. 권한·재로그인 후 다시 시도해 주세요.');
    } finally {
      setActionBusy(false);
    }
  }

  // P1-1 + P0-2: member detail (progress, practice, audit history).
  async function openMemberDetail(m: AdminMemberRow) {
    const client = getMemberClient();
    if (!client) return;
    setDetailUserId(m.user_id);
    setDetailProgress([]);
    setDetailPractice([]);
    setDetailAudit(null);
    try {
      const snap = await getMemberLearning(client, m.user_id);
      setDetailProgress(snap.progress);
      setDetailPractice(snap.practice.slice(0, 10));
    } catch {
      // tables may not exist yet — show empty state below
    }
    try {
      setDetailAudit(await listAuditLogs(client, m.user_id, 20));
    } catch {
      setDetailAudit([]);
    }
  }

  // P1-6: CSV export of the current filtered member list.
  function exportMembersCsv() {
    const header = ['email', 'display_name', 'status', 'period_end', 'user_id'];
    const lines = filtered.map((m) => [
      m.email,
      m.display_name,
      m.status,
      m.current_period_end || '',
      m.user_id,
    ]);
    const blob = new Blob([`\uFEFF${toCsv([header, ...lines])}`], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voispeech-members-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(`회원 ${filtered.length}명의 CSV를 내려받았습니다.`);
  }

  // P1-2: bulk publish toggle for selected lessons.
  async function bulkSetPublished(published: boolean) {
    const client = getMemberClient();
    if (!client || selectedLessons.size === 0) return;
    setActionBusy(true);
    try {
      for (const id of selectedLessons) {
        await updateLesson(client, id, { published });
      }
      await loadLessons();
      setSelectedLessons(new Set());
      setMessage(`선택한 강의를 ${published ? '공개' : '비공개'}로 바꿨습니다.`);
    } catch {
      setMessage('일괄 변경에 실패했습니다. 권한·재로그인 후 다시 시도해 주세요.');
    } finally {
      setActionBusy(false);
    }
  }

  // P1-5: duplicate a lesson (copies fields + sessions, no storage files).
  async function duplicateLesson(lesson: Lesson) {
    const client = getMemberClient();
    if (!client) return;
    setActionBusy(true);
    setLessonError(null);
    try {
      const copy = await createLesson(client, {
        sort_order: nextSortOrder(lessons),
        category: lesson.category,
        title: `${lesson.title} (복사본)`,
        description: lesson.description,
        body: lesson.body,
        access: lesson.access,
        duration_label: lesson.duration_label,
        published: false,
      });
      for (let i = 0; i < (lesson.sessions || []).length; i++) {
        const s = lesson.sessions[i];
        const { createSession } = await import('@/lib/lessons');
        await createSession(client, copy.id, {
          sort_order: s.sort_order,
          title: s.title,
          description: s.description,
          duration_label: s.duration_label,
          published: false,
        });
      }
      await loadLessons();
      setMessage(`「${lesson.title}」 복사본을 비공개로 만들었습니다. 영상 파일은 다시 올려주세요.`);
    } catch (err) {
      const detail = err instanceof Error && err.message ? err.message : '복제 실패';
      setLessonError(detail);
      setMessage(`강의 복제 실패: ${detail}`);
    } finally {
      setActionBusy(false);
    }
  }

  // P0-5: delete only the lesson video file, keep everything else.
  async function removeLessonVideoOnly(lesson: Lesson) {
    const client = getMemberClient();
    if (!client || !lesson.storage_path) return;
    if (!window.confirm(`「${lesson.title}」의 영상 파일만 삭제할까요? 강의·세션 정보는 유지됩니다.`)) return;
    setActionBusy(true);
    try {
      await updateLesson(client, lesson.id, { storage_path: null });
      try {
        await client.storage.from('voispeech-lessons').remove([lesson.storage_path]);
      } catch {
        // DB cleared already; storage removal is best-effort
      }
      const rows = await loadLessons();
      if (form.id === lesson.id) {
        const fresh = rows.find((l) => l.id === lesson.id);
        if (fresh) setForm(formFromLesson(fresh));
      }
      setMessage('강의 영상 파일만 삭제했습니다.');
    } catch {
      setMessage('영상 삭제에 실패했습니다. 권한·재로그인 후 다시 시도해 주세요.');
    } finally {
      setActionBusy(false);
    }
  }

  async function refreshLessons() {
    setActionBusy(true);
    setLessonError(null);
    try {
      await loadLessons();
      setMessage('강의 목록을 새로고침했습니다.');
    } catch {
      setLessonError('강의 목록을 불러오지 못했습니다.');
      setMessage('강의 목록을 불러오지 못했습니다.');
    } finally {
      setActionBusy(false);
    }
  }

  async function saveLesson(e: FormEvent) {
    e.preventDefault();
    const client = getMemberClient();
    if (!client) return;
    if (!form.title.trim()) {
      setLessonError('제목을 입력해 주세요.');
      return;
    }
    for (const s of sessionRows) {
      if (!s.title.trim()) {
        setLessonError('세션 제목을 입력해 주세요. (비우려면 세션을 삭제하세요)');
        return;
      }
    }
    setActionBusy(true);
    setLessonError(null);
    setUploadPct(null);
    try {
      let lesson: Lesson;
      const payload = {
        title: form.title,
        category: form.category || '기초',
        description: form.description,
        body: form.body,
        access: form.access,
        sort_order: Number.isFinite(form.sort_order) ? form.sort_order : 0,
        duration_label: form.duration_label,
        published: form.published,
      };
      if (form.id) {
        lesson = await updateLesson(client, form.id, payload);
      } else {
        lesson = await createLesson(client, payload);
      }

      if (uploadFile) {
        const mime = uploadFile.type || '';
        if (mime && mime !== 'video/mp4' && mime !== 'video/webm') {
          throw new Error('mp4 또는 webm 파일만 업로드할 수 있습니다.');
        }
        const label = uploadFile.name || '강의 영상';
        const safeName = uploadFile.name.replace(/[^\w.\-()+ ]+/g, '_').slice(0, 120) || 'lesson.mp4';
        const destPath = `${lesson.id}/${safeName}`;
        const controller = new AbortController();
        setUploadAbort(controller);
        setUploadPct(0);
        setMessage(`강의 영상 업로드 준비 중… (${label})`);
        try {
          try {
            await uploadToLessonBucketXHR(
              client,
              'voispeech-lessons',
              destPath,
              uploadFile,
              (pct) => {
                setUploadPct(pct);
                setMessage(`강의 영상 업로드 중… ${pct}% (${label})`);
              },
              controller.signal,
            );
            lesson = await updateLesson(client, lesson.id, { storage_path: destPath });
            setUploadPct(100);
          } catch (xhrErr) {
            if (isAbortError(xhrErr)) throw xhrErr;
            if (xhrErr instanceof Error && xhrErr.message === 'no-session') {
              // Fallback when direct REST upload is unavailable.
              lesson = await uploadLessonVideo(client, lesson.id, uploadFile, (pct) => {
                setUploadPct(pct);
                setMessage(`강의 영상 업로드 중… ${pct}% (${label})`);
              });
            } else {
              throw xhrErr;
            }
          }
        } catch (upErr) {
          if (isAbortError(upErr)) throw new Error('업로드를 취소했습니다.');
          throw new Error(formatUploadError(upErr, 'lesson'));
        } finally {
          setUploadAbort(null);
        }
        setUploadFile(null);
        setMessage('강의 영상 업로드가 완료되었습니다. 세션을 저장합니다…');
      }

      if (thumbFile) {
        const mime = (thumbFile.type || '').toLowerCase();
        if (
          mime &&
          mime !== 'image/jpeg' &&
          mime !== 'image/png' &&
          mime !== 'image/webp' &&
          mime !== 'image/jpg'
        ) {
          throw new Error('썸네일은 jpeg, png, webp만 업로드할 수 있습니다.');
        }
        const label = thumbFile.name || '썸네일';
        setUploadPct(0);
        setMessage(`썸네일 업로드 준비 중… (${label})`);
        try {
          lesson = await uploadLessonThumbnail(
            client,
            lesson.id,
            thumbFile,
            currentThumbPath || lesson.thumbnail_path,
            (pct) => {
              setUploadPct(pct);
              setMessage(`썸네일 업로드 중… ${pct}% (${label})`);
            },
          );
        } catch (upErr) {
          throw new Error(formatUploadError(upErr, 'thumb'));
        }
        setThumbFile(null);
        setClearThumb(false);
        setCurrentThumbPath(lesson.thumbnail_path);
        setMessage('썸네일 업로드가 완료되었습니다. 세션을 저장합니다…');
      } else if (clearThumb && (currentThumbPath || lesson.thumbnail_path)) {
        lesson = await clearLessonThumbnail(
          client,
          lesson.id,
          currentThumbPath || lesson.thumbnail_path,
        );
        setClearThumb(false);
        setCurrentThumbPath(null);
      }

      // P1-4: optional WebVTT caption track.
      if (captionFile) {
        const cname = captionFile.name.toLowerCase();
        if (!cname.endsWith('.vtt')) {
          throw new Error('자막은 .vtt 파일만 업로드할 수 있습니다.');
        }
        const safeCap = captionFile.name.replace(/[^\w.\-()+ ]+/g, '_').slice(0, 120) || 'caption.vtt';
        const capPath = `${lesson.id}/captions/${safeCap}`;
        setMessage(`자막 업로드 중… (${captionFile.name})`);
        try {
          await uploadToLessonBucketXHR(client, 'voispeech-lessons', capPath, captionFile, (pct) => {
            setUploadPct(pct);
            setMessage(`자막 업로드 중… ${pct}%`);
          });
          lesson = await updateLesson(client, lesson.id, { caption_path: capPath });
        } catch (capErr) {
          if (isAbortError(capErr)) throw new Error('업로드를 취소했습니다.');
          throw new Error(formatUploadError(capErr, 'lesson'));
        }
        setCaptionFile(null);
        setMessage('자막 업로드가 완료되었습니다. 세션을 저장합니다…');
      }

      const drafts: SessionDraft[] = renumberSessions(sessionRows).map((s) => ({
        id: s.id,
        key: s.key,
        sort_order: s.sort_order,
        title: s.title,
        description: s.description,
        duration_label: s.duration_label,
        published: s.published,
        storage_path: s.storage_path,
      }));
      setMessage('세션을 저장하는 중입니다…');
      const synced = await syncLessonSessions(client, lesson.id, drafts);

      // Upload per-session videos (match by order after sync)
      const orderedDrafts = renumberSessions(sessionRows);
      for (let i = 0; i < orderedDrafts.length; i++) {
        const draft = orderedDrafts[i];
        const row = synced[i];
        if (!draft?.file || !row) continue;
        const mime = draft.file.type || '';
        if (mime && mime !== 'video/mp4' && mime !== 'video/webm') {
          throw new Error(`세션 「${draft.title}」: mp4 또는 webm만 업로드할 수 있습니다.`);
        }
        const label = draft.file.name || draft.title || '세션 영상';
        setUploadPct(0);
        setMessage(`세션 「${draft.title}」 영상 업로드 준비 중… (${label})`);
        try {
          await uploadSessionVideo(client, lesson.id, row.id, draft.file, (pct) => {
            setUploadPct(pct);
            setMessage(`세션 「${draft.title}」 업로드 중… ${pct}% (${label})`);
          });
        } catch (upErr) {
          throw new Error(formatUploadError(upErr, 'session'));
        }
      }

      const rows = (await loadLessons()) || [];
      setForm(blankForm(rows));
      setSessionRows([]);
      setUploadFile(null);
      setCaptionFile(null);
      resetThumbState(null);
      setUploadPct(null);
      setFormDirty(false);
      setMessage(form.id ? '강의를 저장했습니다.' : '강의를 만들고 저장했습니다.');
    } catch (err) {
      const detail =
        err instanceof Error && err.message
          ? err.message
          : '저장에 실패했습니다. 잠시 후 다시 시도해 주세요.';
      setLessonError(detail);
      setMessage(`강의 저장 실패: ${detail}`);
      setUploadPct(null);
    } finally {
      setActionBusy(false);
    }
  }


  async function moveLesson(lesson: Lesson, direction: -1 | 1) {
    const client = getMemberClient();
    if (!client) return;
    const idx = lessons.findIndex((l) => l.id === lesson.id);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= lessons.length) return;
    const other = lessons[swapIdx];
    setActionBusy(true);
    setLessonError(null);
    try {
      const aOrder = Number(lesson.sort_order) || 0;
      const bOrder = Number(other.sort_order) || 0;
      // Swap sort_order; if equal, nudge so order actually changes.
      const nextA = aOrder === bOrder ? bOrder + direction : bOrder;
      const nextB = aOrder === bOrder ? aOrder : aOrder;
      await updateLesson(client, lesson.id, { sort_order: nextA });
      await updateLesson(client, other.id, { sort_order: nextB });
      await loadLessons();
      setMessage(`「${lesson.title}」 순서를 ${direction < 0 ? '위로' : '아래로'} 옮겼습니다.`);
    } catch (err) {
      const detail = err instanceof Error && err.message ? err.message : '순서 변경 실패';
      setLessonError(detail);
      setMessage(`강의 순서 변경 실패: ${detail}`);
    } finally {
      setActionBusy(false);
    }
  }

  async function removeLesson(lesson: Lesson) {
    const client = getMemberClient();
    if (!client) return;
    if (!window.confirm(`「${lesson.title}」 강의를 삭제할까요?`)) return;
    setActionBusy(true);
    setLessonError(null);
    try {
      await deleteLesson(client, lesson.id, lesson.storage_path, lesson.thumbnail_path, lesson.caption_path);
      const rows = (await loadLessons()) || [];
      if (form.id === lesson.id) {
        setForm(blankForm(rows));
        setSessionRows([]);
        setUploadFile(null);
        resetThumbState(null);
      }
      setMessage('강의를 삭제했습니다.');
    } catch (err) {
      const detail = err instanceof Error && err.message ? err.message : '삭제 실패';
      setLessonError(detail);
      setMessage(`강의 삭제 실패: ${detail}`);
    } finally {
      setActionBusy(false);
    }
  }

  return (
    <section
      className={`member-card admin-card${!user || !admin ? ' admin-card-gate' : ''}`}
      aria-labelledby="admin-heading"
    >
      <p className="eyebrow">VOISPEECH ADMIN</p>
      <h1 id="admin-heading">운영자 콘솔</h1>
      <p className="admin-toss-banner" role="status">
        {TOSS_STATUS.bannerKo}
      </p>
      <p className="admin-status-msg" role="status" aria-live="polite">
        {message}
      </p>

      {!user ? (
        <>
          <button className="member-google" disabled={!ready || busy} onClick={signIn}>
            {!ready && !busy ? '구글 로그인 준비 중' : 'Google로 계속하기'}
          </button>
          <p className="member-note">
            운영자 권한을 새로 부여한 계정은 로그아웃한 뒤 다시 로그인해야 반영됩니다.
          </p>
        </>
      ) : !admin ? (
        <>
          <p className="member-access-note">
            접근 권한이 없는 계정입니다. 운영자 권한을 방금 부여했다면 로그아웃한 뒤 다시 로그인해 주세요.
          </p>
          <div className="member-actions">
            <Link className="btn-outline member-cta" href="/account/">
              회원 계정
            </Link>
            <Link className="btn-outline member-cta" href="/">
              홈
            </Link>
            <button className="btn-outline member-logout" disabled={busy} onClick={signOut}>
              로그아웃
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="admin-header-bar">
            <dl className="admin-operator-meta">
              <dt>운영자</dt>
              <dd>{user.email || '이메일 정보 없음'}</dd>
            </dl>
            <button className="btn-outline admin-logout-btn" disabled={busy || actionBusy} onClick={signOut}>
              로그아웃
            </button>
          </div>

          <div className="admin-tabs" role="tablist" aria-label="관리 메뉴">
            {(
              [
                ['subscriptions', '구독 관리'],
                ['lessons', '강의 관리'],
                ['community', '커뮤니티'],
                ['payments', '결제 내역'],
                ['booking', '예약'],
                ['ops', '운영 도구'],
              ] as [AdminTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={tab === key ? 'admin-tab is-active' : 'admin-tab'}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'subscriptions' ? (
            <div role="tabpanel">
              <div className="admin-toolbar" aria-label="운영 현황 요약">
                {(
                  [
                    ['활성 구독자', String(kpi.active)],
                    ['7일 내 만료 예정', String(kpi.expiring)],
                    ['전체 회원', String(kpi.total)],
                    ['비공개 강의', `${kpi.unpublished} / ${kpi.lessons}`],
                    ['영상 미업로드 강의', String(kpi.noVideo)],
                  ] as [string, string][]
                ).map(([label, value]) => (
                  <div key={label} className="admin-period" style={{ marginRight: '1rem' }}>
                    <div>{label}</div>
                    <strong style={{ fontSize: '1.25rem' }}>{value}</strong>
                  </div>
                ))}
              </div>
              <p className="admin-panel-meta">
                회원 수 {filtered.length}
                {query.trim() || statusFilter ? ` / ${members.length}` : ''}명 ·{' '}
                {safePage + 1} / {pageCount}쪽
              </p>
              <div className="admin-toolbar">
                <label className="admin-search">
                  <span>검색</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(0);
                    }}
                    placeholder="이메일 · 이름 · 상태"
                    disabled={busy || actionBusy}
                  />
                </label>
                <label className="admin-search" style={{ maxWidth: 180 }}>
                  <span>상태 필터</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(0);
                    }}
                    disabled={busy || actionBusy}
                  >
                    <option value="">전체</option>
                    {Object.entries(STATUS_LABELS).map(([v, label]) => (
                      <option key={v} value={v}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="admin-search" style={{ maxWidth: 180 }}>
                  <span>정렬</span>
                  <select
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value as 'updated' | 'expires')}
                    disabled={busy || actionBusy}
                  >
                    <option value="updated">최근 변경순</option>
                    <option value="expires">만료일 임박순</option>
                  </select>
                </label>
                <label className="admin-search" style={{ maxWidth: 140 }}>
                  <span>쪽당 인원</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value) || 20);
                      setPage(0);
                    }}
                    disabled={busy || actionBusy}
                  >
                    <option value={20}>20명</option>
                    <option value={50}>50명</option>
                  </select>
                </label>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy}
                  onClick={() => {
                    void refreshList();
                  }}
                >
                  새로고침
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy || filtered.length === 0}
                  onClick={exportMembersCsv}
                >
                  CSV 내보내기
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">회원</th>
                      <th scope="col">상태 · 기간</th>
                      <th scope="col">관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.length === 0 ? (
                      <tr>
                        <td colSpan={3}>{busy ? '불러오는 중…' : '표시할 회원이 없습니다.'}</td>
                      </tr>
                    ) : (
                      paged.map((m) => (
                        <tr key={m.user_id}>
                          <td>
                            <button
                              type="button"
                              className="btn-outline admin-action"
                              disabled={busy || actionBusy}
                              title="학습 진도 · 연습 기록 · 변경 이력 보기"
                              onClick={() => {
                                void openMemberDetail(m);
                              }}
                              style={{ marginBottom: '.35rem' }}
                            >
                              {m.email || '(이메일 없음)'} · 상세
                            </button>
                            {m.display_name ? (
                              <div className="admin-member-name">{m.display_name}</div>
                            ) : null}
                            <div className="admin-member-id">{m.user_id}</div>
                          </td>
                          <td>
                            <div className="admin-status-row">
                              <span className={`admin-status-badge is-${m.status}`}>
                                {STATUS_LABELS[m.status] || m.status}
                              </span>
                              {m.cancel_at_period_end ? (
                                <span className="admin-badge admin-badge-warn">갱신 해지 예약</span>
                              ) : null}
                            </div>
                            <div className="admin-period">
                              시작 {formatSeoul(m.current_period_start)}
                              <br />
                              종료 {formatSeoul(m.current_period_end)}
                            </div>
                          </td>
                          <td>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="btn-primary admin-action"
                                disabled={busy || actionBusy}
                                onClick={() => openConfirm(m, 'active')}
                              >
                                구독 활성…
                              </button>
                              <button
                                type="button"
                                className="btn-outline admin-action"
                                disabled={busy || actionBusy}
                                onClick={() => openConfirm(m, 'inactive')}
                              >
                                구독 전…
                              </button>
                              <button
                                type="button"
                                className="btn-outline admin-action"
                                disabled={busy || actionBusy}
                                onClick={() => openConfirm(m, 'expired')}
                              >
                                만료…
                              </button>
                              <button
                                type="button"
                                className="btn-outline admin-action"
                                disabled={busy || actionBusy}
                                onClick={() => openConfirm(m, 'revoked')}
                              >
                                이용종료…
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="admin-toolbar" aria-label="쪽 이동">
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy || safePage <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  ← 이전
                </button>
                <span className="admin-panel-meta">
                  {safePage + 1} / {pageCount}쪽
                </span>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy || safePage >= pageCount - 1}
                  onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                >
                  다음 →
                </button>
              </div>
              {detailUserId ? (
                <div
                  className="admin-lesson-form admin-modal-sheet"
                  role="dialog"
                  aria-modal="false"
                  aria-label="회원 상세 정보"
                  aria-live="polite"
                >
                  <h2>회원 상세 · 학습 진도 · 변경 이력</h2>
                  <div className="admin-member-id">{detailUserId}</div>
                  <h3 style={{ marginTop: '.75rem' }}>완료한 강의 ({detailProgress.filter((p) => p.completed).length})개)</h3>
                  {detailProgress.length === 0 ? (
                    <p className="admin-period">학습 진도 기록이 없습니다.</p>
                  ) : (
                    <ul className="admin-period">
                      {detailProgress.slice(0, 20).map((p) => (
                        <li key={p.lesson_id}>
                          {p.lesson_id} · {p.completed ? '완료' : `진행 중(${p.completed_steps.length}단계)`}
                        </li>
                      ))}
                    </ul>
                  )}
                  <h3 style={{ marginTop: '.75rem' }}>최근 연습 체크인</h3>
                  {detailPractice.length === 0 ? (
                    <p className="admin-period">연습 기록이 없습니다.</p>
                  ) : (
                    <ul className="admin-period">
                      {detailPractice.map((r) => (
                        <li key={r.id}>
                          {formatSeoul(r.created_at)} · {r.kind} {r.minutes}분{r.note ? ` · ${r.note}` : ''}
                        </li>
                      ))}
                    </ul>
                  )}
                  <h3 style={{ marginTop: '.75rem' }}>구독 변경 이력</h3>
                  {detailAudit == null ? (
                    <p className="admin-period">이력을 불러오는 중입니다.</p>
                  ) : detailAudit.length === 0 ? (
                    <p className="admin-period">
                      기록된 변경 이력이 없습니다. (감사 로그 테이블 적용 전 변경분은 표시되지 않습니다.)
                    </p>
                  ) : (
                    <ul className="admin-period">
                      {detailAudit.map((a) => (
                        <li key={a.id}>
                          {formatSeoul(a.created_at)} · {a.operator_email || '(운영자 미상)'} ·{' '}
                          {a.before_status || '-'} → {a.after_status || '-'}{' '}
                          {a.period_days != null ? `· ${a.period_days}일` : ''}
                          {a.reason ? ` · 사유: ${a.reason}` : ''}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="admin-row-actions" style={{ marginTop: '.75rem' }}>
                    <button type="button" className="btn-outline" onClick={() => setDetailUserId(null)}>
                      닫기
                    </button>
                  </div>
                </div>
              ) : null}
              {confirm ? (
                <div
                  className="admin-lesson-form admin-modal-sheet"
                  role="dialog"
                  aria-modal="false"
                  aria-label="구독 상태 변경 확인"
                >
                  <h2>구독 상태 변경 확인</h2>
                  <p className="admin-period">
                    {confirm.email || confirm.userId} → {STATUS_LABELS[confirm.status] || confirm.status}
                  </p>
                  {confirm.status === 'active' ? (
                    <div className="admin-form-grid" style={{ marginTop: '.75rem' }}>
                      <label>
                        활성 기간
                        <select
                          value={confirm.customDate ? 'custom' : String(confirm.periodDays)}
                          onChange={(e) => {
                            const v = e.target.value;
                            if (v === 'custom') {
                              setConfirm({ ...confirm, customDate: new Date().toISOString().slice(0, 10) });
                            } else {
                              setConfirm({ ...confirm, periodDays: Number(v) || 30, customDate: '' });
                            }
                          }}
                          disabled={actionBusy}
                        >
                          <option value="7">7일</option>
                          <option value="30">30일</option>
                          <option value="90">90일</option>
                          <option value="custom">만료일 직접 지정</option>
                        </select>
                      </label>
                      {confirm.customDate ? (
                        <label>
                          만료일 (YYYY-MM-DD)
                          <input
                            type="date"
                            value={confirm.customDate}
                            onChange={(e) => setConfirm({ ...confirm, customDate: e.target.value })}
                            disabled={actionBusy}
                          />
                        </label>
                      ) : null}
                    </div>
                  ) : (
                    <p className="admin-period" style={{ marginTop: '.75rem' }}>
                      이 변경은 즉시 적용되며, 되돌리려면 다시 상태를 바꿔야 합니다.
                    </p>
                  )}
                  <label className="admin-form-span" style={{ display: 'grid', gap: '.35rem', marginTop: '.75rem' }}>
                    변경 사유 메모
                    <textarea
                      value={confirm.reason}
                      onChange={(e) => setConfirm({ ...confirm, reason: e.target.value })}
                      rows={2}
                      maxLength={300}
                      disabled={actionBusy}
                      placeholder="예: 원데이 수강생 7일 체험 연장"
                    />
                  </label>
                  <div className="admin-row-actions" style={{ marginTop: '.75rem' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={actionBusy}
                      onClick={() => void confirmStatus()}
                    >
                      {actionBusy ? '변경 중…' : '변경 확정'}
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      disabled={actionBusy}
                      onClick={() => setConfirm(null)}
                    >
                      취소
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : tab === 'community' ? (
            <AdminCommunityPanel disabled={busy || actionBusy} />
          ) : tab === 'payments' ? (
            <AdminPaymentsPanel disabled={busy || actionBusy} />
          ) : tab === 'booking' ? (
            <AdminBookingPanel />
          ) : tab === 'ops' ? (
            <AdminOpsPanel disabled={busy || actionBusy} />
          ) : (
            <div role="tabpanel" className="admin-lessons-panel">
              <div className="admin-toolbar">
                <label className="admin-search">
                  <span>강의 검색</span>
                  <input
                    type="search"
                    value={lessonQuery}
                    onChange={(e) => setLessonQuery(e.target.value)}
                    placeholder="제목 · 소제목 · 카테고리"
                    disabled={busy || actionBusy}
                  />
                </label>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy}
                  onClick={() => {
                    setForm(blankForm(lessons));
                    setSessionRows([]);
                    setUploadFile(null);
                    setCaptionFile(null);
                    resetThumbState(null);
                    setLessonError(null);
                    setFormDirty(false);
                  }}
                >
                  새 강의
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy}
                  onClick={() => {
                    void refreshLessons();
                  }}
                >
                  새로고침
                </button>
              </div>
              <div className="admin-toolbar" aria-label="일괄 작업">
                <span className="admin-panel-meta">선택 {selectedLessons.size}개</span>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy || selectedLessons.size === 0}
                  onClick={() => void bulkSetPublished(true)}
                >
                  선택 공개
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy || selectedLessons.size === 0}
                  onClick={() => void bulkSetPublished(false)}
                >
                  선택 비공개
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={busy || actionBusy}
                  onClick={() => {
                    if (selectedLessons.size === filteredLessons.length && filteredLessons.length > 0) {
                      setSelectedLessons(new Set());
                    } else {
                      setSelectedLessons(new Set(filteredLessons.map((l) => l.id)));
                    }
                  }}
                >
                  전체 선택/해제
                </button>
              </div>

              {lessonError ? (
                <p className="admin-error" role="alert">
                  {lessonError}
                </p>
              ) : null}

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">선택</th>
                      <th scope="col">순서 · 강의</th>
                      <th scope="col">접근 · 게시</th>
                      <th scope="col">영상</th>
                      <th scope="col">관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLessons.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          {busy
                            ? '불러오는 중…'
                            : lessonQuery.trim()
                              ? '검색 결과가 없습니다.'
                              : '등록된 강의가 없습니다.'}
                        </td>
                      </tr>
                    ) : (
                      filteredLessons.map((l) => (
                        <tr key={l.id} className={form.id === l.id ? 'admin-row-selected' : undefined}>
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`「${l.title}」 선택`}
                              checked={selectedLessons.has(l.id)}
                              disabled={busy || actionBusy}
                              onChange={(e) => {
                                setSelectedLessons((prev) => {
                                  const next = new Set(prev);
                                  if (e.target.checked) next.add(l.id);
                                  else next.delete(l.id);
                                  return next;
                                });
                              }}
                            />
                          </td>
                          <td>
                            <div className="admin-member-email">
                              #{l.sort_order} · {l.title}
                              {l.thumbnail_path ? (
                                <span className="admin-badge">썸네일</span>
                              ) : null}
                            </div>
                            <div className="admin-member-name">
                              {l.category} · {l.description || '소제목 없음'}
                            </div>
                          </td>
                          <td>
                            <div className="admin-status-row">
                              <span className={`admin-badge${l.access === 'free' ? ' admin-badge-free' : ''}`}>
                                {l.access === 'free' ? '무료' : '구독 전용'}
                              </span>
                              <span className={`admin-badge${l.published ? ' admin-badge-live' : ' admin-badge-draft'}`}>
                                {l.published ? '게시됨' : '비공개'}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="admin-period" title={l.storage_path || undefined}>
                              {(l.sessions?.length || 0) > 0
                                ? `세션 ${l.sessions.length}개`
                                : l.storage_path
                                  ? shortStorageName(l.storage_path)
                                  : '미업로드 · 샘플 재생'}
                            </div>
                          </td>
                          <td>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="btn-outline admin-action admin-reorder"
                                disabled={busy || actionBusy || lessons[0]?.id === l.id}
                                aria-label="위로"
                                title="위로"
                                onClick={() => {
                                  void moveLesson(l, -1);
                                }}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="btn-outline admin-action admin-reorder"
                                disabled={
                                  busy ||
                                  actionBusy ||
                                  lessons[lessons.length - 1]?.id === l.id
                                }
                                aria-label="아래로"
                                title="아래로"
                                onClick={() => {
                                  void moveLesson(l, 1);
                                }}
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="btn-primary admin-action"
                                disabled={busy || actionBusy}
                                onClick={() => {
                                  setForm(formFromLesson(l));
                                  setSessionRows(sessionsFromLesson(l));
                                  setUploadFile(null);
                                  setCaptionFile(null);
                                  resetThumbState(l);
                                  setLessonError(null);
                                  setFormDirty(false);
                                }}
                              >
                                편집
                              </button>
                              <button
                                type="button"
                                className="btn-outline admin-action"
                                disabled={busy || actionBusy}
                                onClick={() => {
                                  void duplicateLesson(l);
                                }}
                              >
                                복제
                              </button>
                              {l.storage_path ? (
                                <button
                                  type="button"
                                  className="btn-outline admin-action"
                                  disabled={busy || actionBusy}
                                  onClick={() => {
                                    void removeLessonVideoOnly(l);
                                  }}
                                >
                                  영상삭제
                                </button>
                              ) : null}
                              <button
                                type="button"
                                className="btn-outline admin-action"
                                disabled={busy || actionBusy}
                                onClick={() => {
                                  void removeLesson(l);
                                }}
                              >
                                삭제
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <form
                className="admin-lesson-form"
                onSubmit={(e) => void saveLesson(e)}
                onChange={() => setFormDirty(true)}
              >
                <h2>{form.id ? '강의 편집' : '새 강의'}</h2>
                {formDirty ? (
                  <p className="admin-period">저장되지 않은 변경이 있습니다. 저장 전에 페이지를 닫으면 사라집니다.</p>
                ) : null}
                <div className="admin-form-grid">
                  <label>
                    제목
                    <input
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      required
                      maxLength={120}
                      disabled={actionBusy}
                    />
                  </label>
                  <label>
                    카테고리
                    <input
                      value={form.category}
                      list="voispeech-category-list"
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                      maxLength={40}
                      disabled={actionBusy}
                      placeholder="기초 / SOVT / 노래 적용"
                    />
                    <datalist id="voispeech-category-list">
                      {knownCategories.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </label>
                  <label className="admin-form-span">
                    소제목
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      maxLength={200}
                      rows={2}
                      disabled={actionBusy}
                      placeholder="플레이어 제목 아래에 짧게 표시됩니다"
                    />
                  </label>
                  <label>
                    접근
                    <select
                      value={form.access}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, access: e.target.value as LessonAccess }))
                      }
                      disabled={actionBusy}
                    >
                      <option value="free">무료 미리보기</option>
                      <option value="subscribers">구독 전용</option>
                    </select>
                  </label>
                  <label>
                    정렬 순서
                    <input
                      type="number"
                      value={form.sort_order}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, sort_order: Number(e.target.value) || 0 }))
                      }
                      disabled={actionBusy}
                    />
                  </label>
                  <label>
                    길이 표기
                    <input
                      value={form.duration_label}
                      onChange={(e) => setForm((f) => ({ ...f, duration_label: e.target.value }))}
                      maxLength={40}
                      disabled={actionBusy}
                      placeholder="예: 8분"
                    />
                  </label>
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                      disabled={actionBusy}
                    />
                    게시(훈련관에 표시)
                  </label>
                  <div className="admin-form-span admin-thumb-field">
                    <span className="admin-thumb-label">라이브러리 썸네일 (jpeg / png / webp)</span>
                    {(thumbPreviewUrl ||
                      (!clearThumb &&
                        (currentThumbPath ? lessonPublicUrl(currentThumbPath) : null))) && (
                      <div className="admin-thumb-preview">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            thumbPreviewUrl ||
                            lessonPublicUrl(currentThumbPath) ||
                            ''
                          }
                          alt="썸네일 미리보기"
                        />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                      disabled={actionBusy}
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setThumbFile(f);
                        if (f) setClearThumb(false);
                      }}
                    />
                    <span className="admin-period">
                      {thumbFile
                        ? `선택됨: ${thumbFile.name} (${Math.round(thumbFile.size / 1024)}KB)`
                        : clearThumb
                          ? '저장 시 썸네일을 제거합니다.'
                          : currentThumbPath
                            ? `저장됨: ${currentThumbPath}`
                            : '없으면 훈련관에서 색상 카드 아트가 표시됩니다.'}
                    </span>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn-outline admin-action"
                        disabled={
                          actionBusy ||
                          (!currentThumbPath && !thumbFile && !clearThumb)
                        }
                        onClick={() => {
                          setThumbFile(null);
                          setClearThumb(true);
                        }}
                      >
                        썸네일 제거
                      </button>
                      {(thumbFile || clearThumb) && (
                        <button
                          type="button"
                          className="btn-outline admin-action"
                          disabled={actionBusy}
                          onClick={() => {
                            setThumbFile(null);
                            setClearThumb(false);
                          }}
                        >
                          선택 취소
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="admin-form-span">
                    <span className="admin-thumb-label">모듈 영상 미리보기</span>
                    {(() => {
                      const editing = form.id ? lessons.find((l) => l.id === form.id) : undefined;
                      const existingUrl = editing?.storage_path
                        ? lessonPublicUrl(editing.storage_path)
                        : null;
                      const src = uploadFileUrl || existingUrl;
                      if (!src) return <p className="admin-period">업로드된 영상이 없습니다.</p>;
                      return (
                        <video
                          key={src}
                          src={src}
                          controls
                          preload="metadata"
                          style={{ width: '100%', maxWidth: 480, borderRadius: 8, background: '#20394f' }}
                        />
                      );
                    })()}
                    <label className="admin-form-span" style={{ marginTop: '.5rem' }}>
                      모듈 영상 (세션 0개일 때 사용 · mp4 / webm · 최대 500MB)
                      <input
                        type="file"
                        accept="video/mp4,video/webm,.mp4,.webm"
                        disabled={actionBusy}
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setUploadFile(f);
                        }}
                      />
                      <span className="admin-period">
                        {uploadFile
                          ? `선택됨: ${uploadFile.name} (${Math.round(uploadFile.size / 1024 / 1024)}MB)`
                          : sessionRows.length > 0
                            ? '세션이 있으면 세션별 영상이 우선입니다. 모듈 영상은 선택 사항입니다.'
                            : form.id
                              ? '세션이 없을 때 이 파일이 훈련관 재생에 사용됩니다.'
                              : '세션 없이 단일 영상 강의로 저장할 수 있습니다.'}
                      </span>
                    </label>
                    <label className="admin-form-span">
                      자막 파일 (.vtt · 선택)
                      <input
                        type="file"
                        accept=".vtt,text/vtt"
                        disabled={actionBusy}
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setCaptionFile(f);
                        }}
                      />
                      <span className="admin-period">
                        {captionFile
                          ? `선택됨: ${captionFile.name}`
                          : form.id && lessons.find((l) => l.id === form.id)?.caption_path
                            ? `저장됨: ${lessons.find((l) => l.id === form.id)?.caption_path}`
                            : '없으면 자막 없이 재생됩니다.'}
                      </span>
                    </label>
                  </div>
                  <label className="admin-form-span">
                    내용
                    <textarea
                      value={form.body}
                      onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                      maxLength={10000}
                      rows={6}
                      disabled={actionBusy}
                      placeholder="영상 아래에 표시되는 본문 내용입니다"
                    />
                  </label>

                  <div className="admin-form-span admin-sessions">
                    <div className="admin-sessions-head">
                      <h3>세션 (선택)</h3>
                      <p className="admin-period">
                        비우면 기존처럼 모듈 영상 하나만 재생합니다. 프리셋으로 빠르게 추가할 수 있습니다.
                      </p>
                    </div>
                    <div className="admin-session-presets">
                      {SESSION_PRESETS.map((label) => (
                        <button
                          key={label}
                          type="button"
                          className="btn-outline admin-action"
                          disabled={actionBusy}
                          onClick={() => {
                            setSessionRows((rows) =>
                              renumberSessions([...rows, blankSession(rows.length, label)]),
                            );
                          }}
                        >
                          + {label}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="btn-outline admin-action"
                        disabled={actionBusy}
                        onClick={() => {
                          setSessionRows((rows) =>
                            renumberSessions([...rows, blankSession(rows.length, '')]),
                          );
                        }}
                      >
                        + 직접 입력
                      </button>
                    </div>
                    {sessionRows.length === 0 ? (
                      <p className="admin-period">등록된 세션이 없습니다.</p>
                    ) : (
                      <ul className="admin-session-list">
                        {sessionRows.map((s, idx) => (
                          <li key={s.key} className="admin-session-item">
                            <div className="admin-session-toolbar">
                              <span className="admin-session-index">#{idx + 1}</span>
                              <button
                                type="button"
                                className="btn-outline admin-action"
                                disabled={actionBusy || idx === 0}
                                onClick={() => {
                                  setSessionRows((rows) => {
                                    const next = [...rows];
                                    const tmp = next[idx - 1];
                                    next[idx - 1] = next[idx];
                                    next[idx] = tmp;
                                    return renumberSessions(next);
                                  });
                                }}
                              >
                                위로
                              </button>
                              <button
                                type="button"
                                className="btn-outline admin-action"
                                disabled={actionBusy || idx === sessionRows.length - 1}
                                onClick={() => {
                                  setSessionRows((rows) => {
                                    const next = [...rows];
                                    const tmp = next[idx + 1];
                                    next[idx + 1] = next[idx];
                                    next[idx] = tmp;
                                    return renumberSessions(next);
                                  });
                                }}
                              >
                                아래로
                              </button>
                              <button
                                type="button"
                                className="btn-outline admin-action"
                                disabled={actionBusy}
                                onClick={() => {
                                  setSessionRows((rows) =>
                                    renumberSessions(rows.filter((r) => r.key !== s.key)),
                                  );
                                }}
                              >
                                삭제
                              </button>
                            </div>
                            <div className="admin-session-fields">
                              <label>
                                제목
                                <input
                                  value={s.title}
                                  maxLength={80}
                                  disabled={actionBusy}
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    setSessionRows((rows) =>
                                      rows.map((r) => (r.key === s.key ? { ...r, title: v } : r)),
                                    );
                                  }}
                                  placeholder="예: 안내"
                                  required
                                />
                              </label>
                              <label>
                                길이 표기
                                <input
                                  value={s.duration_label}
                                  maxLength={40}
                                  disabled={actionBusy}
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    setSessionRows((rows) =>
                                      rows.map((r) =>
                                        r.key === s.key ? { ...r, duration_label: v } : r,
                                      ),
                                    );
                                  }}
                                  placeholder="예: 3분"
                                />
                              </label>
                              <label className="admin-form-span">
                                세션 영상 (mp4 / webm)
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm,.mp4,.webm"
                                  disabled={actionBusy}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0] || null;
                                    setSessionRows((rows) =>
                                      rows.map((r) => (r.key === s.key ? { ...r, file: f } : r)),
                                    );
                                  }}
                                />
                                <span className="admin-period">
                                  {s.file
                                    ? `선택됨: ${s.file.name}`
                                    : s.storage_path
                                      ? `저장됨: ${s.storage_path}`
                                      : '미업로드 · 샘플 재생'}
                                </span>
                              </label>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                {uploadPct != null ? (
                  <div className="admin-upload-progress" aria-live="polite">
                    <p>업로드 진행 {uploadPct}%</p>
                    <div className="admin-upload-bar" role="progressbar" aria-valuenow={uploadPct} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: `${Math.max(0, Math.min(100, uploadPct))}%` }} />
                    </div>
                    <p className="admin-period">업로드 중 문제가 생기면 이 아래에 오류 안내가 표시됩니다.</p>
                    {uploadAbort ? (
                      <button
                        type="button"
                        className="btn-outline admin-action"
                        onClick={() => uploadAbort.abort()}
                      >
                        업로드 취소
                      </button>
                    ) : null}
                  </div>
                ) : null}
                <div className="admin-row-actions">
                  <button type="submit" className="btn-primary" disabled={busy || actionBusy}>
                    {actionBusy ? '저장 중…' : '저장'}
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    disabled={actionBusy}
                    onClick={() => {
                      setForm(blankForm(lessons));
                      setSessionRows([]);
                      setUploadFile(null);
                      setCaptionFile(null);
                      resetThumbState(null);
                      setLessonError(null);
                      setFormDirty(false);
                    }}
                  >
                    초기화
                  </button>
                </div>
              </form>
            </div>
          )}

          <p className="member-note">
            운영자 권한 변경 후에는 다시 로그인해야 적용됩니다. 현재 토스페이먼츠는 도입 문의만 완료된 상태이며 실결제는 연동되지 않았습니다.
          </p>
        </>
      )}
    </section>
  );
}
