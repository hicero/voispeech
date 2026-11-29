'use client';

import { bookingUrl, isHttpsUrl, onedayPlatforms } from './siteConfig';

/**
 * P0-7: booking summary — links only. No new booking backend.
 * The booking flow lives in public/booking/index.html + Apps Script;
 * admins open it from here instead of a second tab hunt.
 */
export default function AdminBookingPanel() {
  const bookingOk = isHttpsUrl(bookingUrl);
  const platforms = onedayPlatforms.filter((p) => isHttpsUrl(p.url));

  return (
    <div role="tabpanel">
      <p className="admin-panel-meta">
        원데이 예약 바로가기 탭입니다. 읽기 전용 안내와 링크만 제공하며, 새 예약 백엔드는 만들지
        않았습니다.
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">바로가기</th>
              <th scope="col">설명 · 열기</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div className="admin-member-email">예약 페이지</div>
                <div className="admin-period">홈페이지와 동일한 예약 폼</div>
              </td>
              <td>
                {bookingOk ? (
                  <a className="btn-outline admin-action" href={bookingUrl} target="_blank" rel="noreferrer">
                    예약 페이지 열기
                  </a>
                ) : (
                  <span className="admin-period">예약 URL 미설정</span>
                )}
              </td>
            </tr>
            <tr>
              <td>
                <div className="admin-member-email">임베드 예약 (홈 #booking)</div>
                <div className="admin-period">홈페이지 예약 섹션으로 이동</div>
              </td>
              <td>
                <a className="btn-outline admin-action" href="/#booking">
                  홈페이지 예약 섹션
                </a>
              </td>
            </tr>
            {platforms.length === 0 ? (
              <tr>
                <td>
                  <div className="admin-member-email">외부 플랫폼 신청 링크</div>
                </td>
                <td>
                  <span className="admin-period">
                    등록된 외부 신청 링크가 없습니다. 운영 탭 → 홈페이지 설정에서 URL을 입력하세요.
                  </span>
                </td>
              </tr>
            ) : (
              platforms.map((p) => (
                <tr key={p.name}>
                  <td>
                    <div className="admin-member-email">{p.name} 신청 관리</div>
                  </td>
                  <td>
                    <a className="btn-outline admin-action" href={p.url} target="_blank" rel="noreferrer">
                      {p.name} 열기
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="member-note">
        금주 예약 목록 자동 조회는 Apps Script 백엔드 읽기 연동이 필요해 이번 작업에 포함하지
        않았습니다. 확정 명단은 예약 시트(Apps Script 대시보드)에서 확인하세요.
      </p>
    </div>
  );
}
