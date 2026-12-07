import ArrowUpRight from "lucide-react/icons/arrow-up-right";
import UiIcon from "./UiIcon";

const WAVE_HEIGHTS = [
  34, 52, 70, 44, 82, 60, 92, 56, 74, 40, 66, 88, 50, 78, 62, 36, 70, 54, 84,
  46,
];

const CHECK_ROWS: Array<[string, string, string]> = [
  ["01", "현재 패턴 관찰", "CHECK"],
  ["02", "가능한 연결 확인", "INTERPRET"],
  ["03", "다른 조절 시도", "TRAIN"],
  ["04", "노래 적용", "SONG"],
];

const METRICS: Array<[string, string, string]> = [
  ["5", "", "VOICE CHECK 영역"],
  ["4", "", "코칭 단계"],
  ["3", "", "프로그램"],
  ["50", "분", "1:1 수업"],
];

export default function Hero() {
  return (
    <>
      <div id="top" className="scroll-top-anchor" tabIndex={-1} />
      <section className="vs-hero">
        <div className="content-shell">
          <div className="vs-hero-grid">
            <span className="vs-hero-eyebrow">
              VOISPEECH · VOCAL COACHING
            </span>
            <h1>
              내 발성이 어려운 이유부터,
              <br />
              연습의 <span className="accent">방향</span>까지.
            </h1>
            <p className="vs-hero-sub">
              지금 목소리를 먼저 들어봅니다. 어떤 조건에서 소리가 달라지는지 본
              뒤 연습 방향을 정합니다.
            </p>
            <ul className="vs-hero-chips">
              <li>1:1 발성 코칭</li>
              <li>5 VOICE CHECK</li>
              <li>개인 코칭 리포트</li>
            </ul>
            <div className="vs-hero-ctas">
              <a href="#booking" className="vs-btn vs-btn-primary vs-btn-cta">
                수업 예약하기 <UiIcon icon={ArrowUpRight} />
              </a>
              <a
                href="http://pf.kakao.com/_RxflxmX"
                target="_blank"
                rel="noopener noreferrer"
                className="vs-btn vs-btn-secondary vs-btn-lg"
              >
                카카오채널로 문의
              </a>
            </div>
            <div className="vs-check-card-wrap" aria-hidden="true">
              <div className="vs-check-card">
                <div className="vs-check-head">
                  <span className="vs-check-title">5 VOICE CHECK</span>
                  <span className="vs-check-badge">1:1 · 50분</span>
                </div>
                <div className="vs-wave">
                  {WAVE_HEIGHTS.map((h, i) => (
                    <i key={i} style={{ height: `${h}%` }} />
                  ))}
                </div>
                <div className="vs-check-rows">
                  {CHECK_ROWS.map(([num, label, tag]) => (
                    <div className="vs-check-row" key={num}>
                      <span className="dot">{num}</span>
                      {label}
                      <small>{tag}</small>
                    </div>
                  ))}
                </div>
              </div>
              <div className="vs-report-chip">
                <span className="rc-icon">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                    <path d="M9 13h6" />
                    <path d="M9 17h6" />
                  </svg>
                </span>
                <span>
                  <strong>개인 코칭 리포트</strong>
                  <span>5 VOICE CHECK 결과 정리</span>
                </span>
              </div>
            </div>
          </div>
          <a className="vs-scroll-cue" href="#method" aria-label="아래 코칭 방식 섹션으로 이동">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </a>
        </div>

        <div className="vs-metrics">
          <div className="content-shell">
            <div className="vs-metrics-grid">
              {METRICS.map(([num, unit, label]) => (
                <div className="vs-metric" key={label}>
                  <div className="num">
                    {num}
                    {unit ? <em>{unit}</em> : null}
                  </div>
                  <div className="label">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
