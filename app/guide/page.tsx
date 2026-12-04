import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { articles, articleReadingMinutes } from "../../lib/articles";

export const metadata: Metadata = {
  title: "가이드 | 보이스피치",
  description:
    "보이스피치 발성 코칭 가이드. 마곡 보컬레슨 고르는 법부터 고음, 빨대 발성, 믹스보이스까지, 소리로 확인하는 연습 방향을 정리합니다.",
  openGraph: {
    title: "가이드 | 보이스피치",
    description:
      "보이스피치 발성 코칭 가이드. 마곡 보컬레슨 고르는 법부터 고음, 빨대 발성, 믹스보이스까지.",
    type: "website",
  },
};

// 홈페이지 글 목록 페이지 (/guide/)
// 디자인은 홈페이지 메인 그대로: 밝은 페이지(#F4F6F9), 흰 카드(8px, 1px 라인),
// 네이비 본문(#20394F), .content-shell/.section-pad/.section-intro/.eyebrow/.card.
// 메인 페이지 본문은 건드리지 않는다. 글 섹션은 이 별도 페이지로만 제공한다.
export default function GuideListPage() {
  const [featured, ...rest] = articles;
  return (
    <>
      <Header />
      <main id="main-content" className="pt-14 md:pt-[3.75rem]">
        <section className="section-pad">
          <div className="content-shell">
            <div className="section-intro">
              <p className="eyebrow">VOISPEECH · GUIDE</p>
              <h2>가이드</h2>
              <p>
                소리를 먼저 확인하고 연습 방향을 정하는, 보이스피치 발성 코칭
                가이드입니다. 검색과 AI가 인용할 수 있게, 결론을 먼저 쓰고
                근거를 뒤에서 풉니다.
              </p>
            </div>

            {featured && (
              <Link
                href={`/guide/${featured.slug}/`}
                className="card group mt-10 block overflow-hidden"
              >
                <div
                  className="relative overflow-hidden px-6 py-10 sm:px-10"
                  style={{
                    background:
                      "linear-gradient(165deg, color-mix(in srgb, var(--color-page) 70%, var(--color-sky-muted)) 0%, var(--color-sky-muted) 38%, color-mix(in srgb, var(--color-warm) 72%, var(--color-mist-soft)) 100%)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-6 right-4 select-none text-8xl font-light leading-none"
                    style={{ color: "color-mix(in srgb, var(--color-navy) 12%, transparent)" }}
                  >
                    01
                  </span>
                  <p className="eyebrow relative">첫 번째 가이드</p>
                  <h3 className="relative mt-3 max-w-2xl text-2xl font-bold leading-snug tracking-[-0.03em] group-hover:underline sm:text-3xl">
                    {featured.title}
                  </h3>
                  <p className="relative mt-3 max-w-2xl leading-relaxed text-[color:var(--color-muted)]">
                    {featured.excerpt}
                  </p>
                  <p className="relative mt-5 text-sm text-[color:var(--color-muted)]">
                    {featured.datePublished} · 약{" "}
                    {articleReadingMinutes(featured)}분 읽기
                  </p>
                  {(featured.tags ?? []).length > 0 && (
                    <p className="relative mt-3 flex flex-wrap gap-2">
                      {featured.tags!.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#d1dfe9] bg-white px-3 py-1 text-xs font-semibold text-[color:var(--color-muted)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </p>
                  )}
                  <span className="relative mt-6 inline-block font-semibold text-[color:var(--color-navy)]">
                    글 읽기 →
                  </span>
                </div>
              </Link>
            )}

            {rest.length > 0 && (
              <>
                <div className="section-heading mt-16">
                  <div>
                    <p className="eyebrow">ALL GUIDES</p>
                    <h2>모든 가이드</h2>
                  </div>
                </div>
                <ul className="mt-6 grid gap-6 sm:grid-cols-2">
                  {rest.map((article, i) => (
                    <li key={article.slug} className="card overflow-hidden">
                      <Link
                        href={`/guide/${article.slug}/`}
                        className="group block"
                      >
                        <div
                          className="relative overflow-hidden px-6 py-6"
                          style={{
                            background:
                              "linear-gradient(165deg, color-mix(in srgb, var(--color-page) 70%, var(--color-sky-muted)) 0%, var(--color-sky-muted) 60%, color-mix(in srgb, var(--color-warm) 72%, var(--color-mist-soft)) 100%)",
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-3 right-4 select-none text-6xl font-light leading-none"
                            style={{ color: "color-mix(in srgb, var(--color-navy) 12%, transparent)" }}
                          >
                            {String(i + 2).padStart(2, "0")}
                          </span>
                          <p className="eyebrow relative">
                            GUIDE {String(i + 2).padStart(2, "0")}
                          </p>
                        </div>
                        <div className="p-6">
                          <h3 className="text-lg font-bold leading-snug tracking-[-0.02em] group-hover:underline">
                            {article.title}
                          </h3>
                          <p className="mt-2 text-sm text-[color:var(--color-muted)]">
                            {article.datePublished} · 약{" "}
                            {articleReadingMinutes(article)}분 읽기
                          </p>
                          <p className="mt-3 leading-relaxed text-[color:var(--color-muted)]">
                            {article.excerpt}
                          </p>
                          {(article.tags ?? []).length > 0 && (
                            <p className="mt-4 flex flex-wrap gap-2">
                              {article.tags!.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full border border-[#d1dfe9] bg-white px-3 py-1 text-xs font-semibold text-[color:var(--color-muted)]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </p>
                          )}
                          <span className="mt-4 inline-block font-semibold text-[color:var(--color-navy)]">
                            글 읽기 →
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <p className="mt-12 text-sm leading-relaxed text-[color:var(--color-muted)]">
              이 글은 발성 코칭 정보이며 의료 진단이 아닙니다.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
