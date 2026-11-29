'use client';

import { useCallback, useEffect, useState } from 'react';
import { getMemberClient } from '@/lib/member-client';
import { listPaymentRecords, type PaymentRecordRow } from '@/lib/admin-ext';
import { TOSS_STATUS } from '@/lib/toss';

function formatSeoul(iso: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
}

/**
 * P0-6: payments ledger — READ-ONLY record view + empty states.
 * No charge / billing-key / refund execution exists here by design.
 */
export default function AdminPaymentsPanel({ disabled }: { disabled: boolean }) {
  const [rows, setRows] = useState<PaymentRecordRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('결제 기록을 불러오는 중입니다.');
  const [tableMissing, setTableMissing] = useState(false);

  const load = useCallback(async () => {
    const client = getMemberClient();
    if (!client) {
      setMsg('관리 콘솔 연결을 준비하고 있습니다.');
      return;
    }
    setBusy(true);
    try {
      const list = await listPaymentRecords(client);
      setRows(list);
      setTableMissing(false);
      setMsg(
        list.length === 0
          ? '기록된 결제 내역이 없습니다. (실결제 미연동 — 토스는 도입 문의만 완료)'
          : `결제 기록 ${list.length}건을 불러왔습니다. (조회 전용)`,
      );
    } catch {
      setRows([]);
      setTableMissing(true);
      setMsg('결제 기록 테이블이 아직 없습니다. 마이그레이션 0012 적용 후 표시됩니다.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const failed = rows.filter((r) => r.status === 'failed' || r.status === 'past_due');

  return (
    <div role="tabpanel">
      <p className="admin-panel-meta">
        결제·환불 내역 조회 전용 탭입니다. 실제 결제 처리·빌링키 발급·환불 실행 기능은 없습니다.
      </p>
      <p className="admin-toss-banner" role="status">
        {TOSS_STATUS.bannerKo}
      </p>
      <p className="admin-status-msg" role="status" aria-live="polite">
        {msg}
      </p>
      <div className="admin-toolbar">
        <button type="button" className="btn-outline" disabled={disabled || busy} onClick={() => void load()}>
          새로고침
        </button>
      </div>
      {failed.length > 0 ? (
        <p className="admin-error" role="alert">
          결제 확인 필요 {failed.length}건 — 아래 목록에서 상태를 확인하세요. (재시도 실행은 미지원)
        </p>
      ) : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">시각 · 주문</th>
              <th scope="col">회원 · 금액</th>
              <th scope="col">상태 · 영수증</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  {busy
                    ? '불러오는 중…'
                    : tableMissing
                      ? '결제 기록 테이블이 없습니다. (0012 마이그레이션 적용 후 표시)'
                      : '기록된 결제·환불 내역이 없습니다. 실결제 연동 전까지 이 화면은 비어 있습니다.'}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="admin-member-email">{r.order_id || '(주문번호 없음)'}</div>
                    <div className="admin-period">{formatSeoul(r.created_at)}</div>
                  </td>
                  <td>
                    <div className="admin-member-email">{r.email || '(이메일 없음)'}</div>
                    <div className="admin-period">
                      {r.amount_krw.toLocaleString('ko-KR')}원 · {r.method || '수단 미상'}
                    </div>
                  </td>
                  <td>
                    <div className="admin-status-row">
                      <span className="admin-badge">{r.status || 'pending'}</span>
                    </div>
                    <div className="admin-period">
                      {r.receipt_url ? (
                        <a href={r.receipt_url} target="_blank" rel="noreferrer">
                          영수증 열기
                        </a>
                      ) : (
                        '영수증 없음'
                      )}
                      {r.note ? <br /> : null}
                      {r.note}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="member-note">
        부분/전액 환불과 결제 실패 재시도는 실결제 연동 후 별도 백엔드에서 처리합니다. 이 탭에서는
        실행 버튼을 제공하지 않습니다.
      </p>
    </div>
  );
}
