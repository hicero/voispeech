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

// 홈페이지 글 상세 페이지 틀 (/guide/[slug]/) — w5 디자인.
// 구조(전략 5-1): 표지·목차·결론 인용구·번호 매긴 본론·연습·FAQ·저자 카드·CTA + Article/FAQPage 구조화 데이터.
// 예약 링크는 글 데이터의 CTA에 단 한 번만 나온다. 이 템플릿은 별도의 예약 링크를 추가하지 않는다.
// 가격은 표시하지 않는다 (CTA에 가격 박스 없음).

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
      <main id="main-content" className="overflow-x-clip pt-14 md:pt-[3.75rem]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />

        <div className="content-shell" style={{ maxWidth: "760px" }}>
          <div className="vs-article-head">
            <Link href="/guide/" className="vs-back-link">
              ← 코칭노트 목록
            </Link>
            {/* 히어로 썸네일: 토스피드 상세처럼 화면 끝까지 꽉 차게 (full-bleed, 모서리 없음).
                본문 폭(760px) 밖으로 빼는 방식: width 100vw + 좌우 마진 calc(50% - 50vw).
                100vw는 스크롤바 폭만큼 넘칠 수 있어 main에 overflow-x-clip을 둠. */}
            <figure style={{ margin: "6px calc(50% - 50vw) 0", width: "100vw" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/guide-thumbnails/${article.slug}.webp`}
                alt={article.title}
                className="aspect-[16/10] w-full object-cover md:aspect-auto md:h-[480px]"
              />
            </figure>
            <h1>{article.title}</h1>
            <p className="lead">{article.description}</p>
            <div className="vs-meta">
              <span>{article.datePublished}</span>
              <span>·</span>
              <span>약 {minutes}분 읽기</span>
              <span>·</span>
              <span>
                {article.author} ({article.authorRole})
              </span>
            </div>
            {(article.tags ?? []).length > 0 && (
              <div className="vs-tags">
                {article.tags!.map((tag) => (
                  <span key={tag} className="vs-tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {/* 한 줄 결론: 첫 화면에서 결론을 먼저 준다 (전략 5-1) */}
            <div className="vs-conclusion">
              <p className="label">결론 먼저</p>
              <p>{article.conclusion}</p>
            </div>
          </div>

          <article className="vs-prose">
            {/* 목차 */}
            {article.sections.length > 1 && (
              <nav aria-label="이 글의 순서" className="card p-6">
                <p className="vs-eyebrow">이 글의 순서</p>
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
                className="scroll-mt-28"
              >
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph, j) => (
                  <p key={j}>{paragraph}</p>
                ))}
                {(article.figures ?? [])
                  .filter((figure) => figure.afterSection === i)
                  .map((figure) => (
                    <figure key={figure.src} className="vs-diagram">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={figure.src}
                        alt={figure.alt}
                        className="w-full"
                        loading="lazy"
                      />
                      <figcaption>{figure.caption}</figcaption>
                    </figure>
                  ))}
              </section>
            ))}

            <section>
              <h2 style={{ marginBottom: 22 }}>집에서 해볼 연습</h2>
              <div className="vs-ex-steps">
                {article.exercises.map((exercise, i) => (
                  <div key={exercise.title} className="vs-ex-step">
                    <span className="n">{i + 1}</span>
                    <div>
                      <h3>{exercise.title}</h3>
                      <p>{exercise.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: 22 }}>{article.exerciseFallback}</p>
            </section>

            <section>
              <h2 style={{ marginBottom: 22 }}>자주 묻는 질문</h2>
              <div className="vs-article-faq">
                {article.faqs.map((faq) => (
                  <div key={faq.question} className="faq-card">
                    <h3>Q. {faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          </article>

          {/* 전환: 5 VOICE CHECK → 코칭 리포트 → 예약. 예약 링크는 이 글에서 단 한 번, 글 끝에서만. */}
          <div className="vs-cta-dark" style={{ marginTop: 72 }}>
            <p
              style={{
                margin: "0 0 10px",
                fontSize: 13.5,
                fontWeight: 700,
                color: "#E5C98C",
                letterSpacing: ".04em",
              }}
            >
              ONE-DAY · 1:1
            </p>
            <h2>{article.ctaHeading}</h2>
            <p>{article.ctaBody}</p>
            <div className="vs-cta-actions">
              <a
                href={article.ctaHref}
                className="vs-btn vs-btn-light vs-btn-cta"
              >
                {article.ctaLabel} →
              </a>
            </div>
            {article.contactHref && article.contactLabel && (
              <p style={{ marginTop: 16, fontSize: 14 }}>
                <a
                  href={article.contactHref}
                  style={{
                    color: "#B8CDE0",
                    textDecoration: "underline",
                  }}
                >
                  {article.contactLabel} →
                </a>
              </p>
            )}
          </div>

          {/* 저자 카드 */}
          <div className="vs-author">
            <div className="avatar" aria-hidden="true">
              김
            </div>
            <div>
              <div className="who">쓴 사람</div>
              <h3>{article.author}</h3>
              <div className="role">{article.authorRole}</div>
              <p>
                소리를 먼저 확인하고 연습 방향을 정하는 보컬 코칭을 합니다.
                1:1 수업과 원데이 클래스에서 5 VOICE CHECK로 지금 목소리를
                확인하고, 수업 뒤에는 코칭 리포트로 연습 방향을 남깁니다.
              </p>
            </div>
          </div>

          {related.length > 0 && (
            <div className="vs-related">
              <h2>관련 글</h2>
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/guide/${item.slug}/`}
                  style={{ marginBottom: 12 }}
                >
                  <span>{item.title}</span>
                  <span>→</span>
                </Link>
              ))}
            </div>
          )}

          <footer
            style={{
              marginTop: 48,
              borderTop: "1px solid var(--color-line)",
              paddingTop: 24,
              paddingBottom: 8,
              fontSize: 14,
              lineHeight: 1.7,
              color: "var(--color-faint)",
            }}
          >
            <p>
              작성자: {article.author} ({article.authorRole})
            </p>
            <p style={{ marginTop: 4 }}>
              작성일 {article.datePublished} · 최종 수정일{" "}
              {article.dateModified}
            </p>
            <p style={{ marginTop: 4 }}>{MEDICAL_DISCLAIMER}</p>
            <p style={{ marginTop: 16 }}>
              <Link href="/guide/" className="hover:underline">
                ← 코칭노트 목록으로 돌아가기
              </Link>
            </p>
          </footer>
        </div>
      </main>
      <Footer />
    </>
  );
}
