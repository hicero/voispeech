import Marquee from "./magicui/marquee";
import LyricsLine from "./LyricsLine";
import { REVIEWS } from "./testimonials";

function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span className="vs-stars" role="img" aria-label={label}>
      {"★".repeat(value)}
      {"☆".repeat(Math.max(0, 5 - value))}
    </span>
  );
}

export default function Testimonials() {
  // 사용자 지시: 옆으로 흐르는 마퀴 카드로 표시, 소개 문구 삭제,
  // 날짜 표시 삭제, 개별 카드에 전부 별 5개 표시.
  // (모임 후기는 당근에 별점이 없지만 카드에는 5개로 통일.)
  // 본문이 없는 후기(별점만 남긴 경우, 예: 조용한괴물)는 카드에서 뺀다
  // (사용자 지시 2026-11-27 — 데이터 파일에는 그대로 남아 있음).
  const cards = REVIEWS.filter(
    (review) => review.text && review.text.trim().length > 0,
  ).map((review) => {
    const isMeetup = review.source.includes("보컬모임");
    const initial = review.author.trim().charAt(0);
    return (
      <article key={review.id} className="vs-review-card">
        <Stars value={5} label="별점 5점" />
        {review.text ? (
          <p className="review-card-quote">
            {/* 줄바꿈(\n)이 남아 있으면 5줄 클램프가 어긋나 6번째 줄이
                살짝 더 보이는 렌더링 버그가 있어, 본문은 한 문단으로
                이어서 표시 (원문 줄바꿈은 데이터 파일에 그대로 있음) */}
            {review.text.replace(/\s*\n\s*/g, " ").trim()}
          </p>
        ) : null}
        <div className="vs-review-meta">
          <span
            className={`vs-avatar${isMeetup ? " bronze" : ""}`}
            aria-hidden="true"
          >
            {initial}
          </span>
          <span className="vs-review-source">{review.author}</span>
          <span className={`vs-chip${isMeetup ? " vs-chip-bronze" : ""}`}>
            {review.source}
          </span>
        </div>
      </article>
    );
  });

  return (
    <section
      id="testimonials"
      className="section-pad vs-reviews"
      aria-label="수강생 후기"
    >
      <div className="content-shell">
        <div className="vs-sec-head center" data-reveal="fade">
          <h2 className="vs-sec-title">먼저 다녀간 분들의 이야기</h2>
          <p className="vs-sec-sub">당근에 남겨진 실제 수강생 후기입니다</p>
        </div>

        <LyricsLine
          words={["내가", "뭐가", "문제였는지", "정확히", "알게", "되었습니다", "감사해요!!"]}
          author="허상윤"
          source="마곡 당근 보컬모임"
        />

        <div className="review-viewport">
          <Marquee pauseOnHover className="review-marquee" repeat={2}>
            {cards}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
