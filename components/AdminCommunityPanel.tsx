'use client';

import { useCallback, useEffect, useState } from 'react';
import { getMemberClient } from '@/lib/member-client';
import {
  createCommunityPost,
  deleteCommunityPost,
  type CommunityChannel,
} from '@/lib/community';
import { listCommunityAdmin, type AdminCommunityRow } from '@/lib/admin-ext';

const CHANNELS: CommunityChannel[] = ['공지', '질문', '연습 나눔', '작은 변화'];

function formatSeoul(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
}

/** P0-4: community admin — notice compose, channel browse, unanswered filter, delete. */
export default function AdminCommunityPanel({ disabled }: { disabled: boolean }) {
  const [rows, setRows] = useState<AdminCommunityRow[]>([]);
  const [channel, setChannel] = useState<string>('');
  const [unansweredOnly, setUnansweredOnly] = useState(false);
  const [noticeBody, setNoticeBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('커뮤니티 글을 불러오는 중입니다.');

  const load = useCallback(async () => {
    const client = getMemberClient();
    if (!client) {
      setMsg('관리 콘솔 연결을 준비하고 있습니다.');
      return;
    }
    setBusy(true);
    try {
      const list = await listCommunityAdmin(client, channel || undefined);
      setRows(list);
      setMsg(`글 ${list.length}건을 불러왔습니다.`);
    } catch {
      setRows([]);
      setMsg('커뮤니티 글을 불러오지 못했습니다. (테이블·권한 확인 필요)');
    } finally {
      setBusy(false);
    }
  }, [channel]);

  useEffect(() => {
    void load();
  }, [load]);

  const replyParentIds = new Set(rows.map((r) => r.parent_id).filter((x): x is string => !!x));
  const visible = unansweredOnly
    ? rows.filter((r) => r.channel === '질문' && !r.parent_id && !replyParentIds.has(r.id))
    : rows;

  async function postNotice() {
    const client = getMemberClient();
    if (!client) return;
    const body = noticeBody.trim();
    if (!body) {
      setMsg('공지 내용을 입력해 주세요.');
      return;
    }
    const { data } = await client.auth.getUser();
    const uid = data.user?.id;
    if (!uid) {
      setMsg('로그인 정보를 확인하지 못했습니다. 다시 로그인해 주세요.');
      return;
    }
    setBusy(true);
    try {
      await createCommunityPost(client, uid, '공지', body, data.user?.email ?? null);
      setNoticeBody('');
      await load();
      setMsg('공지를 등록했습니다.');
    } catch {
      setMsg('공지 등록에 실패했습니다. 권한·재로그인 후 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function removeRow(id: string) {
    const client = getMemberClient();
    if (!client) return;
    if (!window.confirm('이 글을 삭제할까요? 답글도 함께 보이지 않게 됩니다.')) return;
    setBusy(true);
    try {
      await deleteCommunityPost(client, id);
      setRows((prev) => prev.filter((r) => r.id !== id && r.parent_id !== id));
      setMsg('글을 삭제했습니다.');
    } catch {
      setMsg('삭제에 실패했습니다. 권한·재로그인 후 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div role="tabpanel">
      <p className="admin-panel-meta">커뮤니티 관리 · 공지 작성과 부적절 글 정리를 한 곳에서 합니다.</p>
      <p className="admin-status-msg" role="status" aria-live="polite">
        {msg}
      </p>
      <form
        className="admin-lesson-form"
        onSubmit={(e) => {
          e.preventDefault();
          void postNotice();
        }}
      >
        <h2>공지 등록</h2>
        <div className="admin-form-grid">
          <label className="admin-form-span">
            공지 내용
            <textarea
              value={noticeBody}
              onChange={(e) => setNoticeBody(e.target.value)}
              rows={3}
              maxLength={2000}
              disabled={disabled || busy}
              placeholder="예: 설 연휴 휴강 안내"
            />
          </label>
        </div>
        <div className="admin-row-actions" style={{ marginTop: '.75rem' }}>
          <button type="submit" className="btn-primary" disabled={disabled || busy}>
            공지로 등록
          </button>
        </div>
      </form>
      <div className="admin-toolbar">
        <label className="admin-search" style={{ maxWidth: 220 }}>
          <span>채널</span>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            disabled={disabled || busy}
          >
            <option value="">전체</option>
            {CHANNELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-check" style={{ marginTop: 0 }}>
          <input
            type="checkbox"
            checked={unansweredOnly}
            onChange={(e) => setUnansweredOnly(e.target.checked)}
            disabled={disabled || busy}
          />
          미답변 질문만 (질문 채널·답글 없음)
        </label>
        <button type="button" className="btn-outline" disabled={disabled || busy} onClick={() => void load()}>
          새로고침
        </button>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">채널 · 시각</th>
              <th scope="col">내용</th>
              <th scope="col">관리</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  {busy ? '불러오는 중…' : '표시할 글이 없습니다.'}
                </td>
              </tr>
            ) : (
              visible.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="admin-member-email">{r.channel || '(채널 없음)'}</div>
                    <div className="admin-period">
                      {r.parent_id ? `답글 · 부모 ${r.parent_id}` : '원글'}
                      <br />
                      {formatSeoul(r.created_at)}
                    </div>
                  </td>
                  <td>
                    <div className="admin-member-name" style={{ whiteSpace: 'pre-wrap' }}>
                      {r.body.length > 220 ? `${r.body.slice(0, 220)}…` : r.body}
                    </div>
                    <div className="admin-member-id">작성자 {r.user_id.slice(0, 8)}</div>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn-outline admin-action"
                        disabled={disabled || busy}
                        onClick={() => void removeRow(r.id)}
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
    </div>
  );
}
