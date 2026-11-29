'use client';

import { useCallback, useEffect, useState } from 'react';
import { getMemberClient } from '@/lib/member-client';
import {
  SITE_SETTING_LABELS,
  createPromoCode,
  getSiteSettings,
  listLessonBucketObjects,
  listPromoCodes,
  makePromoCode,
  setPromoActive,
  setSiteSetting,
  type PromoCodeRow,
} from '@/lib/admin-ext';

/** P1-7 + P1-8 + P1-9: storage orphans, site settings, promo codes. */
export default function AdminOpsPanel({ disabled }: { disabled: boolean }) {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [settingsMsg, setSettingsMsg] = useState('홈페이지 설정을 불러오는 중입니다.');
  const [promos, setPromos] = useState<PromoCodeRow[]>([]);
  const [promoMsg, setPromoMsg] = useState('프로모션 코드를 불러오는 중입니다.');
  const [storageMsg, setStorageMsg] = useState(
    '스토리지 버튼을 눌러 용량·고아 파일을 점검하세요.',
  );
  const [storageLines, setStorageLines] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [newPeriod, setNewPeriod] = useState('7');
  const [newMax, setNewMax] = useState('');
  const [newNote, setNewNote] = useState('');

  const loadSettings = useCallback(async () => {
    const client = getMemberClient();
    if (!client) return;
    try {
      setSettings(await getSiteSettings(client));
      setSettingsMsg('홈페이지 설정을 불러왔습니다. (DB 저장, 재배포 불필요)');
    } catch {
      setSettingsMsg('설정 테이블이 아직 없습니다. 마이그레이션 0012 적용 후 표시됩니다.');
    }
  }, []);

  const loadPromos = useCallback(async () => {
    const client = getMemberClient();
    if (!client) return;
    try {
      setPromos(await listPromoCodes(client));
      setPromoMsg('프로모션 코드를 불러왔습니다.');
    } catch {
      setPromos([]);
      setPromoMsg('프로모션 테이블이 아직 없습니다. 마이그레이션 0012 적용 후 표시됩니다.');
    }
  }, []);

  useEffect(() => {
    void loadSettings();
    void loadPromos();
  }, [loadSettings, loadPromos]);

  async function saveSetting(key: string, value: string) {
    const client = getMemberClient();
    if (!client) return;
    const { data } = await client.auth.getUser();
    setBusy(true);
    try {
      await setSiteSetting(client, key, value, data.user?.email || '');
      setSettingsMsg(`「${SITE_SETTING_LABELS[key] || key}」을 저장했습니다.`);
    } catch {
      setSettingsMsg('설정 저장에 실패했습니다. 권한·재로그인 후 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function issuePromo() {
    const client = getMemberClient();
    if (!client) return;
    const days = Math.max(1, Number(newPeriod) || 7);
    const max = newMax.trim() === '' ? null : Math.max(1, Number(newMax) || 1);
    setBusy(true);
    try {
      await createPromoCode(client, {
        code: makePromoCode(),
        period_days: days,
        max_uses: max,
        note: newNote.trim(),
        expires_at: null,
      });
      setNewNote('');
      await loadPromos();
      setPromoMsg('프로모션 코드를 발급했습니다.');
    } catch {
      setPromoMsg('발급에 실패했습니다. 권한·재로그인 후 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function togglePromo(id: string, active: boolean) {
    const client = getMemberClient();
    if (!client) return;
    setBusy(true);
    try {
      await setPromoActive(client, id, active);
      await loadPromos();
      setPromoMsg(active ? '코드를 활성화했습니다.' : '코드를 비활성화했습니다.');
    } catch {
      setPromoMsg('상태 변경에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  }

  async function scanStorage(referenced: string[]) {
    const client = getMemberClient();
    if (!client) return;
    setBusy(true);
    setStorageMsg('스토리지 목록을 가져오는 중입니다…');
    try {
      const objs = await listLessonBucketObjects(client);
      const ref = new Set(referenced.filter(Boolean));
      const total = objs.reduce((a, o) => a + o.size, 0);
      const orphans = objs.filter((o) => !ref.has(o.path));
      setStorageLines([
        `객체 ${objs.length}개 · 합계 ${(total / 1024 / 1024).toFixed(1)}MB`,
        `DB 미참조(고아 후보) ${orphans.length}개`,
        ...orphans.slice(0, 20).map((o) => `· ${o.path} (${Math.round(o.size / 1024)}KB)`),
        ...(orphans.length > 20 ? [`· … 외 ${orphans.length - 20}개`] : []),
      ]);
      setStorageMsg('점검 완료. 삭제는 스토리지 콘솔에서 직접 처리하세요. (오삭제 방지)');
    } catch {
      setStorageMsg('스토리지 목록을 가져오지 못했습니다. 권한·재로그인 후 다시 시도해 주세요.');
      setStorageLines([]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div role="tabpanel">
      <p className="admin-panel-meta">운영 도구 · 홈페이지 설정, 쿠폰, 스토리지 점검.</p>

      <form className="admin-lesson-form" onSubmit={(e) => e.preventDefault()}>
        <h2>홈페이지 설정 (P1-8)</h2>
        <p className="admin-status-msg" role="status" aria-live="polite">
          {settingsMsg}
        </p>
        <div className="admin-form-grid">
          {Object.keys(SITE_SETTING_LABELS).map((key) => (
            <label key={key} className="admin-form-span">
              {SITE_SETTING_LABELS[key]}
              <textarea
                value={settings[key] || ''}
                onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
                rows={key === 'trial_notice' ? 3 : 1}
                disabled={disabled || busy}
                placeholder="미설정"
              />
              <span>
                <button
                  type="button"
                  className="btn-outline admin-action"
                  disabled={disabled || busy}
                  onClick={() => void saveSetting(key, settings[key] || '')}
                >
                  저장
                </button>
              </span>
            </label>
          ))}
        </div>
        <p className="member-note">
          가격은 건드리지 않습니다. 이 설정은 공지·외부 신청 링크·체험 안내 문구만 다룹니다.
        </p>
      </form>

      <form
        className="admin-lesson-form"
        onSubmit={(e) => {
          e.preventDefault();
          void issuePromo();
        }}
      >
        <h2>프로모션 코드 (P1-9)</h2>
        <p className="admin-status-msg" role="status" aria-live="polite">
          {promoMsg}
        </p>
        <div className="admin-form-grid">
          <label>
            무료 기간(일)
            <select value={newPeriod} onChange={(e) => setNewPeriod(e.target.value)} disabled={disabled || busy}>
              <option value="7">7일</option>
              <option value="14">14일</option>
              <option value="30">30일</option>
            </select>
          </label>
          <label>
            최대 사용 횟수 (비우면 무제한)
            <input
              type="number"
              value={newMax}
              onChange={(e) => setNewMax(e.target.value)}
              min={1}
              disabled={disabled || busy}
            />
          </label>
          <label className="admin-form-span">
            메모 (예: 원데이 수강생 — 11월 기수)
            <input
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              maxLength={120}
              disabled={disabled || busy}
            />
          </label>
        </div>
        <div className="admin-row-actions" style={{ marginTop: '.75rem' }}>
          <button type="submit" className="btn-primary" disabled={disabled || busy}>
            코드 발급
          </button>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">코드 · 기간</th>
                <th scope="col">사용 현황</th>
                <th scope="col">관리</th>
              </tr>
            </thead>
            <tbody>
              {promos.length === 0 ? (
                <tr>
                  <td colSpan={3}>발급된 코드가 없습니다.</td>
                </tr>
              ) : (
                promos.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-member-email">{p.code}</div>
                      <div className="admin-period">
                        {p.period_days}일권 {p.active ? '' : '· 비활성'}
                        {p.note ? ` · ${p.note}` : ''}
                      </div>
                    </td>
                    <td>
                      <div className="admin-period">
                        {p.used_count}회 사용{p.max_uses != null ? ` / 최대 ${p.max_uses}회` : ' / 무제한'}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-outline admin-action"
                        disabled={disabled || busy}
                        onClick={() => void togglePromo(p.id, !p.active)}
                      >
                        {p.active ? '비활성화' : '활성화'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </form>

      <div className="admin-lesson-form">
        <h2>스토리지 점검 (P1-7)</h2>
        <p className="admin-status-msg" role="status" aria-live="polite">
          {storageMsg}
        </p>
        {storageLines.length > 0 ? (
          <ul className="admin-period">
            {storageLines.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        ) : null}
        <div className="admin-row-actions" style={{ marginTop: '.75rem' }}>
          <button
            type="button"
            className="btn-outline"
            disabled={disabled || busy}
            onClick={() => {
              const evt = new CustomEvent('voispeech:storage-scan');
              window.dispatchEvent(evt);
              void scanStorage(
                (window as unknown as { __voispeechRefs?: string[] }).__voispeechRefs || [],
              );
            }}
          >
            용량·고아 파일 점검
          </button>
        </div>
        <p className="member-note">
          삭제 실행 버튼은 두지 않았습니다. 고아 후보는 스토리지 콘솔에서 확인 후 직접 삭제하세요.
        </p>
      </div>
    </div>
  );
}
