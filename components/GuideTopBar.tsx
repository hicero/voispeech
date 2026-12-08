"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Menu from "lucide-react/icons/menu";
import X from "lucide-react/icons/x";
import Search from "lucide-react/icons/search";
import Logo from "./Logo";
import UiIcon from "./UiIcon";
import GuideSearchOverlay from "./GuideSearchOverlay";
import { articles } from "../lib/articles";

// 코칭노트 섹션 전용 상단 바 — 토스피드 홈페이지(https://toss.im/tossfeed) 상단바와 같은 구성.
// 데스크톱: 흰 바 60px, 로고 + 텍스트 메뉴 + 검색 버튼(햄버거 없음).
// 모바일: 로고 + 예약 + 검색 + 햄버거. 오른쪽 묶음은 예약→검색→햄버거
// 순서로 틈 없이 붙인다 (CSS order로만 바꾼다, 데스크톱 순서 유지).
// 목록에서는 항상 흰 바, 상세에서는 히어로 위 투명 바 → 스크롤 시 흰 바 + 읽기 진행줄
// (기존 GuideDetailBar 동작 유지). 밝은 일러스트 위에서는 상단 바 글씨를 네이비로 한다.
// 다크/라이트 모드 버튼은 우리에게 그런 기능이 없어 만들지 않는다.
const navLinks = [
  { href: "/#method", label: "코칭 방식" },
  { href: "/#programs", label: "수업" },
  { href: "/#coach", label: "코치" },
  { href: "/#voice-check", label: "5 Voice Check" },
  { href: "/#results", label: "변화" },
  { href: "/#research", label: "연구" },
  { href: "/guide/", label: "코칭노트" },
  { href: "/training", label: "온라인 훈련" },
];

// 카테고리: 각 글의 첫 번째 태그에서만 파생 (목록 탭과 같은 규칙)
const categories: string[] = (() => {
  const cats: string[] = ["전체"];
  for (const a of articles) {
    const c = a.tags?.[0];
    if (c && !cats.includes(c)) cats.push(c);
  }
  return cats;
})();

export default function GuideTopBar({ variant }: { variant: "list" | "detail" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (variant !== "detail") return;
    const onScroll = () => {
      const hero = document.getElementById("gd-hero");
      const heroBottom = hero
        ? hero.getBoundingClientRect().bottom + window.scrollY
        : window.innerHeight;
      setScrolled(window.scrollY > Math.max(heroBottom - 72, 24));
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [variant]);

  useEffect(() => {
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const solid = variant === "list" || scrolled || menuOpen;

  const selectCategory = (cat: string) => {
    setMenuOpen(false);
    // 목록 페이지에 있으면 그 자리에서 카테고리를 바꾸고, 상세 페이지에 있으면
    // 목록으로 이동한 뒤 카테고리를 적용한다 (정적 export라 URL 쿼리는 쓰지 않음).
    if (/^\/guide\/?$/.test(window.location.pathname)) {
      window.dispatchEvent(new CustomEvent("guide:category", { detail: cat }));
      document
        .getElementById("guide-list")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      try {
        sessionStorage.setItem("guide:category", cat);
      } catch {
        /* 저장 실패 시 그냥 목록으로만 이동 */
      }
      window.location.href = "/guide/";
    }
  };

  // 검색 오버레이는 header 밖에 둔다. .gd-bar.is-scrolled의 backdrop-filter가
  // fixed 자식의 기준(containing block)이 돼서, header 안에 두면 오버레이가
  // 화면 전체가 아니라 바 높이(60px)에 갇혀 버린다.
  return (
    <>
      <header className={`gd-bar guide-tps${solid ? " is-scrolled" : ""}`}>
      <div className="gd-bar-inner">
        <Link
          className="site-logo-link"
          href="/"
          aria-label="보이스피치 홈페이지"
          onClick={() => setMenuOpen(false)}
        >
          <Logo compact />
        </Link>

        <nav className="gd-bar-nav" aria-label="주요 메뉴">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="gd-bar-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="gd-bar-search-btn"
          aria-label="코칭노트 검색"
          onClick={() => setSearchOpen(true)}
        >
          <UiIcon icon={Search} size={21} />
        </button>

        <Link href="/#booking" className="btn-outline gd-bar-cta">
          <span className="gd-bar-cta-full">원데이 예약</span>
          <span className="gd-bar-cta-short">예약</span>
        </Link>

        <button
          type="button"
          className="gd-bar-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="gd-bar-mobile-nav"
          aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <UiIcon icon={menuOpen ? X : Menu} size={22} />
        </button>
      </div>

      {/* 모바일 메뉴: 항상 렌더링하고 grid-template-rows transition으로 부드럽게 펼친다.
          조건부 렌더링({open && ...})이면 transition이 안 돼 뚝 끊긴다. */}
      <div
        className={`gd-bar-mobile-nav-wrap${menuOpen ? " is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div id="gd-bar-mobile-nav" className="gd-bar-mobile-nav">
          <nav aria-label="모바일 메뉴">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="gd-bar-mobile-cats">
            <p className="gd-bar-mobile-cats-label">코칭노트 카테고리</p>
            <div className="gd-bar-mobile-cats-list">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {variant === "detail" && (
        <div
          className="gd-bar-progress"
          style={{ width: `${progress}%` }}
          aria-hidden="true"
        />
      )}
      </header>

      <GuideSearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}
