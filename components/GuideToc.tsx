"use client";

import { useEffect, useState } from "react";

export interface GuideTocItem {
  id: string;
  label: string;
}

/** 데스크톱 전용 오른쪽 목차(TOC). 토스피드 글 상세의 오른쪽 목차와 같은 동작.
 * - 본문 오른쪽 바깥 여백에 고정, '목차' 제목·카드 배경 없음.
 * - 지금 읽는 항목만 네이비 글씨 + 네이비 세로 선, 나머지는 회색 글씨 + 옅은 회색 선.
 * - 본문 구간 안에서만 보임(히어로·관련 글·푸터에서는 사라짐).
 * - 1280px 미만(모바일·태블릿)에서는 표시하지 않음.
 * - 토스 파랑(#3182F6)은 쓰지 않고 네이비(#20394F) 계열로 표시. */
export default function GuideToc({ items }: { items: GuideTocItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const [inBody, setInBody] = useState(false);

  useEffect(() => {
    const update = () => {
      // 본문 구간 안에 있을 때만 표시: 본문 아래쪽이 140px 선 아래에 있고,
      // 본문 위쪽이 화면 아래쪽에 아직 남아 있을 때.
      const article = document.getElementById("gd-article");
      if (article) {
        const rect = article.getBoundingClientRect();
        setInBody(rect.bottom > 140 && rect.top < window.innerHeight * 0.8);
      }
      // 현재 섹션: 상단이 140px 선(헤더 아래)을 지난 마지막 섹션.
      let current = items[0]?.id ?? "";
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActiveId(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  if (items.length < 2) return null;

  return (
    <aside
      className={`gd-toc${inBody ? " is-visible" : ""}`}
      aria-label="이 글의 목차"
    >
      <nav>
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={item.id === activeId ? "is-active" : undefined}
                aria-current={item.id === activeId ? "true" : undefined}
                onClick={() => setActiveId(item.id)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
