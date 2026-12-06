import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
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
// 디자인은 홈페이지 메인 그대로: 밝은 페이지(#F4F6F9), 흰 카드(8px, 1px 라인),
// 네이비 본문(#20394F), .content-shell/.section-pad/.eyebrow/.card, 네이비 CTA 패널.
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
    <>
      <Header />
      <main id="main-content" className="pt-14 md:pt-[3.75rem]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />

        {/* 표지: 홈페이지 히어로와 같은 그라데이션 */}
        <section
          className="section-pad"
          style={{
            background:
              "linear-gradient(165deg, color-mix(in srgb, var(--color-page) 70%, var(--color-sky-muted)) 0%, var(--color-sky-muted) 38%, color-mix(in srgb, var(--color-warm) 72%, var(--color-mist-soft)) 100%)",
          }}
        >
          <div className="content-shell">
            <div className="prose-col" style={{ maxWidth: "56rem" }}>
              <p className="text-sm">
                <Link href="/guide/" className="text-[color:var(--color-muted)] hover:text-[color:var(--color-navy)]">
                  ← 코칭노트 목록
                </Link>
              </p>
              <p className="eyebrow mt-8">VOISPEECH · COACHING NOTES</p>
              <h1 className="mt-3 text-[clamp(2rem,5vw,2.75rem)] font-bold leading-[1.3] tracking-[-0.045em]">
                {article.title}
              </h1>
              <p className="mt-4 leading-relaxed text-[color:var(--color-muted)]">
                {article.description}
              </p>
              <p className="mt-5 text-sm text-[color:var(--color-muted)]">
                {article.datePublished} · 약 {minutes}분 읽기 · 작성{" "}
                {article.author} ({article.authorRole})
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
            </div>
          </div>
        </section>

        <article className="content-shell">
          <div className="prose-col py-12" style={{ maxWidth: "56rem" }}>
            {/* 한 줄 결론: 첫 화면에서 결론을 먼저 준다 (전략 5-1) */}
            <div
              className="card p-6"
              style={{ borderLeft: "4px solid var(--color-accent)" }}
            >
              <p className="text-xs font-bold tracking-widest text-[color:var(--color-accent)]">
                결론 먼저
              </p>
              <p className="mt-3 text-lg font-semibold leading-relaxed">
                {article.conclusion}
              </p>
            </div>

            {/* 목차 */}
            {article.sections.length > 1 && (
              <nav
                aria-label="이 글의 순서"
                className="card mt-10 p-6"
              >
                <p className="eyebrow">이 글의 순서</p>
                <ol className="mt-3 space-y-2">
                  {article.sections.map((section, i) => (
                    <li key={section.heading}>
                      <a
                        href={`#section-${i + 1}`}
                        className="leading-relaxed hover:underline"
                      >
                        <span className="font-bold text-[color:var(--color-accent)]">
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
                className="mt-12 scroll-mt-28"
              >
                <p className="text-sm font-bold tracking-widest text-[color:var(--color-accent)]">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-2 text-xl font-bold leading-snug tracking-[-0.02em] sm:text-2xl">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, j) => (
                  <p key={j} className="mt-4 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
                {(article.figures ?? [])
                  .filter((figure) => figure.afterSection === i)
                  .map((figure) => (
                    <figure key={figure.src} className="card mt-8 overflow-hidden p-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={figure.src}
                        alt={figure.alt}
                        className="w-full"
                        loading="lazy"
                      />
                      <figcaption className="px-5 py-4 text-sm leading-relaxed text-[color:var(--color-muted)]">
                        {figure.caption}
                      </figcaption>
                    </figure>
                  ))}
              </section>
            ))}

            <section className="mt-12">
              <p className="text-sm font-bold tracking-widest text-[color:var(--color-accent)]">
                연습
              </p>
              <h2 className="mt-2 text-xl font-bold leading-snug tracking-[-0.02em] sm:text-2xl">
                집에서 해볼 연습
              </h2>
              <ol className="mt-6 space-y-4">
                {article.exercises.map((exercise, i) => (
                  <li key={exercise.title} className="card p-5">
                    <p className="font-bold leading-snug">
                      <span className="text-[color:var(--color-accent)]">
                        {i + 1}.{" "}
                      </span>
                      {exercise.title}
                    </p>
                    <p className="mt-2 leading-relaxed text-[color:var(--color-muted)]">
                      {exercise.detail}
                    </p>
                  </li>
                ))}
              </ol>
              <p className="mt-5 leading-relaxed">
                {article.exerciseFallback}
              </p>
            </section>

            <section className="mt-12">
              <p className="text-sm font-bold tracking-widest text-[color:var(--color-accent)]">
                Q&amp;A
              </p>
              <h2 className="mt-2 text-xl font-bold leading-snug tracking-[-0.02em] sm:text-2xl">
                자주 묻는 질문
              </h2>
              <div className="mt-6 space-y-5">
                {article.faqs.map((faq) => (
                  <div key={faq.question} className="card p-5">
                    <h3 className="font-bold leading-snug">
                      Q. {faq.question}
                    </h3>
                    <p className="mt-2 leading-relaxed text-[color:var(--color-muted)]">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 전환: 5 VOICE CHECK → 코칭 리포트 → 예약. 예약 링크는 이 글에서 단 한 번, 글 끝에서만. */}
            <section
              className="mt-12 rounded-lg p-6 text-white sm:p-8"
              style={{ background: "var(--color-navy)" }}
            >
              <p className="text-xs font-semibold tracking-[0.12em] text-[#bbd1e3]">
                ONE-DAY · 1:1
              </p>
              <h2 className="mt-4 text-xl font-bold leading-snug sm:text-2xl">
                {article.ctaHeading}
              </h2>
              <p className="mt-2 leading-relaxed text-[#d1e0eb]">
                {article.ctaBody}
              </p>
              <a
                href={article.ctaHref}
                className="btn-primary mt-5 !bg-white !text-[#20394f]"
              >
                {article.ctaLabel} →
              </a>
              {article.contactHref && article.contactLabel && (
                <p className="mt-4 text-sm leading-relaxed">
                  <a
                    href={article.contactHref}
                    className="text-[#bbd1e3] underline hover:text-white"
                  >
                    {article.contactLabel} →
                  </a>
                </p>
              )}
            </section>

            {/* 저자 카드 */}
            <section className="card mt-12 p-6">
              <p className="eyebrow">쓴 사람</p>
              <p className="mt-3 text-lg font-bold leading-snug">
                {article.author}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[color:var(--color-muted)]">
                {article.authorRole}
              </p>
              <p className="mt-3 leading-relaxed">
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
                        className="font-semibold text-[color:var(--color-navy)] hover:underline"
                      >
                        {item.title} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <footer className="mt-12 border-t border-[color:var(--color-line)] pt-6 text-sm leading-relaxed text-[color:var(--color-muted)]">
              <p>
                작성자: {article.author} ({article.authorRole})
              </p>
              <p className="mt-1">
                작성일 {article.datePublished} · 최종 수정일{" "}
                {article.dateModified}
              </p>
              <p className="mt-1">{MEDICAL_DISCLAIMER}</p>
              <p className="mt-4">
                <Link href="/guide/" className="hover:underline">
                  ← 코칭노트 목록으로 돌아가기
                </Link>
              </p>
            </footer>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
