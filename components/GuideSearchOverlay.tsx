"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Search from "lucide-react/icons/search";
import X from "lucide-react/icons/x";
import Hourglass from "lucide-react/icons/hourglass";
import Logo from "./Logo";
import UiIcon from "./UiIcon";
import { guideThumbSrc } from "./GuideFeed";
import {
  articles,
  articleReadingMinutes,
  AEO_ONLY_SLUGS,
  type Article,
} from "../lib/articles";

// 토스식 검색 오버레이 (사용자 모바일 스크린샷 + 데스크톱 직접 관찰 기준).
// - 화면 전체를 덮는 흰색 오버레이. 맨 위는 로고 왼쪽 + X(닫기) 오른쪽 (로고 가운데 아님).
// - 검색창: 옅은 회색 둥근 직사각형, 왼쪽 돋보기 아이콘. 데스크톱에는 입력창 오른쪽에
//   검색 버튼이 붙고, 모바일에는 입력창만 있음. 버튼 색은 네이비 (토스 파랑 금지).
// - 검색창 아래: 가운데 정렬 '검색어가 고민된다면 이런 콘텐츠 어떠세요?' +
//   가운데 정렬 큰 주제 제목(최신 글의 카테고리) + 추천 글 행 목록.
// - 추천 행: 왼쪽 굵은 글제목(2줄) + 회색 부제(2줄, 말줄임), 오른쪽 작은 둥근 썸네일(약 120px).
// - 검색은 실제로 동작한다: 제목·요약·태그·본문 기준으로 클라이언트에서 바로 필터링.
// - 부드럽게 열리고 닫힌다 (transition). X·ESC·바깥 클릭으로 닫힌다.

const POPULAR_SEARCHES = ["빨대 발성", "고음", "믹스보이스", "트웽", "가성", "호흡"];

function haystack(article: Article): string {
  const parts: string[] = [
    article.title,
    article.excerpt,
    article.description,
    article.conclusion,
    ...(article.tags ?? []),
  ];
  for (const section of article.sections) {
    parts.push(section.heading, ...section.paragraphs);
  }
  return parts.join(" ").toLowerCase();
}

interface RowItem {
  slug: string;
  title: string;
  excerpt: string;
  minutes: number;
}

function SearchRow({
  item,
  showTime,
}: {
  item: RowItem;
  showTime: boolean;
}) {
  const src = guideThumbSrc(item.slug);
  return (
    <Link href={`/guide/${item.slug}/`} className="gd-search-row">
      <span className="gd-search-row-text">
        <span className="gd-search-row-title">{item.title}</span>
        <span className="gd-search-row-excerpt">{item.excerpt}</span>
        {showTime && (
          <span className="gd-search-row-time">
            <UiIcon icon={Hourglass} size={14} />
            약 {item.minutes}분 읽기
          </span>
        )}
      </span>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="gd-search-row-thumb"
          loading="lazy"
        />
      ) : (
        <span
          className="gd-search-row-thumb gd-search-row-thumb-empty"
          aria-hidden="true"
        />
      )}
    </Link>
  );
}

export default function GuideSearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // 추천 글: 발행일 최신 3개 (목록 추천과 같은 규칙) — AI 전용 글은 제외
  const recommended: RowItem[] = useMemo(
    () =>
      [...articles]
        .filter((a) => !AEO_ONLY_SLUGS.has(a.slug))
        .sort((a, b) =>
          a.datePublished < b.datePublished
            ? 1
            : a.datePublished > b.datePublished
              ? -1
              : 0,
        )
        .slice(0, 3)
        .map((a) => ({
          slug: a.slug,
          title: a.title,
          excerpt: a.excerpt,
          minutes: articleReadingMinutes(a),
        })),
    [],
  );
  // 주제 제목: 최신 글의 카테고리 (토스의 '아는 만큼 보이는 주식 투자' 자리) — AI 전용 글은 제외
  const topic = useMemo(() => {
    const newest = [...articles]
      .filter((a) => !AEO_ONLY_SLUGS.has(a.slug))
      .sort((a, b) =>
      a.datePublished < b.datePublished ? 1 : -1,
    )[0];
    return newest?.tags?.[0] ?? "코칭노트";
  }, []);

  const searching = query.trim().length > 0;

  const results: RowItem[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return articles
      .filter((a) => !AEO_ONLY_SLUGS.has(a.slug) && haystack(a).includes(q))
      .map((a) => ({
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        minutes: articleReadingMinutes(a),
      }));
  }, [query]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open ]);

  return (
    <div
      className={`gd-search guide-tps${open ? " is-open" : ""}`}
      role="dialog"
      aria-label="코칭노트 검색"
      aria-hidden={!open}
      onClick={(e) => {
        // 빈 배경을 누르면 닫힌다 (내용 안쪽 클릭은 닫지 않음)
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="gd-search-inner">
        <div className="gd-search-top">
          <span className="site-logo-link">
            <Logo compact />
          </span>
          <button
            type="button"
            className="gd-search-close"
            aria-label="검색 닫기"
            onClick={onClose}
          >
            <UiIcon icon={X} size={22} />
          </button>
        </div>

        <form
          className="gd-search-box"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="gd-search-input-wrap">
            <UiIcon icon={Search} size={20} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="궁금한 발성, 여기서 찾아보세요"
              aria-label="코칭노트 검색어"
            />
          </div>
          <button type="submit" className="gd-search-submit">
            검색
          </button>
        </form>

        {!searching ? (
          <>
            <p className="gd-search-prompt">
              검색어가 고민된다면 이런 콘텐츠 어떠세요?
            </p>
            <h2 className="gd-search-topic">{topic}</h2>
            <div className="gd-search-rows">
              {recommended.map((item) => (
                <SearchRow key={item.slug} item={item} showTime={false} />
              ))}
            </div>
            <div className="gd-search-popular">
              <p className="gd-search-popular-label">인기 검색어</p>
              <div className="gd-search-chips">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="gd-search-chip"
                    onClick={() => setQuery(term)}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <p className="gd-search-result-count">
              {results.length > 0
                ? `'${query.trim()}' — ${results.length}개의 글`
                : `'${query.trim()}'에 대한 검색 결과가 없어요`}
            </p>
            <div className="gd-search-rows">
              {results.map((item) => (
                <SearchRow key={item.slug} item={item} showTime />
              ))}
            </div>
            {results.length === 0 && (
              <div className="gd-search-popular">
                <p className="gd-search-popular-label">인기 검색어</p>
                <div className="gd-search-chips">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      className="gd-search-chip"
                      onClick={() => setQuery(term)}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
