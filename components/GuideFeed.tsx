"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Hourglass from "lucide-react/icons/hourglass";
import UiIcon from "./UiIcon";

export interface GuideFeedItem {
  slug: string;
  title: string;
  excerpt: string;
  datePublished: string;
  readingMinutes: number;
  tags: string[];
}

const PER_PAGE = 5;

/* 썸네일: 제미나이로 만든 납작한 토스피드 스타일 일러스트.
   파일은 public/guide-thumbnails/<슬러그>.webp (가로 1200px, WebP).
   추천 카드·목록 카드·검색 오버레이에서 같은 이미지를 쓴다. */
export const GUIDE_THUMB_SRC: Record<string, string> = {
  "magok-vocal-lesson": "/guide-thumbnails/magok-vocal-lesson.webp",
  "straw-phonation-diameter": "/guide-thumbnails/straw-phonation-diameter.webp",
  "straw-air-vs-water": "/guide-thumbnails/straw-air-vs-water.webp",
  "loud-sovt-vocal-loading": "/guide-thumbnails/loud-sovt-vocal-loading.webp",
  "vibrato-muscle-activity": "/guide-thumbnails/vibrato-muscle-activity.webp",
  "twang-narrowing-mri": "/guide-thumbnails/twang-narrowing-mri.webp",
  "high-note-blocked-two-causes": "/guide-thumbnails/high-note-blocked-two-causes.webp",
  "mix-voice-yodel": "/guide-thumbnails/mix-voice-yodel.webp",
  "falsetto-to-chest-narrowing": "/guide-thumbnails/falsetto-to-chest-narrowing.webp",
  "not-enough-breath-two-causes": "/guide-thumbnails/not-enough-breath-two-causes.webp",
};

/* 썸네일 경로: 파일 규칙이 public/guide-thumbnails/<슬러그>.webp 로 고정돼 있어
   목록에 없는 새 글도 같은 경로로 찾는다. 기존 10개는 위 목록이 우선한다. */
export function guideThumbSrc(slug: string): string {
  return GUIDE_THUMB_SRC[slug] ?? `/guide-thumbnails/${slug}.webp`;
}

function Thumb({ slug, className }: { slug: string; className?: string }) {
  const src = guideThumbSrc(slug);
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      className={`block object-cover ${className ?? ""}`}
      aria-hidden="true"
    />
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

  // 상단 바 모바일 메뉴에서 카테고리를 고르면 여기로 알려준다.
  // 목록 페이지에 있을 때는 커스텀 이벤트로, 상세 페이지에서 넘어올 때는
  // sessionStorage로 전달받는다 (정적 export라 URL 쿼리는 쓰지 않음).
  useEffect(() => {
    const apply = (next: string) => {
      if (categories.includes(next)) {
        setCat(next);
        setPage(1);
      }
    };
    const onEvent = (e: Event) => apply((e as CustomEvent<string>).detail);
    window.addEventListener("guide:category", onEvent);
    try {
      const saved = sessionStorage.getItem("guide:category");
      if (saved) {
        apply(saved);
        sessionStorage.removeItem("guide:category");
      }
    } catch {
      /* 저장 읽기 실패 시 무시 */
    }
    return () => window.removeEventListener("guide:category", onEvent);
  }, [categories]);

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
              <span className="mt-4 block break-keep text-[20px] font-bold leading-[1.45] tracking-[-0.02em] text-navy group-hover:text-accent">
                {a.title}
              </span>
              <span className="mt-2 block break-keep text-[15px] leading-[1.6] text-faint line-clamp-2">
                {a.excerpt}
              </span>
              <span className="mt-2.5 flex items-center gap-1.5 text-sm text-faint">
                <UiIcon icon={Hourglass} size={15} />
                약 {a.readingMinutes}분 읽기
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

      {/* 글 목록: 토스피드 홈처럼 세로로 쌓이는 카드.
          큰 썸네일이 위에 꽉 차고, 아래에 글제목·부제·읽는 시간만 나온다.
          날짜·글쓴이·태그는 목록 카드에 넣지 않는다. */}
      <div
        id="guide-list"
        className="mt-10 grid scroll-mt-24 grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2"
      >
        {pageItems.map((a) => (
          <Link
            key={a.slug}
            href={`/guide/${a.slug}/`}
            className="group block text-left"
          >
            <Thumb
              slug={a.slug}
              className="aspect-[16/10] w-full rounded-2xl transition group-hover:brightness-[0.98]"
            />
            <span className="mt-4 block break-keep text-[20px] font-bold leading-[1.45] tracking-[-0.02em] text-navy group-hover:text-accent">
              {a.title}
            </span>
            <span className="mt-2 block break-keep text-[15px] leading-[1.6] text-faint line-clamp-2">
              {a.excerpt}
            </span>
            <span className="mt-2.5 flex items-center gap-1.5 text-sm text-faint">
              <UiIcon icon={Hourglass} size={15} />
              약 {a.readingMinutes}분 읽기
            </span>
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
