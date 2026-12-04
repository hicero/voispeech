import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SITE_URL,
  MEDICAL_DISCLAIMER,
  articles,
  articleReadingMinutes,
  getArticle,
  getRelated,
} from "../../../lib/articles";

// 홈페이지 글 상세 페이지 틀 (/guide/[slug]/)
// 구조(전략 5-1): 표지·목차·결론 인용구·번호 매긴 본론·연습·FAQ·저자 카드·CTA + Article/FAQPage 구조화 데이터.
// 스타일은 홈페이지와 동일: 다크 네이비 배경, 흰 글자, 주황(#FF6F0F) 포인트, Pretendard(루트 레이아웃에서 지정).
// 예약 링크는 글 데이터의 CTA에 단 한 번만 나온다. 이 템플릿은 별도의 예약 링크를 추가하지 않는다.

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  const url = `${SITE_URL}/guide/${article.slug}/`;
  return {
    title: `${article.title} | 보이스피치`,
    description: article.description,
    openGraph: {
      title: `${article.title} | 보이스피치`,
      description: article.description,
      url,
      type: "article",
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified,
      authors: [article.author],
    },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const related = getRelated(article);
  const url = `${SITE_URL}/guide/${article.slug}/`;
  const minutes = articleReadingMinutes(article);

  // Article 구조화 데이터 (전략 5-3)
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    author: {
      "@type": "Person",
      name: article.author,
      jobTitle: article.authorRole,
    },
    publisher: {
      "@type": "Organization",
      name: "보이스피치(VoiSpeech)",
      url: SITE_URL,
    },
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    inLanguage: "ko-KR",
  };

  // FAQPage 구조화 데이터 (전략 5-3: Q&A는 AI가 통째로 인용하기 좋은 형태)
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: article.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <main className="min-h-screen bg-[#122232] text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* 표지 */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#1B3A56] via-[#122232] to-[#122232]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FF6F0F]/10 to-transparent"
        />
        <div className="relative mx-auto max-w-3xl px-5 pb-12 pt-16">
          <p className="text-sm">
            <Link href="/guide/" className="text-slate-400 hover:text-white">
              ← 가이드 목록
            </Link>
          </p>
          <p className="mt-8 text-xs font-bold tracking-widest text-[#FF6F0F]">
            VOISPEECH · GUIDE
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-snug sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-4 leading-relaxed text-slate-300">
            {article.description}
          </p>
          <p className="mt-5 text-sm text-slate-400">
            {article.datePublished} · 약 {minutes}분 읽기 · 작성{" "}
            {article.author} ({article.authorRole})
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
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-5 py-12">
        {/* 한 줄 결론: 첫 화면에서 결론을 먼저 준다 (전략 5-1) */}
        <blockquote className="rounded-2xl border-l-4 border-[#FF6F0F] bg-white/[0.04] p-6">
          <p className="text-xs font-bold tracking-widest text-[#FF6F0F]">
            결론 먼저
          </p>
          <p className="mt-3 text-lg font-semibold leading-relaxed">
            {article.conclusion}
          </p>
        </blockquote>

        {/* 목차 */}
        {article.sections.length > 1 && (
          <nav
            aria-label="이 글의 순서"
            className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
          >
            <p className="text-sm font-bold tracking-widest text-slate-400">
              이 글의 순서
            </p>
            <ol className="mt-3 space-y-2">
              {article.sections.map((section, i) => (
                <li key={section.heading}>
                  <a
                    href={`#section-${i + 1}`}
                    className="leading-relaxed text-slate-200 hover:text-[#FF6F0F]"
                  >
                    <span className="font-bold text-[#FF6F0F]">
                      {String(i + 1).padStart(2, "0")}
                    </span>{" "}
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {article.sections.map((section, i) => (
          <section
            key={section.heading}
            id={`section-${i + 1}`}
            className="mt-12 scroll-mt-8"
          >
            <p className="text-sm font-black tracking-widest text-[#FF6F0F]">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, j) => (
              <p key={j} className="mt-4 leading-relaxed text-slate-200">
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <section className="mt-12">
          <p className="text-sm font-black tracking-widest text-[#FF6F0F]">
            연습
          </p>
          <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">
            집에서 해볼 연습
          </h2>
          <ol className="mt-6 space-y-4">
            {article.exercises.map((exercise, i) => (
              <li
                key={exercise.title}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <p className="font-bold leading-snug">
                  <span className="text-[#FF6F0F]">{i + 1}. </span>
                  {exercise.title}
                </p>
                <p className="mt-2 leading-relaxed text-slate-200">
                  {exercise.detail}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-5 leading-relaxed text-slate-200">
            {article.exerciseFallback}
          </p>
        </section>

        <section className="mt-12">
          <p className="text-sm font-black tracking-widest text-[#FF6F0F]">
            Q&amp;A
          </p>
          <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">
            자주 묻는 질문
          </h2>
          <div className="mt-6 space-y-5">
            {article.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <h3 className="font-bold leading-snug">Q. {faq.question}</h3>
                <p className="mt-2 leading-relaxed text-slate-200">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 전환: 5 VOICE CHECK → 코칭 리포트 → 예약. 예약 링크는 이 글에서 단 한 번, 글 끝에서만. */}
        <section className="mt-12 rounded-2xl bg-[#FF6F0F] p-6 text-white sm:p-8">
          <h2 className="text-xl font-bold sm:text-2xl">
            {article.ctaHeading}
          </h2>
          <p className="mt-2 leading-relaxed">{article.ctaBody}</p>
          <a
            href={article.ctaHref}
            className="mt-5 inline-block rounded-full bg-white px-5 py-2.5 font-bold text-[#122232]"
          >
            {article.ctaLabel} →
          </a>
        </section>

        {/* 저자 카드 */}
        <section className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-sm font-bold tracking-widest text-slate-400">
            쓴 사람
          </p>
          <p className="mt-3 text-lg font-bold leading-snug">
            {article.author}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            {article.authorRole}
          </p>
          <p className="mt-3 leading-relaxed text-slate-200">
            소리를 먼저 확인하고 연습 방향을 정하는 보컬 코칭을 합니다. 1:1
            수업과 원데이 클래스에서 5 VOICE CHECK로 지금 목소리를 확인하고,
            수업 뒤에는 코칭 리포트로 연습 방향을 남깁니다.
          </p>
        </section>

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold leading-snug">관련 글</h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/guide/${item.slug}/`}
                    className="font-semibold text-[#FF6F0F]"
                  >
                    {item.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <footer className="mt-12 border-t border-white/10 pt-6 text-sm leading-relaxed text-slate-400">
          <p>
            작성자: {article.author} ({article.authorRole})
          </p>
          <p className="mt-1">
            작성일 {article.datePublished} · 최종 수정일{" "}
            {article.dateModified}
          </p>
          <p className="mt-1">{MEDICAL_DISCLAIMER}</p>
          <p className="mt-4">
            <Link href="/guide/" className="hover:text-white">
              ← 가이드 목록으로 돌아가기
            </Link>
          </p>
        </footer>
      </article>
    </main>
  );
}
