"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Menu from "lucide-react/icons/menu";
import X from "lucide-react/icons/x";
import Logo from "./Logo";
import UiIcon from "./UiIcon";

// 코칭노트 상세 전용 상단 바 — 토스 글 상세와 같은 방식.
// 처음에는 히어로 위에 겹친 투명 바, 히어로를 지나면 흰색 불투명 바로 바뀌고
// 아래에 얇은 읽기 진행 표시줄이 생긴다. 글로벌 Header는 이 페이지에서 쓰지 않는다.
// 글씨가 네이비인 건 토스와 다른 점: 우리 히어로가 밝은 일러스트라 흰 글씨는 안 보인다.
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

export default function GuideDetailBar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const solid = scrolled || open;

  return (
    <header className={`gd-bar guide-tps${solid ? " is-scrolled" : ""}`}>
      <div className="gd-bar-inner">
        <Link
          className="site-logo-link"
          href="/"
          aria-label="보이스피치 홈페이지"
          onClick={() => setOpen(false)}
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

        <Link href="/#booking" className="btn-outline gd-bar-cta">
          원데이 예약
        </Link>

        <button
          type="button"
          className="gd-bar-menu-btn"
          aria-expanded={open}
          aria-controls="gd-bar-mobile-nav"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen((v) => !v)}
        >
          <UiIcon icon={open ? X : Menu} size={22} />
        </button>
      </div>

      {open && (
        <div id="gd-bar-mobile-nav" className="gd-bar-mobile-nav">
          <nav aria-label="모바일 메뉴">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}

      <div
        className="gd-bar-progress"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />
    </header>
  );
}
