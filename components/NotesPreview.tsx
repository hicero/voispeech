import Link from "next/link";
import { articles, articleReadingMinutes } from "../lib/articles";

export default function NotesPreview() {
  const preview = articles.slice(0, 3);
  return (
    <section id="notes" className="section-pad" style={{ background: "#fff" }}>
      <div className="content-shell">
        <div className="vs-sec-head" data-reveal="fade">
          <p className="vs-eyebrow">COACHING NOTES</p>
          <h2 className="vs-sec-title" style={{ marginTop: 14 }}>
            코칭노트
          </h2>
          <p className="vs-sec-sub">
            수업에서 자주 다루는 주제를 글로 정리합니다
          </p>
        </div>
        <div className="vs-note-grid">
          {preview.map((article, i) => (
            <article className="vs-note-card" data-reveal="left" key={article.slug}>
              <div className="vs-note-top">
                <span className="vs-chip">
                  {(article.tags ?? ["코칭노트"])[0]}
                </span>
                <span className="vs-note-no">
                  NOTE {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3>{article.title}</h3>
              <p>{article.excerpt}</p>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>
                {article.datePublished} · 약 {articleReadingMinutes(article)}
                분 읽기
              </p>
              <Link
                href={`/guide/${article.slug}/`}
                className="vs-note-more"
              >
                노트 읽기 <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
        <div className="vs-notes-foot">
          <Link href="/guide/" className="vs-btn vs-btn-secondary">
            코칭노트 전체 보기
          </Link>
        </div>
      </div>
    </section>
  );
}
