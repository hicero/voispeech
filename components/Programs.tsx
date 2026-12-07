import ArrowUpRight from "lucide-react/icons/arrow-up-right";
import UiIcon from "./UiIcon";
import { isHttpsUrl, onedayPlatforms } from "./siteConfig";

const programs = [
  {
    num: "01",
    name: "ONE-DAY",
    tag: "Entry · 50 min",
    who: "처음 확인 · 방향이 필요할 때",
    desc: "원데이 수업에서 지금 목소리를 확인하고 다음 연습 방향을 잡습니다.",
    points: [
      "5 VOICE CHECK + 개인 발성 코칭 리포트",
      "어떤 조건에서 소리가 달라지는지 비교",
      "혼자 이어갈 연습 포인트 정리",
    ],
    href: "#booking",
    cta: "원데이 클래스 예약",
    primary: true,
  },
  {
    num: "02",
    name: "PRIVATE",
    tag: "1:1 · Ongoing",
    who: "꾸준히 바꾸고 노래에 연결할 때",
    desc: "목표와 연습 여건에 맞춰 이어가는 1:1 레슨입니다. 찾은 변화를 노래에 붙이는 것까지 한 흐름으로 갑니다.",
    points: [
      "저음·고음 연결 · 힘 조절 · 모음 연습",
      "찾은 변화를 노래 구절에 적용",
      "수업마다 다음 연습 우선순위 정리",
    ],
    href: "#booking",
    cta: "1:1 발성 코칭 예약",
    primary: true,
  },
  {
    num: "03",
    name: "ONLINE",
    tag: "Self-paced · Membership",
    who: "수업 사이 혼자 연습할 때",
    desc: "강의 영상으로 수업에서 찾은 소리를 다시 만들고 기록으로 남깁니다. 막히는 부분은 커뮤니티에서 질문하면 됩니다.",
    points: [
      "발성 강의 시청 · 세션별 연습",
      "연습 기록과 진도 남기기",
      "커뮤니티에서 질문 · 나눔",
    ],
    href: "/training",
    cta: "온라인 훈련 둘러보기",
    primary: false,
    note: "세부 구성과 비용은 상담할 때 안내합니다. ONLINE은 멤버십으로 이용합니다.",
  },
];

export default function Programs() {
  return (
    <section id="programs" className="section-pad" style={{ background: "#fff" }}>
      <div className="content-shell">
        <div className="vs-sec-head" data-reveal="fade">
          <p className="vs-eyebrow">PROGRAMS</p>
          <h2 className="vs-sec-title" style={{ marginTop: 14 }}>
            One-Day, Private, Online.
          </h2>
          <p className="vs-sec-sub">
            반으로 나눠 가르치지 않습니다. 시작, 꾸준한 1:1, 사이 연습으로
            이어갑니다.
          </p>
        </div>
        <div className="vs-program-grid">
          {programs.map((p) => (
            <article
              className={`vs-program${p.num === "01" ? " featured" : ""}`}
              data-reveal
              key={p.num}
            >
              <div className="vs-program-meta">
                <span className="pm-left">{p.tag}</span>
                <span className="pm-num">{p.num}</span>
              </div>
              <h3>{p.name}</h3>
              <p className="p-when">{p.who}</p>
              <p className="p-desc">{p.desc}</p>
              <ul className="p-list">
                {p.points.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              {p.note ? <p className="p-note">{p.note}</p> : null}
              <div className="vs-program-foot">
                <a
                  href={p.href}
                  className={`vs-btn vs-btn-card ${
                    p.primary ? "vs-btn-primary" : "vs-btn-secondary"
                  }`}
                >
                  {p.cta} <UiIcon icon={ArrowUpRight} />
                </a>
              </div>
              {p.num === "01" && (
                <div className="oneday-platforms" style={{ marginTop: 20 }}>
                  <p className="oneday-platforms-label">다른 곳에서 신청</p>
                  <div className="oneday-platforms-list">
                    {onedayPlatforms.map((platform) =>
                      isHttpsUrl(platform.url) ? (
                        <a
                          key={platform.name}
                          href={platform.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {platform.name}
                        </a>
                      ) : (
                        <span key={platform.name}>{platform.name}</span>
                      ),
                    )}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
        <p className="section-note">
          세부 구성과 비용은 상담할 때 안내합니다. ONLINE은 멤버십으로
          이용합니다.
        </p>
      </div>
    </section>
  );
}
