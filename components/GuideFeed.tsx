"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";

export interface GuideFeedItem {
  slug: string;
  title: string;
  excerpt: string;
  datePublished: string;
  readingMinutes: number;
  tags: string[];
}

const PER_PAGE = 5;

/* 썸네일: 글에 사진이 없어 색면 + 단순 아이콘으로 표시한다.
   색은 홈페이지 토큰(스카이·웜·미스트·브론즈 계열) 안에서만 쓰고, 토스 파랑은 쓰지 않는다. */
const THUMBS: Record<string, { bg: string; icon: string }> = {
  "magok-vocal-lesson": { bg: "bg-warm", icon: "book" },
  "straw-phonation-diameter": { bg: "bg-sky-muted", icon: "straw" },
  "straw-air-vs-water": { bg: "bg-sky-soft", icon: "water" },
  "loud-sovt-vocal-loading": { bg: "bg-warm", icon: "loud" },
  "vibrato-muscle-activity": { bg: "bg-mist-soft", icon: "wave" },
  "twang-narrowing-mri": { bg: "bg-accent-soft", icon: "throat" },
  "high-note-blocked-two-causes": { bg: "bg-sky-muted", icon: "up" },
  "mix-voice-yodel": { bg: "bg-mist-soft", icon: "jump" },
  "falsetto-to-chest-narrowing": { bg: "bg-accent-soft", icon: "hum" },
  "not-enough-breath-two-causes": { bg: "bg-sky-soft", icon: "down" },
};

const NAVY = "#20394F";
const BRONZE = "#7A5A2E";

const ICONS: Record<string, ReactNode> = {
  straw: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <rect x="52" y="6" width="10" height="52" rx="5" transform="rotate(18 57 32)" fill={NAVY} />
      <path d="M20 66c10-6 20 4 30-2s20 4 30-2 14 2 20 0" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      <circle cx="30" cy="52" r="4" fill={BRONZE} />
      <circle cx="88" cy="48" r="5" fill={BRONZE} />
    </svg>
  ),
  wave: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <path d="M8 40h14l6-18 8 36 8-28 6 10h14l6-14 8 22 6-8h28" stroke={NAVY} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  mic: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <rect x="52" y="8" width="16" height="34" rx="8" fill={NAVY} />
      <path d="M38 34a22 22 0 0 0 44 0M60 56v14M44 72h32" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  throat: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <circle cx="60" cy="34" r="20" stroke={NAVY} strokeWidth="4" />
      <path d="M48 30c4 5 8 5 12 0s8-5 12 0" stroke={BRONZE} strokeWidth="4" strokeLinecap="round" />
      <path d="M60 54v16" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  up: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <path d="M14 64 44 44l18 10L96 18" stroke={NAVY} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M80 16h18v18" stroke={BRONZE} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  water: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <path d="M24 30h72v34a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8V30Z" fill="#B8CDE0" />
      <path d="M24 44c10-6 18 4 28-2s18 4 28-2 12 2 16 0v20a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8V44Z" fill={NAVY} />
      <rect x="56" y="6" width="8" height="44" rx="4" transform="rotate(14 60 28)" fill={BRONZE} />
    </svg>
  ),
  hum: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <circle cx="44" cy="38" r="6" fill={NAVY} />
      <path d="M62 22c10 6 10 26 0 32M76 14c16 10 16 38 0 48" stroke={BRONZE} strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  loud: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <path d="M22 32v16h12l20 14V18L34 32H22Z" fill={NAVY} />
      <path d="M66 28c8 6 8 18 0 24M78 20c12 10 12 30 0 40" stroke={BRONZE} strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  jump: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <path d="M12 58h28V30h28v28h40" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
      <path d="M40 44c10-16 18-16 28 0" stroke={BRONZE} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 7" />
    </svg>
  ),
  note: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <circle cx="42" cy="58" r="10" fill={NAVY} />
      <circle cx="88" cy="50" r="10" fill={BRONZE} />
      <path d="M52 58V18l46-8v40" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  ),
  down: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <path d="M60 12v36M44 34l16 16 16-16" stroke={NAVY} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M28 66h64" stroke="#5A6B7C" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  book: (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
      <path d="M60 18C50 10 34 10 24 14v48c10-4 26-4 36 4 10-8 26-8 36-4V14c-10-4-26-4-36 4Z" stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
      <path d="M60 18v48" stroke={NAVY} strokeWidth="3" />
    </svg>
  ),
};

function Thumb({ slug, className }: { slug: string; className?: string }) {
  const t = THUMBS[slug] ?? { bg: "bg-sky-muted", icon: "book" };
  return (
    <span
      className={`flex items-center justify-center overflow-hidden ${t.bg} ${className ?? ""}`}
      aria-hidden="true"
    >
      <span className="block w-[44%] max-w-[150px] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
        {ICONS[t.icon] ?? ICONS.book}
      </span>
    </span>
  );
}

function Meta({ item }: { item: GuideFeedItem }) {
  return (
    <span className="block text-sm text-faint">
      {item.datePublished} · 약 {item.readingMinutes}분 읽기
    </span>
  );
}

/**
 * 코칭노트 목록 피드 (토스피드 스타일).
 * 글 데이터는 lib/articles.ts에서 그대로 받는다. 이 컴포넌트에서 글을 만들거나 제목·요약을 바꾸지 않는다.
 * 카테고리 탭은 각 글의 첫 번째 태그에서만 파생한다.
 */
export default function GuideFeed({ items }: { items: GuideFeedItem[] }) {
  const categories = useMemo(() => {
    const cats: string[] = ["전체"];
    for (const a of items) {
      const c = a.tags[0];
      if (c && !cats.includes(c)) cats.push(c);
    }
    return cats;
  }, [items]);

  // 추천 아티클: 발행일 최신 3개 (같은 날짜는 기존 배열 순서 유지)
  const recommended = useMemo(
    () =>
      [...items]
        .sort((a, b) =>
          a.datePublished < b.datePublished ? 1 : a.datePublished > b.datePublished ? -1 : 0,
        )
        .slice(0, 3),
    [items],
  );

  const [cat, setCat] = useState("전체");
  const [page, setPage] = useState(1);

  const filtered = cat === "전체" ? items : items.filter((a) => a.tags[0] === cat);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  return (
    <>
      {/* 추천 아티클 */}
      <section aria-labelledby="guide-rec-title">
        <h2
          id="guide-rec-title"
          className="text-2xl font-extrabold tracking-[-0.03em] text-navy sm:text-[28px]"
        >
          추천 아티클
        </h2>
        <div className="mt-7 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-9">
          {recommended.map((a) => (
            <Link key={a.slug} href={`/guide/${a.slug}/`} className="group block text-left">
              <Thumb slug={a.slug} className="aspect-[16/10] w-full rounded-2xl transition group-hover:brightness-[0.98]" />
              <span className="mt-4 block text-[13px] font-medium text-faint">{a.tags[0]}</span>
              <span className="mt-2 block break-keep text-[20px] font-bold leading-[1.45] tracking-[-0.02em] text-navy group-hover:text-accent">
                {a.title}
              </span>
              <span className="mt-2.5 block">
                <Meta item={a} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 카테고리 탭 + 전체 목록 */}
      <nav className="mt-16 flex flex-wrap gap-x-[18px] gap-y-1 sm:mt-[88px] sm:gap-x-[26px]" aria-label="카테고리">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setCat(c);
              setPage(1);
            }}
            aria-pressed={c === cat}
            className={`min-h-12 px-0.5 py-2 text-[22px] font-extrabold tracking-[-0.03em] sm:text-[27px] ${
              c === cat ? "text-navy" : "text-[#C2C9D1] hover:text-faint"
            }`}
          >
            {c}
          </button>
        ))}
      </nav>

      <div className="divide-y divide-line-soft border-t border-line-soft">
        {pageItems.map((a) => (
          <Link
            key={a.slug}
            href={`/guide/${a.slug}/`}
            className="group flex items-center gap-4 py-6 sm:gap-10 sm:py-[30px]"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium text-faint">{a.tags[0]}</span>
              <span className="mt-2 block break-keep text-[17px] font-bold leading-[1.4] text-navy group-hover:text-accent sm:text-[21px]">
                {a.title}
              </span>
              <span className="mt-2.5 hidden break-keep text-[15px] leading-[1.6] text-faint line-clamp-2 sm:block">
                {a.excerpt}
              </span>
              <span className="mt-3 block">
                <Meta item={a} />
              </span>
            </span>
            <Thumb
              slug={a.slug}
              className="aspect-[16/10.5] w-[118px] shrink-0 rounded-xl sm:w-[270px] sm:rounded-2xl"
            />
          </Link>
        ))}
      </div>

      {/* 페이지 번호 */}
      <div className="mt-7 flex flex-wrap items-center gap-1" aria-label="페이지">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setPage(n)}
            aria-current={n === safePage ? "page" : undefined}
            className={`flex h-9 min-h-9 min-w-9 items-center justify-center rounded-full px-1.5 text-[15px] ${
              n === safePage ? "bg-[#F2F4F6] font-bold text-navy" : "text-faint hover:bg-[#F2F4F6]"
            }`}
          >
            {n}
          </button>
        ))}
        {safePage < totalPages && (
          <button
            type="button"
            onClick={() => setPage(safePage + 1)}
            aria-label="다음 페이지"
            className="flex h-9 min-h-9 w-9 items-center justify-center rounded-full text-faint hover:bg-[#F2F4F6]"
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" className="h-4 w-4">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    </>
  );
}
