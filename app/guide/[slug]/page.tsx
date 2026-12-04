import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SITE_URL,
  MEDICAL_DISCLAIMER,
  articles,
  getArticle,
  getRelated,
} from "../../../lib/articles";

// 홈페이지 글 상세 페이지 틀 (/guide/[slug]/)
// 구조(전략 5-1): 제목·작성일·작성자·본문·FAQ·CTA·관련 글 + Article/FAQPage 구조화 데이터.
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

      <article className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-sm">
          <Link href="/guide/" className="text-slate-400 hover:text-white">
            ← 가이드 목록
          </Link>
        </p>

        <h1 className="mt-6 text-3xl font-bold leading-snug">
          {article.title}
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          {article.datePublished} · 작성 {article.author} (
          {article.authorRole}) · 최종 수정 {article.dateModified}
        </p>

        {/* 한 줄 결론: 첫 화면에서 결론을 먼저 준다 (전략 5-1) */}
        <div className="mt-8 rounded-2xl border border-[#FF6F0F]/40 bg-white/[0.04] p-6">
          <p className="leading-relaxed">{article.conclusion}</p>
        </div>

        {article.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="text-xl font-bold leading-snug">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, i) => (
              <p key={i} className="mt-4 leading-relaxed text-slate-200">
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <section className="mt-10">
          <h2 className="text-xl font-bold leading-snug">
            집에서 해볼 연습
          </h2>
          <ol className="mt-4 list-decimal space-y-5 pl-5">
            {article.exercises.map((exercise) => (
              <li key={exercise.title} className="leading-relaxed">
                <strong>{exercise.title}</strong>
                <p className="mt-1 text-slate-200">{exercise.detail}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 leading-relaxed text-slate-200">
            {article.exerciseFallback}
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold leading-snug">자주 묻는 질문</h2>
          <div className="mt-4 space-y-5">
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
        <section className="mt-12 rounded-2xl bg-[#FF6F0F] p-6 text-white">
          <h2 className="text-xl font-bold">{article.ctaHeading}</h2>
          <p className="mt-2 leading-relaxed">{article.ctaBody}</p>
          <a
            href={article.ctaHref}
            className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 font-bold text-[#122232]"
          >
            {article.ctaLabel} →
          </a>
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
