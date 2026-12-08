import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import GuideTopBar from "@/components/GuideTopBar";
import GuideToc from "@/components/GuideToc";
import Footer from "@/components/Footer";
import {
  SITE_URL,
  MEDICAL_DISCLAIMER,
  articles,
  articleReadingMinutes,
  getArticle,
  getRelated,
} from "../../../lib/articles";

// 홈페이지 글 상세 페이지 (/guide/[slug]/) — 토스피드 글 상세와 같은 배치.
// 토스 글(https://toss.im/tossfeed/article/fandustry-06) 모바일·데스크톱 직접 관찰 기준.
// 모바일: 히어로 맨 위부터(16:10, 화면 높이 약 1/4~1/3), 제목은 히어로 아래 가운데 정렬,
//   메타는 아이콘과 함께 가운데 세 줄로 쌓고, 본문은 좌우 여백 약 6%.
// 데스크톱: 히어로 높이 92vh, 제목은 히어로 하단부에 겹쳐 흰색 굵은 글씨 가운데 정렬(약 50px),
//   메타는 제목 아래 한 줄 가운데 정렬, 본문은 가운데 칼럼 680px.
// 상단 바는 토스식: 처음엔 히어로 위 투명 바, 스크롤하면 흰색 불투명 + 읽기 진행줄.
// 토스와 다른 점: 히어로가 밝은 납작 일러스트라 흰 제목이 읽히게 하단 스크림을 깔고,
// 상단 바 글씨는 흰색이 아니라 네이비로 한다. 좋아요·댓글·공유는 기능이 없어 만들지 않는다.
// 목차는 데스크톱 전용으로 본문 오른쪽에 둔다(토스피드와 같은 동작, 네이비 계열). 모바일에는 없다.
// 글 제목·요약·본문 문구는 바꾸지 않는다. 형광펜은 본문에 이미 있는 핵심 문장에만 칠한다.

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

/** 본문 속 형광펜 문장을 <mark class="vs-hl">로 감싼다. 문장은 새로 만들지 않고
    lib/articles.ts의 highlights(본문에 이미 있는 문장)만 쓴다. */
function renderWithHighlights(
  text: string,
  highlights: string[],
): ReactNode {
  if (highlights.length === 0) return text;
  const parts: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest.length > 0) {
    let bestIdx = -1;
    let bestHl = "";
    for (const hl of highlights) {
      const idx = rest.indexOf(hl);
      if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
        bestIdx = idx;
        bestHl = hl;
      }
    }
    if (bestIdx === -1) {
      parts.push(rest);
      break;
    }
    if (bestIdx > 0) parts.push(rest.slice(0, bestIdx));
    parts.push(
      <mark key={key++} className="vs-hl">
        {bestHl}
      </mark>,
    );
    rest = rest.slice(bestIdx + bestHl.length);
  }
  return parts;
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
  const highlights = article.highlights ?? [];
  const dateDots = article.datePublished.replaceAll("-", ".");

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

  // 오른쪽 목차 항목: '이 글의 순서' 카드와 같은 소제목 목록(섹션 id 재사용).
  const tocItems = article.sections.map((section, i) => ({
    id: `section-${i + 1}`,
    label: section.heading,
  }));

  return (
    <>
      <GuideTopBar variant="detail" />
      <GuideToc items={tocItems} />
      <main
        id="main-content"
        className="guide-tps guide-detail overflow-x-clip"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />

        {/* 히어로: 화면 맨 위부터 좌우 끝까지. 제목+메타는 모바일은 아래, 데스크톱은 하단부에 겹침. */}
        <div className="gd-hero" id="gd-hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/guide-thumbnails/${article.slug}.webp`}
            alt={article.title}
            className="gd-hero-img"
          />
          <div className="gd-hero-scrim" aria-hidden="true" />
          <div className="gd-hero-head">
            <h1>{article.title}</h1>
            <div className="gd-meta">
              <span className="gd-meta-item">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {dateDots}
              </span>
              <span className="gd-sep" aria-hidden="true">
                ·
              </span>
              <span className="gd-meta-item">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                </svg>
                <Link href="/#coach">{article.author}</Link>
              </span>
              <span className="gd-sep" aria-hidden="true">
                ·
              </span>
              <span className="gd-meta-item">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 22h14" />
                  <path d="M5 2h14" />
                  <path d="M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4A2 2 0 0 0 7 17.8V22" />
                  <path d="M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4A2 2 0 0 0 17 6.2V2" />
                </svg>
                <span className="gd-meta-min-mobile">
                  약 {minutes}분 읽기
                </span>
                <span className="gd-meta-min-desktop">약 {minutes}분</span>
              </span>
            </div>
          </div>
        </div>

        <div className="content-shell gd-body" style={{ maxWidth: "680px" }}>
          <div className="vs-article-head" style={{ paddingTop: 8 }}>
            <p className="lead">{article.description}</p>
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
              <p>{renderWithHighlights(article.conclusion, highlights)}</p>
            </div>
          </div>

          <article className="vs-prose" id="gd-article">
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
                  <p key={j}>{renderWithHighlights(paragraph, highlights)}</p>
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
          </footer>
        </div>
      </main>
      <Footer />
    </>
  );
}
