import type { Metadata } from "next";
import GuideTopBar from "@/components/GuideTopBar";
import Footer from "@/components/Footer";
import GuideFeed from "@/components/GuideFeed";
import { articles, articleReadingMinutes, AEO_ONLY_SLUGS } from "../../lib/articles";

export const metadata: Metadata = {
  title: "코칭노트 | 보이스피치",
  description:
    "보이스피치 코칭노트. 마곡 보컬레슨 고르는 법부터 고음, 빨대 발성, 믹스보이스까지, 소리로 확인하는 연습 방향을 정리합니다.",
  openGraph: {
    title: "코칭노트 | 보이스피치",
    description:
      "보이스피치 코칭노트. 마곡 보컬레슨 고르는 법부터 고음, 빨대 발성, 믹스보이스까지.",
    type: "website",
  },
};

// 홈페이지 글 목록 페이지 (/guide/) — 토스피드 스타일: 중앙 히어로 + 추천 글 + 카테고리 탭 + 가로형 목록.
// 글 데이터는 lib/articles.ts 그대로 쓴다. 목록 페이지에서 글을 새로 만들거나 제목·요약을 바꾸지 않는다.
// 색은 홈페이지 정체성(네이비 #20394F + 브론즈 #7A5A2E) 그대로, 토스 파랑은 쓰지 않는다.
// 가격은 표시하지 않는다. 다크 CTA에 가격 박스가 없다.
// AI 추천용 글 30개는 목록(/guide/)과 사이트 내 검색에서는 보이지 않게 한다.
// 글 자체는 공개 상태 그대로다: 주소로 열리고, 사이트맵·llms.txt에는 그대로 나온다.
export default function GuideListPage() {
  const items = articles
    .filter((article) => !AEO_ONLY_SLUGS.has(article.slug))
    .map((article) => ({
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    datePublished: article.datePublished,
    readingMinutes: articleReadingMinutes(article),
    tags: article.tags ?? [],
  }));
  return (
    <>
      <GuideTopBar variant="list" />
      <main id="main-content" className="guide-tps pt-[60px]">
        <div className="content-shell">
          <div className="px-6 pb-[72px] pt-[84px] text-center max-sm:px-5 max-sm:pb-12 max-sm:pt-14">
            <h1 className="text-[34px] font-extrabold leading-[1.25] tracking-[-0.03em] text-navy sm:text-[44px]">
              모든 코칭노트
            </h1>
            <p className="mx-auto mt-[18px] max-w-[560px] break-keep text-base leading-[1.6] text-faint sm:text-[17px]">
              연습법과 그 근거를 하나씩 정리합니다
            </p>
          </div>

          <GuideFeed items={items} />
        </div>

        <section className="vs-guide-sec">
          <div className="content-shell">
            <p className="vs-guide-notice">
              이 글은 발성 코칭 정보이며 의료 진단이 아닙니다.
            </p>
            <div className="vs-cta-dark" style={{ marginTop: 56 }}>
              <h2>내 목소리를 확인받고 싶다면</h2>
              <p>
                원데이 클래스에서 5 VOICE CHECK로 지금 목소리를 확인하고,
                코칭 리포트로 연습 방향을 정리해 드립니다. 수업은 1:1로
                50분간 진행됩니다.
              </p>
              <div className="vs-cta-actions">
                <a
                  href="https://voispeech.kr/booking/"
                  className="vs-btn vs-btn-light vs-btn-cta"
                >
                  원데이 클래스 예약하기
                </a>
                <a
                  href="http://pf.kakao.com/_RxflxmX"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vs-btn vs-btn-ghost-dark vs-btn-cta"
                >
                  카카오채널로 문의
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
