"use client";

import { useState } from "react";

const jaewooCareer = {
  headlines: [
    "TVF Korea Chapter 회장 (현)",
    "VoiSpeech(보이스피치) 대표 (현)",
    "Justin Vocal Studio & Find Your Voice 대표",
    "홍대 실용음악학원(KMC) 발성 메인 강사",
    "대한발성학회(SKVA) 이사 (전)",
    "Singing Straw Teacher Certification 과정",
  ],
  more: [
    "인하대학교 기계공학 전공",
    "가톨릭대학교 음악과 성악전공",
    "SLS Certified Instructor Level 1 (2012)",
    "한국발성교정협회 정회원",
    "강남세브란스병원 이비인후과 후두음성의학연구소 제5회 실용음악인을 위한 발성워크숍(6주) 수료",
    "도서 「발성학과 보컬」 집필 참여 (군자출판사, 2026)",
    "부천시립합창단 제123회 정기연주회(예술의전당)",
    "가톨릭대 개교 160주년 음악회(명동대성당)",
  ],
  secondaryTitle: "멘토 사사",
  secondaryNote: "국내 · 해외 사사",
  secondaryItems: [
    "Seth Riggs",
    "Greg Enriquez",
    "Kenny Nah",
    "Spencer Welch",
    "최성용",
    "장정우",
    "양준영",
    "김동원",
    "남도현",
  ],
};

const jaehoCareer = {
  headlines: [
    "TVF Korea Chapter 부회장 (현)",
    "김재호 발성교정소 대표 (현)",
    "남스타보컬스튜디오 실장 (현)",
    "한국발성교정협회 정회원 (현)",
    "대한발성학회(SKVA) 이사 (전)",
  ],
  more: [
    "서경대학교 실용음악과 졸업",
    "스피치지도사 1급",
    "음악심리상담사 1급",
    "한국발성교정협회 발성교정사 초급·중급·고급 과정 수료",
    "NDH발성교정아카데미 2기",
    "한양대학병원·강남세브란스병원·분당제생병원·보아스이비인후과 연계 발성교정사 실습 과정 수료",
    "강남세브란스병원 이비인후과 후두음성언어의학연구소 발성이론 워크숍 수료",
  ],
  secondaryTitle: "학술 · 세미나",
  secondaryNote: "학술 · 저술 · 세미나",
  secondaryItems: [
    "도서 「발성학과 보컬」 집필 참여 (군자출판사, 2026)",
    "제1~8회 한국발성교정협회 학술대회 참여",
    "IVA(Institute for Vocal Advancement) 한국 보컬 세미나 참여",
    "Rob Gray 국제 웨비나 「CLA(제약 주도 접근법)의 임상 적용」 참여",
    "Yonsei Laser Voice Surgery Workshop 참여",
  ],
};

function FullCareer({
  name,
  career,
}: {
  name: string;
  career: typeof jaewooCareer;
}) {
  return (
    <div>
      <h3
        style={{
          fontSize: 18,
          fontWeight: 800,
          color: "var(--color-navy)",
          margin: "0 0 8px",
        }}
      >
        {name} 전체 이력
      </h3>
      <ul className="vs-coach-more-list">
        {[...career.headlines, ...career.more].map((item) => (
          <li key={item}>
            <span aria-hidden>·</span>
            {item}
          </li>
        ))}
      </ul>
      <p style={{ marginTop: 16, fontSize: 15, color: "var(--color-muted)" }}>
        <strong style={{ color: "var(--color-navy)" }}>
          {career.secondaryTitle}
        </strong>{" "}
        · {career.secondaryItems.join(" · ")}
      </p>
    </div>
  );
}

export default function Coach() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="coach" className="section-pad" style={{ background: "#F9FAFB" }}>
      <div className="content-shell">
        <div className="vs-coach-grid">
          <div className="vs-coach-visual">
            <img
              src="/coaches/jae-woo.jpg"
              alt="김재우 코치"
              width={720}
              height={900}
              className="vs-cv-photo"
              loading="lazy"
              decoding="async"
            />
            <div className="vs-cv-label">보이스피치 대표 코치</div>
            <div className="vs-cv-name">김재우</div>
            <p className="vs-cv-role">
              TVF Korea Chapter 회장
              <br />
              보컬 코치
            </p>
            <span className="vs-cv-badge">TVF Korea Chapter 회장</span>
          </div>
          <div className="vs-coach-body">
            <h2>
              가르치는 사람이
              <br />
              먼저 검증된 코치
            </h2>
            <p className="lead">
              김재우 코치는 TVF Korea Chapter 회장으로 활동하며, 수강생 한
              사람 한 사람의 목소리를 직접 듣고 방향을 잡아주는 코칭을
              이어오고 있습니다.
            </p>
            <ul className="vs-cred-list">
              <li>
                <span className="vs-cred-year">현재</span>
                <div>
                  <span className="vs-cred-main">TVF Korea Chapter 회장</span>
                  <span className="vs-cred-sub">
                    보이스피치(VoiSpeech) 대표 · 1:1 발성 코칭과 5 Voice
                    Check 운영
                  </span>
                </div>
              </li>
              <li>
                <span className="vs-cred-year">이력</span>
                <div>
                  <span className="vs-cred-main">
                    홍대 실용음악학원(KMC) 발성 메인 강사
                  </span>
                  <span className="vs-cred-sub">
                    대한발성학회(SKVA) 이사 (전)
                  </span>
                </div>
              </li>
              <li>
                <span className="vs-cred-year">2012</span>
                <div>
                  <span className="vs-cred-main">SLS 이력</span>
                  <span className="vs-cred-sub">2012년 과거 이력</span>
                </div>
              </li>
            </ul>
            <div className="vs-coach-stats">
              <div>
                <div className="vs-stat-num">
                  50<small>분</small>
                </div>
                <div className="vs-stat-label">1:1 레슨 시간</div>
              </div>
              <div>
                <div className="vs-stat-num">
                  4<small>회</small>
                </div>
                <div className="vs-stat-label">정규 과정 구성</div>
              </div>
              <div>
                <div className="vs-stat-num">
                  1<small>회</small>
                </div>
                <div className="vs-stat-label">원데이로 가볍게 시작</div>
              </div>
            </div>
          </div>
        </div>

        <div className="vs-coach-sub">
          <div>
            <div className="vs-cs-name">김재호 코치</div>
            <p className="vs-cs-role">
              병원·교육·보컬 현장을 오가며 발성교정과 음성교육을 맡고 있습니다
            </p>
          </div>
          <div className="vs-cs-tags">
            <span className="vs-chip">TVF Korea Chapter 부회장</span>
            <span className="vs-chip">김재호 발성교정소 대표</span>
            <span className="vs-chip">남스타보컬스튜디오 실장</span>
          </div>
        </div>

        <div className="vs-coach-more">
          <div
            className={`expand-panel ${expanded ? "is-open" : ""}`}
            aria-hidden={!expanded}
          >
            <div className="expand-panel-inner">
              <div
                style={{
                  display: "grid",
                  gap: 40,
                  padding: "8px 0 24px",
                }}
              >
                <FullCareer name="김재우 코치" career={jaewooCareer} />
                <FullCareer name="김재호 코치" career={jaehoCareer} />
              </div>
            </div>
          </div>
          <button
            type="button"
            className="expand-toggle"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "전체 이력 접기 −" : "코치 전체 이력 보기 +"}
          </button>
        </div>
      </div>
    </section>
  );
}
