import type { Metadata } from "next";
import Link from "next/link";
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
// 디자인: 첫 글은 크게(피처드), 나머지는 카드 그리드. 키워드 태그 + 읽는 시간 표시.
// 스타일은 홈페이지와 동일: 다크 네이비 배경, 흰 글자, 주황(#FF6F0F) 포인트, Pretendard.
// 메인 페이지 본문은 건드리지 않는다. 글 섹션은 이 별도 페이지로만 제공한다.
export default function GuideListPage() {
  const [featured, ...rest] = articles;
  return (
    <main className="min-h-screen bg-[#122232] text-slate-100">
      <div className="mx-auto max-w-5xl px-5 py-16">
        <p className="text-sm tracking-widest text-slate-400">
          VOISPEECH · VOCAL COACHING
        </p>
        <h1 className="mt-3 text-4xl font-bold leading-snug">가이드</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-slate-300">
          소리를 먼저 확인하고 연습 방향을 정하는, 보이스피치 발성 코칭
          가이드입니다. 검색과 AI가 인용할 수 있게, 결론을 먼저 쓰고 근거를
          뒤에서 풉니다.
        </p>

        {featured && (
          <Link
            href={`/guide/${featured.slug}/`}
            className="group mt-12 block overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] transition hover:border-[#FF6F0F]/50"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#1B3A56] via-[#122232] to-[#0B1826] px-6 py-10 sm:px-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -top-10 select-none text-[11rem] font-black leading-none text-white/[0.05]"
              >
                01
              </div>
              <p className="relative text-xs font-bold tracking-widest text-[#FF6F0F]">
                첫 번째 가이드
              </p>
              <h2 className="relative mt-3 max-w-2xl text-2xl font-bold leading-snug group-hover:text-[#FF6F0F] sm:text-3xl">
                {featured.title}
              </h2>
              <p className="relative mt-3 max-w-2xl leading-relaxed text-slate-300">
                {featured.excerpt}
              </p>
              <p className="relative mt-5 text-sm text-slate-400">
                {featured.datePublished} · 약{" "}
                {articleReadingMinutes(featured)}분 읽기
              </p>
              {(featured.tags ?? []).length > 0 && (
                <p className="relative mt-3 flex flex-wrap gap-2">
                  {featured.tags!.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </p>
              )}
              <span className="relative mt-6 inline-block font-semibold text-[#FF6F0F]">
                글 읽기 →
              </span>
            </div>
          </Link>
        )}

        {rest.length > 0 && (
          <>
            <h2 className="mt-14 text-xl font-bold leading-snug">
              모든 가이드
            </h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
              {rest.map((article, i) => (
                <li
                  key={article.slug}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] transition hover:border-[#FF6F0F]/50"
                >
                  <Link
                    href={`/guide/${article.slug}/`}
                    className="group block"
                  >
                    <div className="relative overflow-hidden bg-gradient-to-br from-[#1B3A56] to-[#0B1826] px-6 py-6">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-4 right-4 select-none text-7xl font-black leading-none text-white/[0.06]"
                      >
                        {String(i + 2).padStart(2, "0")}
                      </span>
                      <p className="relative text-xs font-bold tracking-widest text-[#FF6F0F]">
                        GUIDE {String(i + 2).padStart(2, "0")}
                      </p>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-bold leading-snug group-hover:text-[#FF6F0F]">
                        {article.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-400">
                        {article.datePublished} · 약{" "}
                        {articleReadingMinutes(article)}분 읽기
                      </p>
                      <p className="mt-3 leading-relaxed text-slate-300">
                        {article.excerpt}
                      </p>
                      {(article.tags ?? []).length > 0 && (
                        <p className="mt-4 flex flex-wrap gap-2">
                          {article.tags!.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-slate-200"
                            >
                              {tag}
                            </span>
                          ))}
                        </p>
                      )}
                      <span className="mt-4 inline-block font-semibold text-[#FF6F0F]">
                        글 읽기 →
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-12 text-sm leading-relaxed text-slate-400">
          이 글은 발성 코칭 정보이며 의료 진단이 아닙니다.
        </p>
      </div>
    </main>
  );
}
