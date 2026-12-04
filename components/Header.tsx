"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Menu from "lucide-react/icons/menu";
import X from "lucide-react/icons/x";
import Logo from "./Logo";
import UiIcon from "./UiIcon";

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

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const resize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open ? "is-scrolled" : ""
      }`}
    >
      <div className="site-header-inner content-shell">
        <Link className="site-logo-link" href="/" onClick={() => setOpen(false)}>
          <Logo compact />
        </Link>

        <nav className="site-nav items-center gap-4" aria-label="주요 메뉴">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="site-nav-link">
              {link.label}
            </Link>
          ))}
          <Link href="/#booking" className="btn-outline site-nav-cta">
            원데이 예약
          </Link>
        </nav>

        <button
          type="button"
          className="site-menu-btn"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`menu-icon${open ? " is-open" : ""}`} aria-hidden>
            <UiIcon icon={Menu} className="menu-icon-bars" size={22} />
            <UiIcon icon={X} className="menu-icon-close" size={22} />
          </span>
        </button>
      </div>

      <div
        id="mobile-nav"
        className={`site-mobile-nav${open ? " is-open" : ""}`}
      >
        <div className="site-mobile-nav-inner">
          <nav className="flex flex-col px-5 py-3" aria-label="모바일 메뉴">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="site-mobile-link"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/#booking"
              className="btn-outline mt-2 mb-3 w-full"
              onClick={() => setOpen(false)}
            >
              원데이 예약
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
