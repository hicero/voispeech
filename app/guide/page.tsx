import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { articles, articleReadingMinutes } from "../../lib/articles";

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

// 홈페이지 글 목록 페이지 (/guide/) — w5 디자인: 히어로 + 대표 글 + 2열 카드 + 다크 CTA.
// 가격은 표시하지 않는다. 다크 CTA에 가격 박스가 없다.
export default function GuideListPage() {
  const [featured, ...rest] = articles;
  return (
    <>
      <Header />
      <main id="main-content" className="pt-14 md:pt-[3.75rem]">
        <div className="content-shell">
          <div className="vs-guide-hero">
            <h1>코칭노트</h1>
            <p>
              소리를 먼저 확인하고 연습 방향을 정하는, 보이스피치
              코칭노트입니다. 검색과 AI가 인용할 수 있게,{" "}
              <span className="accent">결론을 먼저 쓰고 근거를 뒤에서 풉니다.</span>
            </p>
          </div>

          {featured && (
            <Link href={`/guide/${featured.slug}/`} className="vs-featured">
              <span className="vs-kicker">대표 글</span>
              <h2>{featured.title}</h2>
              <p>{featured.excerpt}</p>
              <div className="vs-meta">
                <span>{featured.datePublished}</span>
                <span>·</span>
                <span>약 {articleReadingMinutes(featured)}분 읽기</span>
              </div>
              {(featured.tags ?? []).length > 0 && (
                <div className="vs-tags">
                  {featured.tags!.map((tag) => (
                    <span key={tag} className="vs-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <span className="vs-read-link">
                글 읽기 <span className="arr">→</span>
              </span>
            </Link>
          )}
        </div>

        {rest.length > 0 && (
          <section className="vs-guide-sec alt">
            <div className="content-shell">
              <h2 className="vs-sec-title">모든 코칭노트</h2>
              <p className="vs-sec-sub">
                연습법과 그 근거를 하나씩 정리합니다
              </p>
              <div className="vs-guide-grid">
                {rest.map((article) => (
                  <Link
                    key={article.slug}
                    href={`/guide/${article.slug}/`}
                    className="vs-guide-card"
                  >
                    <div className="vs-meta">
                      <span>{article.datePublished}</span>
                      <span>·</span>
                      <span>
                        약 {articleReadingMinutes(article)}분 읽기
                      </span>
                    </div>
                    <h3>{article.title}</h3>
                    <p>{article.excerpt}</p>
                    {(article.tags ?? []).length > 0 && (
                      <div className="vs-tags" style={{ marginTop: 18 }}>
                        {article.tags!.map((tag) => (
                          <span key={tag} className="vs-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <span className="vs-read-link">
                      글 읽기 <span className="arr">→</span>
                    </span>
                  </Link>
                ))}
              </div>

              <p className="vs-guide-notice">
                이 글은 발성 코칭 정보이며 의료 진단이 아닙니다.
              </p>
            </div>
          </section>
        )}

        <section className="vs-guide-sec">
          <div className="content-shell">
            <div className="vs-cta-dark">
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
