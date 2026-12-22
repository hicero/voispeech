"use client";

import { useCallback, useEffect, useState } from "react";

/** 코칭노트 본문 그림 — 누르면 전체 화면으로 확대해서 볼 수 있다.
 *  다시 누르거나 닫기 버튼, ESC로 닫힌다. 모바일 터치도 같은 동작. */
export default function GuideFigure({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption: string;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  return (
    <figure className="vs-diagram">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${alt} — 눌러서 크게 보기`}
        style={{
          display: "block",
          width: "100%",
          padding: 0,
          border: 0,
          background: "none",
          cursor: "zoom-in",
          position: "relative",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="w-full" loading="lazy" />
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 10,
            bottom: 10,
            background: "rgba(16,32,48,.72)",
            color: "#fff",
            fontSize: 12.5,
            fontWeight: 600,
            padding: "5px 10px",
            borderRadius: 999,
            lineHeight: 1.2,
          }}
        >
          눌러서 크게 보기
        </span>
      </button>
      <figcaption>{caption}</figcaption>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={close}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(8,16,26,.94)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px 14px",
            cursor: "zoom-out",
          }}
        >
          <button
            type="button"
            onClick={close}
            aria-label="닫기"
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              width: 44,
              height: 44,
              borderRadius: 999,
              border: 0,
              background: "rgba(255,255,255,.14)",
              color: "#fff",
              fontSize: 22,
              lineHeight: 1,
              cursor: "pointer",
            }}
          >
            ×
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            style={{
              maxWidth: "100%",
              maxHeight: "86dvh",
              width: "auto",
              height: "auto",
              objectFit: "contain",
              borderRadius: 12,
              background: "#fff",
            }}
          />
          <p
            style={{
              marginTop: 14,
              color: "rgba(255,255,255,.85)",
              fontSize: 14,
              lineHeight: 1.6,
              textAlign: "center",
              maxWidth: 680,
            }}
          >
            {caption}
          </p>
        </div>
      )}
    </figure>
  );
}
