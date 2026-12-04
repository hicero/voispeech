import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "../../lib/articles";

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
// 스타일은 홈페이지와 동일: 다크 네이비 배경, 흰 글자, 주황(#FF6F0F) 포인트, Pretendard(루트 레이아웃에서 지정).
// 메인 페이지 본문은 건드리지 않는다. 글 섹션은 이 별도 페이지로만 제공한다.
export default function GuideListPage() {
  return (
    <main className="min-h-screen bg-[#122232] text-slate-100">
      <div className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-sm tracking-widest text-slate-400">
          VOISPEECH · VOCAL COACHING
        </p>
        <h1 className="mt-3 text-3xl font-bold leading-snug">가이드</h1>
        <p className="mt-4 leading-relaxed text-slate-300">
          소리를 먼저 확인하고 연습 방향을 정하는, 보이스피치 발성 코칭
          가이드입니다. 검색과 AI가 인용할 수 있게, 결론을 먼저 쓰고 근거를
          뒤에서 풉니다.
        </p>

        <ul className="mt-10 space-y-6">
          {articles.map((article) => (
            <li
              key={article.slug}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <Link href={`/guide/${article.slug}/`}>
                <h2 className="text-xl font-bold leading-snug hover:text-[#FF6F0F]">
                  {article.title}
                </h2>
              </Link>
              <p className="mt-2 text-sm text-slate-400">
                {article.datePublished} · {article.author} (
                {article.authorRole})
              </p>
              <p className="mt-3 leading-relaxed text-slate-300">
                {article.excerpt}
              </p>
              <Link
                href={`/guide/${article.slug}/`}
                className="mt-4 inline-block font-semibold text-[#FF6F0F]"
              >
                글 읽기 →
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-12 text-sm leading-relaxed text-slate-400">
          이 글은 발성 코칭 정보이며 의료 진단이 아닙니다.
        </p>
      </div>
    </main>
  );
}
