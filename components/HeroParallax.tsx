"use client";

import { useEffect } from "react";

/* Lightweight hero parallax (adapted from the WebGL flythrough idea —
   depth without WebGL). Sets --hero-y (0..1) on .vs-hero as it scrolls
   away; motion.css moves the check card and straw card at different
   rates for layered depth. rAF-throttled, passive, reduced-motion safe. */

export default function HeroParallax() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = document.querySelector(".vs-hero") as HTMLElement | null;
    if (!hero) return;
    let raf = 0;
    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = hero.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      hero.style.setProperty("--hero-y", p.toFixed(3));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
