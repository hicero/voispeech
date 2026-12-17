import type { Metadata } from "next";
import "./globals.css";
import "./mobile-reviews.css";
import "./motion.css";

const siteUrl = "https://voispeech.kr";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "마곡 보컬레슨·발성교정 | 보이스피치",
  description:
    "서울 강서구 마곡역 1분, 보이스피치 1:1 보컬레슨. 5 VOICE CHECK로 지금 목소리를 확인하고 수업 뒤 코칭 리포트로 연습 방향을 정리합니다. 원데이 50분.",
  keywords: [
    "보이스피치",
    "마곡 보컬레슨",
    "강서구 보컬레슨",
    "마곡 발성교정",
    "발성 코칭",
    "5 Voice Check",
    "보컬 레슨",
    "발성 분석",
    "코칭 리포트",
  ],
  openGraph: {
    title: "마곡 보컬레슨·발성교정 | 보이스피치",
    description:
      "마곡역 1분, 1:1 보컬 코칭. 5 VOICE CHECK로 지금 목소리를 확인하고 코칭 리포트로 연습 방향을 남깁니다.",
    locale: "ko_KR",
    type: "website",
    url: siteUrl,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "마곡 보컬레슨·발성교정 | 보이스피치",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "마곡 보컬레슨·발성교정 | 보이스피치",
    description:
      "마곡역 1분, 1:1 보컬 코칭. 5 VOICE CHECK로 지금 목소리를 확인하고 코칭 리포트로 연습 방향을 남깁니다.",
    images: ["/og.png"],
  },
  verification: {
    google: "c21Bkh59qfiAm__hwyKKcqEEg-oGdmmysVlzBPYPATs",
    other: {
      "naver-site-verification": "b3ea562cd5e9eb6f6f92f1c9d7a853e7a051cebb",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen bg-page text-navy antialiased">
        <a className="skip-link" href="#main-content">본문 바로가기</a>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(!("IntersectionObserver" in window))return;var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-inview");io.unobserve(e.target);}});},{threshold:0.16,rootMargin:"0px 0px -8% 0px"});var failsafeTimer=null;function boot(){document.querySelectorAll("[data-reveal]").forEach(function(el){if(el.classList.contains("is-inview"))return;var r=el.getBoundingClientRect();if(r.bottom>0&&r.top<window.innerHeight*0.92)el.classList.add("is-inview");else io.observe(el);});document.documentElement.classList.add("js-motion");clearTimeout(failsafeTimer);failsafeTimer=setTimeout(function(){document.querySelectorAll("[data-reveal]:not(.is-inview)").forEach(function(el){el.classList.add("is-inview");});},2800);}boot();if("MutationObserver" in window){var mo=new MutationObserver(function(){if(document.querySelector("[data-reveal]:not(.is-inview)"))boot();});mo.observe(document.documentElement,{subtree:true,childList:true});}window.addEventListener("pageshow",function(){boot();});window.addEventListener("popstate",boot);document.addEventListener("touchstart",function(e){var m=e.target.closest&&e.target.closest(".review-viewport");if(m)m.classList.add("is-paused");},{passive:true});document.addEventListener("touchend",function(){document.querySelectorAll(".review-viewport.is-paused").forEach(function(m){m.classList.remove("is-paused");});},{passive:true});}catch(e){}})();`,
          }}
        />
      </body>
    </html>
  );
}
