"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AUTHOR_NAME,
  AUTHOR_ROLE,
  MEDICAL_DISCLAIMER,
  SITE_URL,
  articles,
  articleBodyCharCount,
} from "@/lib/articles";
import type { Article } from "@/lib/articles";

// 홈페이지 코칭노트 글(/guide/) 쓰기 에디터.
// 정적 사이트라서 글은 코드(lib/articles.ts)로 들어가야 한다.
// 이 에디터는 글을 쓰고, lib/articles.ts에 넣을 코드 조각을 만들어준다.
// 쓴 코드를 복사해서 Muse에게 보내면 홈페이지에 넣어주고 배포한다.

const DRAFT_KEY = "voispeech-guide-draft-v1";
const BOOKING_URL = `${SITE_URL}/booking/`;

const BANNED_PHRASES = [
  "100%",
  "1위",
  "한 번에",
  "완치",
  "치료",
  "진단",
  "결절",
  "성대결절",
  "보장",
];

interface SectionDraft {
  heading: string;
  body: string;
}

interface ExerciseDraft {
  title: string;
  detail: string;
}

interface FaqDraft {
  question: string;
  answer: string;
}

interface FormDraft {
  title: string;
  slug: string;
  description: string;
  excerpt: string;
  conclusion: string;
  datePublished: string;
  sections: SectionDraft[];
  exercises: ExerciseDraft[];
  exerciseFallback: string;
  faqs: FaqDraft[];
  ctaHeading: string;
  ctaBody: string;
  ctaHref: string;
  ctaLabel: string;
  relatedSlugs: string;
  tags: string;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptyForm(): FormDraft {
  return {
    title: "",
    slug: "",
    description: "",
    excerpt: "",
    conclusion: "",
    datePublished: today(),
    sections: [{ heading: "", body: "" }],
    exercises: [{ title: "", detail: "" }],
    exerciseFallback: "",
    faqs: [{ question: "", answer: "" }],
    ctaHeading: "내 목소리를 확인받고 싶다면",
    ctaBody:
      "처음 확인·방향이 필요할 때, 원데이 클래스에서 5 VOICE CHECK로 지금 목소리를 확인하고 코칭 리포트로 연습 방향을 정리해 드립니다.",
    ctaHref: BOOKING_URL,
    ctaLabel: "원데이 클래스 예약하기",
    relatedSlugs: "",
    tags: "",
  };
}

function articleToForm(a: Article): FormDraft {
  return {
    title: a.title,
    slug: "",
    description: a.description,
    excerpt: a.excerpt,
    conclusion: a.conclusion,
    datePublished: today(),
    sections: a.sections.map((s) => ({
      heading: s.heading,
      body: s.paragraphs.join("\n\n"),
    })),
    exercises: a.exercises.map((e) => ({ title: e.title, detail: e.detail })),
    exerciseFallback: a.exerciseFallback,
    faqs: a.faqs.map((f) => ({ question: f.question, answer: f.answer })),
    ctaHeading: a.ctaHeading,
    ctaBody: a.ctaBody,
    ctaHref: a.ctaHref,
    ctaLabel: a.ctaLabel,
    relatedSlugs: a.relatedSlugs.join(", "),
    tags: (a.tags ?? []).join(", "),
  };
}

function splitParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\n/g, " ").trim())
    .filter((p) => p.length > 0);
}

function buildArticle(form: FormDraft): Article {
  return {
    slug: form.slug.trim(),
    title: form.title.trim(),
    description: form.description.trim(),
    datePublished: form.datePublished,
    dateModified: form.datePublished,
    author: AUTHOR_NAME,
    authorRole: AUTHOR_ROLE,
    excerpt: form.excerpt.trim(),
    conclusion: form.conclusion.trim(),
    sections: form.sections.map((s) => ({
      heading: s.heading.trim(),
      paragraphs: splitParagraphs(s.body),
    })),
    exercises: form.exercises.map((e) => ({
      title: e.title.trim(),
      detail: e.detail.trim(),
    })),
    exerciseFallback: form.exerciseFallback.trim(),
    faqs: form.faqs.map((f) => ({
      question: f.question.trim(),
      answer: f.answer.trim(),
    })),
    ctaHeading: form.ctaHeading.trim(),
    ctaBody: form.ctaBody.trim(),
    ctaHref: form.ctaHref.trim(),
    ctaLabel: form.ctaLabel.trim(),
    relatedSlugs: form.relatedSlugs
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0),
    tags: form.tags
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0),
  };
}

const q = (s: string) => JSON.stringify(s);

function articleToCode(a: Article): string {
  const lines: string[] = [];
  lines.push("  {");
  lines.push(`    slug: ${q(a.slug)},`);
  lines.push(`    title: ${q(a.title)},`);
  lines.push(`    description: ${q(a.description)},`);
  lines.push(`    datePublished: ${q(a.datePublished)},`);
  lines.push(`    dateModified: ${q(a.dateModified)},`);
  lines.push(`    author: AUTHOR_NAME,`);
  lines.push(`    authorRole: AUTHOR_ROLE,`);
  lines.push(`    excerpt: ${q(a.excerpt)},`);
  lines.push(`    conclusion: ${q(a.conclusion)},`);
  lines.push("    sections: [");
  for (const s of a.sections) {
    lines.push("      {");
    lines.push(`        heading: ${q(s.heading)},`);
    lines.push("        paragraphs: [");
    for (const p of s.paragraphs) lines.push(`          ${q(p)},`);
    lines.push("        ],");
    lines.push("      },");
  }
  lines.push("    ],");
  lines.push("    exercises: [");
  for (const e of a.exercises) {
    lines.push("      {");
    lines.push(`        title: ${q(e.title)},`);
    lines.push(`        detail: ${q(e.detail)},`);
    lines.push("      },");
  }
  lines.push("    ],");
  lines.push(`    exerciseFallback: ${q(a.exerciseFallback)},`);
  lines.push("    faqs: [");
  for (const f of a.faqs) {
    lines.push("      {");
    lines.push(`        question: ${q(f.question)},`);
    lines.push(`        answer: ${q(f.answer)},`);
    lines.push("      },");
  }
  lines.push("    ],");
  lines.push(`    ctaHeading: ${q(a.ctaHeading)},`);
  lines.push(`    ctaBody: ${q(a.ctaBody)},`);
  lines.push(`    ctaHref: ${q(a.ctaHref)},`);
  lines.push(`    ctaLabel: ${q(a.ctaLabel)},`);
  lines.push(
    `    relatedSlugs: [${a.relatedSlugs.map((s) => q(s)).join(", ")}],`
  );
  lines.push(`    tags: [${(a.tags ?? []).map((s) => q(s)).join(", ")}],`);
  lines.push("  },");
  return lines.join("\n");
}

function countSentences(text: string): number {
  return text
    .split(/[.!?。]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0).length;
}

function fieldClass(invalid: boolean): string {
  return `w-full rounded-lg border px-3 py-2 text-[15px] leading-relaxed ${
    invalid ? "border-red-400 bg-red-50" : "border-slate-300 bg-white"
  }`;
}

function labelClass(): string {
  return "block text-sm font-bold text-slate-700";
}

function hintClass(): string {
  return "mt-1 text-xs leading-relaxed text-slate-500";
}

export default function GuideEditor() {
  const [form, setForm] = useState<FormDraft>(emptyForm);
  const [mode, setMode] = useState<"write" | "preview" | "code">("write");
  const [savedAt, setSavedAt] = useState("");
  const [copied, setCopied] = useState(false);
  const [exampleSlug, setExampleSlug] = useState("");

  // 초안 불러오기 (브라우저에만 저장됨)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) setForm(JSON.parse(raw) as FormDraft);
    } catch {
      // 저장된 초안이 없거나 깨졌으면 빈 폼 유지
    }
  }, []);

  // 입력할 때마다 초안 저장
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
      setSavedAt(new Date().toLocaleTimeString("ko-KR"));
    } catch {
      // 저장 실패는 무시 (용량 등)
    }
  }, [form]);

  const article = useMemo(() => buildArticle(form), [form]);
  const bodyChars = useMemo(() => articleBodyCharCount(article), [article]);
  const code = useMemo(() => articleToCode(article), [article]);

  const problems = useMemo(() => {
    const list: string[] = [];
    if (!form.title.trim()) list.push("제목을 입력해 주세요.");
    if (!form.slug.trim()) list.push("주소를 입력해 주세요.");
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug.trim()))
      list.push("주소는 소문자 영어·숫자·하이픈(-)만 쓸 수 있어요.");
    else if (articles.some((a) => a.slug === form.slug.trim()))
      list.push("이미 있는 주소예요. 다른 주소를 써 주세요.");
    if (!form.description.trim()) list.push("설명을 입력해 주세요.");
    if (!form.excerpt.trim()) list.push("첫 문장을 입력해 주세요.");
    if (!form.conclusion.trim()) list.push("한 줄 결론을 입력해 주세요.");
    else {
      const n = countSentences(form.conclusion);
      if (n < 2 || n > 3)
        list.push(`한 줄 결론은 2~3문장이 좋아요. 지금 ${n}문장이에요.`);
    }
    const filledSections = form.sections.filter(
      (s) => s.heading.trim() && splitParagraphs(s.body).length > 0
    );
    if (filledSections.length === 0)
      list.push("본론을 최소 1개는 채워 주세요.");
    form.sections.forEach((s, i) => {
      if (s.heading.trim() && splitParagraphs(s.body).length === 0)
        list.push(`${i + 1}번 본론의 본문을 입력해 주세요.`);
    });
    const filledExercises = form.exercises.filter(
      (e) => e.title.trim() && e.detail.trim()
    );
    if (filledExercises.length < 2 || filledExercises.length > 3)
      list.push(`연습은 2~3개가 좋아요. 지금 ${filledExercises.length}개예요.`);
    if (!form.exerciseFallback.trim())
      list.push("연습이 안 될 때 안내를 입력해 주세요.");
    const filledFaqs = form.faqs.filter(
      (f) => f.question.trim() && f.answer.trim()
    );
    if (filledFaqs.length < 3 || filledFaqs.length > 4)
      list.push(`질문은 3~4개가 좋아요. 지금 ${filledFaqs.length}개예요.`);
    if (bodyChars < 1500 || bodyChars > 2500)
      list.push(
        `본문은 1,500~2,500자가 좋아요. 지금 ${bodyChars.toLocaleString()}자예요.`
      );
    const allText = [
      form.title,
      form.description,
      form.excerpt,
      form.conclusion,
      ...form.sections.flatMap((s) => [s.heading, s.body]),
      ...form.exercises.flatMap((e) => [e.title, e.detail]),
      form.exerciseFallback,
      ...form.faqs.flatMap((f) => [f.question, f.answer]),
      form.ctaHeading,
      form.ctaBody,
    ].join("\n");
    for (const phrase of BANNED_PHRASES) {
      if (allText.includes(phrase))
        list.push(`"${phrase}" 표현이 들어 있어요. 과장·의료 표현은 빼 주세요.`);
    }
    return list;
  }, [form, bodyChars]);

  const update = <K extends keyof FormDraft>(key: K, value: FormDraft[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const updateSection = (
    i: number,
    key: "heading" | "body",
    value: string
  ) =>
    setForm((f) => ({
      ...f,
      sections: f.sections.map((s, j) =>
        j === i ? { ...s, [key]: value } : s
      ),
    }));

  const updateExercise = (
    i: number,
    key: "title" | "detail",
    value: string
  ) =>
    setForm((f) => ({
      ...f,
      exercises: f.exercises.map((e, j) =>
        j === i ? { ...e, [key]: value } : e
      ),
    }));

  const updateFaq = (i: number, key: "question" | "answer", value: string) =>
    setForm((f) => ({
      ...f,
      faqs: f.faqs.map((x, j) => (j === i ? { ...x, [key]: value } : x)),
    }));

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 실패 시 코드 탭에서 직접 선택해 복사
      setMode("code");
    }
  };

  const loadExample = () => {
    const found = articles.find((a) => a.slug === exampleSlug);
    if (!found) return;
    setForm(articleToForm(found));
    setMode("write");
  };

  const newDraft = () => {
    setForm(emptyForm());
    setMode("write");
  };

  return (
    <main className="min-h-screen bg-[#f4f7fa] text-slate-800">
      <div className="mx-auto max-w-3xl px-5 py-10">
        <p className="text-sm">
          <Link href="/admin/" className="text-slate-500 hover:text-slate-800">
            ← 운영자 콘솔
          </Link>
          {" · "}
          <Link href="/guide/" className="text-slate-500 hover:text-slate-800">
            코칭노트 목록
          </Link>
        </p>
        <h1 className="mt-4 text-2xl font-bold leading-snug">
          코칭노트 글 쓰기
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          글을 쓰고{" "}
          <strong className="text-slate-700">코드 복사</strong>를 누른 뒤,
          복사한 코드를 Muse에게 보내면 홈페이지에 넣어주고 배포합니다.
          초안은 이 브라우저에만 자동 저장돼요.
          {savedAt ? ` (마지막 저장 ${savedAt})` : ""}
        </p>

        {/* 기존 글 불러오기 */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
          <label htmlFor="example" className={labelClass()}>
            기존 글 형식으로 시작하기
          </label>
          <div className="mt-2 flex gap-2">
            <select
              id="example"
              value={exampleSlug}
              onChange={(e) => setExampleSlug(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px]"
            >
              <option value="">— 선택 —</option>
              {articles.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={loadExample}
              disabled={!exampleSlug}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
            >
              불러오기
            </button>
            <button
              type="button"
              onClick={newDraft}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold"
            >
              새 글
            </button>
          </div>
          <p className={hintClass()}>
            불러오면 주소(slug)는 비워져요. 새 주소를 꼭 입력해 주세요.
          </p>
        </div>

        {/* 탭 */}
        <div className="mt-6 flex gap-2">
          {(
            [
              ["write", "쓰기"],
              ["preview", "미리보기"],
              ["code", "코드"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              aria-pressed={mode === key}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                mode === key
                  ? "bg-[#122232] text-white"
                  : "border border-slate-300 bg-white"
              }`}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto self-center text-sm text-slate-500">
            본문{" "}
            <strong
              className={
                bodyChars >= 1500 && bodyChars <= 2500
                  ? "text-green-700"
                  : "text-red-600"
              }
            >
              {bodyChars.toLocaleString()}자
            </strong>{" "}
            / 목표 1,500~2,500자
          </span>
        </div>

        {/* 확인 사항 */}
        {problems.length > 0 && (
          <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4">
            <p className="text-sm font-bold text-amber-800">확인할 것</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-amber-800">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        {problems.length === 0 && (
          <div className="mt-4 rounded-2xl border border-green-300 bg-green-50 p-4 text-sm font-bold text-green-800">
            좋아요. 지금 그대로 발행할 수 있어요.
          </div>
        )}

        {mode === "write" && (
          <div className="mt-6 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold">기본 정보</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="title" className={labelClass()}>
                    제목
                  </label>
                  <input
                    id="title"
                    value={form.title}
                    onChange={(e) => update("title", e.target.value)}
                    placeholder="예: 고음이 막히는 이유 2가지 — 새는 쪽 vs 조이는 쪽"
                    className={fieldClass(!form.title.trim())}
                  />
                </div>
                <div>
                  <label htmlFor="slug" className={labelClass()}>
                    주소 (slug)
                  </label>
                  <input
                    id="slug"
                    value={form.slug}
                    onChange={(e) => update("slug", e.target.value)}
                    placeholder="예: high-notes-two-reasons"
                    className={fieldClass(
                      !form.slug.trim() ||
                        !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug.trim())
                    )}
                  />
                  <p className={hintClass()}>
                    영어 소문자·숫자·하이픈(-)만. 글 주소는
                    voispeech.kr/guide/이 주소/ 가 돼요.
                  </p>
                </div>
                <div>
                  <label htmlFor="description" className={labelClass()}>
                    설명 (검색에 보이는 한 줄)
                  </label>
                  <textarea
                    id="description"
                    rows={2}
                    value={form.description}
                    onChange={(e) => update("description", e.target.value)}
                    className={fieldClass(!form.description.trim())}
                  />
                </div>
                <div>
                  <label htmlFor="excerpt" className={labelClass()}>
                    첫 문장
                  </label>
                  <textarea
                    id="excerpt"
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => update("excerpt", e.target.value)}
                    placeholder="목록에서 제목 아래에 보이는 첫 문장이에요."
                    className={fieldClass(!form.excerpt.trim())}
                  />
                </div>
                <div>
                  <label htmlFor="datePublished" className={labelClass()}>
                    발행일
                  </label>
                  <input
                    id="datePublished"
                    type="date"
                    value={form.datePublished}
                    onChange={(e) => update("datePublished", e.target.value)}
                    className={fieldClass(!form.datePublished)}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold">한 줄 결론</h2>
              <p className={hintClass()}>
                첫 화면에서 결론을 먼저 줘요. 2~3문장. AI가 통째로 인용할
                문장이에요. 지금 {countSentences(form.conclusion)}문장.
              </p>
              <textarea
                rows={4}
                value={form.conclusion}
                onChange={(e) => update("conclusion", e.target.value)}
                className={`mt-3 ${fieldClass(!form.conclusion.trim())}`}
              />
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">본론</h2>
                <button
                  type="button"
                  onClick={() =>
                    update("sections", [
                      ...form.sections,
                      { heading: "", body: "" },
                    ])
                  }
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-bold text-white"
                >
                  + 본론 추가
                </button>
              </div>
              <div className="mt-4 space-y-6">
                {form.sections.map((s, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-500">
                        {i + 1}번 본론
                      </span>
                      {form.sections.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              "sections",
                              form.sections.filter((_, j) => j !== i)
                            )
                          }
                          className="text-sm font-bold text-red-600"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                    <input
                      value={s.heading}
                      onChange={(e) =>
                        updateSection(i, "heading", e.target.value)
                      }
                      placeholder="소제목 (예: 1. 소리로 먼저 가르는지 확인한다)"
                      className={`mt-3 ${fieldClass(!s.heading.trim())}`}
                    />
                    <textarea
                      rows={6}
                      value={s.body}
                      onChange={(e) => updateSection(i, "body", e.target.value)}
                      placeholder="본문. 문단은 빈 줄로 나눠요."
                      className={`mt-3 ${fieldClass(
                        splitParagraphs(s.body).length === 0
                      )}`}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">집에서 해볼 연습 (2~3개)</h2>
                <button
                  type="button"
                  onClick={() =>
                    update("exercises", [
                      ...form.exercises,
                      { title: "", detail: "" },
                    ])
                  }
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-bold text-white"
                >
                  + 연습 추가
                </button>
              </div>
              <div className="mt-4 space-y-4">
                {form.exercises.map((e, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-500">
                        연습 {i + 1}
                      </span>
                      {form.exercises.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              "exercises",
                              form.exercises.filter((_, j) => j !== i)
                            )
                          }
                          className="text-sm font-bold text-red-600"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                    <input
                      value={e.title}
                      onChange={(e2) =>
                        updateExercise(i, "title", e2.target.value)
                      }
                      placeholder="연습 이름 (예: 빨대 연습 — 3mm 빨대, 물 1~2cm, 5분)"
                      className={`mt-3 ${fieldClass(!e.title.trim())}`}
                    />
                    <textarea
                      rows={3}
                      value={e.detail}
                      onChange={(e2) =>
                        updateExercise(i, "detail", e2.target.value)
                      }
                      placeholder="어떻게 하는지, 숫자를 넣어서."
                      className={`mt-3 ${fieldClass(!e.detail.trim())}`}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <label htmlFor="fallback" className={labelClass()}>
                  연습이 안 될 때
                </label>
                <textarea
                  id="fallback"
                  rows={3}
                  value={form.exerciseFallback}
                  onChange={(e) => update("exerciseFallback", e.target.value)}
                  placeholder="연습이 안 되면 어떻게 하라고 안내할까요?"
                  className={`mt-2 ${fieldClass(!form.exerciseFallback.trim())}`}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">자주 묻는 질문 (3~4개)</h2>
                <button
                  type="button"
                  onClick={() =>
                    update("faqs", [
                      ...form.faqs,
                      { question: "", answer: "" },
                    ])
                  }
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-bold text-white"
                >
                  + 질문 추가
                </button>
              </div>
              <div className="mt-4 space-y-4">
                {form.faqs.map((f, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-500">
                        질문 {i + 1}
                      </span>
                      {form.faqs.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              "faqs",
                              form.faqs.filter((_, j) => j !== i)
                            )
                          }
                          className="text-sm font-bold text-red-600"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                    <input
                      value={f.question}
                      onChange={(e) => updateFaq(i, "question", e.target.value)}
                      placeholder="질문"
                      className={`mt-3 ${fieldClass(!f.question.trim())}`}
                    />
                    <textarea
                      rows={3}
                      value={f.answer}
                      onChange={(e) => updateFaq(i, "answer", e.target.value)}
                      placeholder="답변"
                      className={`mt-3 ${fieldClass(!f.answer.trim())}`}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold">마지막 안내 (CTA)</h2>
              <p className={hintClass()}>
                예약 링크는 이 글에서 단 한 번, 글 끝에서만 나와요.
              </p>
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="ctaHeading" className={labelClass()}>
                    안내 제목
                  </label>
                  <input
                    id="ctaHeading"
                    value={form.ctaHeading}
                    onChange={(e) => update("ctaHeading", e.target.value)}
                    className={fieldClass(!form.ctaHeading.trim())}
                  />
                </div>
                <div>
                  <label htmlFor="ctaBody" className={labelClass()}>
                    안내 본문
                  </label>
                  <textarea
                    id="ctaBody"
                    rows={3}
                    value={form.ctaBody}
                    onChange={(e) => update("ctaBody", e.target.value)}
                    className={fieldClass(!form.ctaBody.trim())}
                  />
                </div>
                <div>
                  <label htmlFor="ctaLabel" className={labelClass()}>
                    버튼 글자
                  </label>
                  <input
                    id="ctaLabel"
                    value={form.ctaLabel}
                    onChange={(e) => update("ctaLabel", e.target.value)}
                    className={fieldClass(!form.ctaLabel.trim())}
                  />
                </div>
                <div>
                  <label htmlFor="ctaHref" className={labelClass()}>
                    버튼 주소
                  </label>
                  <input
                    id="ctaHref"
                    value={form.ctaHref}
                    onChange={(e) => update("ctaHref", e.target.value)}
                    className={fieldClass(!form.ctaHref.trim())}
                  />
                </div>
                <div>
                  <label htmlFor="relatedSlugs" className={labelClass()}>
                    관련 글 주소 (선택, 쉼표로 구분)
                  </label>
                  <input
                    id="relatedSlugs"
                    value={form.relatedSlugs}
                    onChange={(e) => update("relatedSlugs", e.target.value)}
                    placeholder="예: magok-vocal-lesson"
                    className={fieldClass(false)}
                  />
                </div>
                <div>
                  <label htmlFor="tags" className={labelClass()}>
                    키워드 태그 (선택, 쉼표로 구분, 2~3개)
                  </label>
                  <input
                    id="tags"
                    value={form.tags}
                    onChange={(e) => update("tags", e.target.value)}
                    placeholder="예: 마곡 보컬레슨, 레슨 고르기"
                    className={fieldClass(false)}
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {mode === "preview" && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-300">
            <div className="min-h-screen bg-[#F4F6F9] text-[#20394F]">
              <section
                className="px-5 py-12"
                style={{
                  background:
                    "linear-gradient(165deg, color-mix(in srgb, #F4F6F9 70%, #E8F0F6) 0%, #E8F0F6 38%, color-mix(in srgb, #EFE7DB 72%, #D8E5E1) 100%)",
                }}
              >
                <div className="mx-auto max-w-[56rem]">
                  <p className="text-sm text-[#4A5C6E]">← 코칭노트 목록</p>
                  <p className="mt-8 text-xs font-bold uppercase tracking-[0.14em] text-[#4A5C6E]">
                    VOISPEECH · COACHING NOTES
                  </p>
                  <h1 className="mt-3 text-3xl font-bold leading-[1.3] tracking-[-0.045em] sm:text-4xl">
                    {article.title || "제목 없음"}
                  </h1>
                  <p className="mt-4 leading-relaxed text-[#4A5C6E]">
                    {article.description}
                  </p>
                  <p className="mt-5 text-sm text-[#4A5C6E]">
                    {article.datePublished} · 작성 {article.author} (
                    {article.authorRole})
                  </p>
                  {(article.tags ?? []).length > 0 && (
                    <p className="mt-4 flex flex-wrap gap-2">
                      {article.tags!.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#d1dfe9] bg-white px-3 py-1 text-xs font-semibold text-[#4A5C6E]"
                        >
                          {tag}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </section>
              <article className="mx-auto max-w-[56rem] px-5 py-12">
                <div
                  className="rounded-lg border border-[#E2E6EB] border-l-4 bg-white p-6"
                  style={{ borderLeftColor: "#7A5A2E" }}
                >
                  <p className="text-xs font-bold tracking-widest text-[#7A5A2E]">
                    결론 먼저
                  </p>
                  <p className="mt-3 text-lg font-semibold leading-relaxed">
                    {article.conclusion}
                  </p>
                </div>
                {article.sections.length > 1 && (
                  <nav className="mt-10 rounded-lg border border-[#E2E6EB] bg-white p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A5C6E]">
                      이 글의 순서
                    </p>
                    <ol className="mt-3 space-y-2">
                      {article.sections.map((s, i) => (
                        <li key={s.heading} className="leading-relaxed">
                          <span className="font-bold text-[#7A5A2E]">
                            {String(i + 1).padStart(2, "0")}
                          </span>{" "}
                          {s.heading}
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}
                {article.sections.map((s, i) => (
                  <section key={s.heading} className="mt-12">
                    <p className="text-sm font-bold tracking-widest text-[#7A5A2E]">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">
                      {s.heading}
                    </h2>
                    {s.paragraphs.map((p, j) => (
                      <p key={j} className="mt-4 leading-relaxed">
                        {p}
                      </p>
                    ))}
                  </section>
                ))}
                <section className="mt-12">
                  <p className="text-sm font-bold tracking-widest text-[#7A5A2E]">
                    연습
                  </p>
                  <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">
                    집에서 해볼 연습
                  </h2>
                  <ol className="mt-6 space-y-4">
                    {article.exercises.map((e, i) => (
                      <li
                        key={e.title}
                        className="rounded-lg border border-[#E2E6EB] bg-white p-5"
                      >
                        <p className="font-bold leading-snug">
                          <span className="text-[#7A5A2E]">{i + 1}. </span>
                          {e.title}
                        </p>
                        <p className="mt-2 leading-relaxed text-[#4A5C6E]">
                          {e.detail}
                        </p>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-5 leading-relaxed">
                    {article.exerciseFallback}
                  </p>
                </section>
                <section className="mt-12">
                  <p className="text-sm font-bold tracking-widest text-[#7A5A2E]">
                    Q&amp;A
                  </p>
                  <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">
                    자주 묻는 질문
                  </h2>
                  <div className="mt-6 space-y-5">
                    {article.faqs.map((f) => (
                      <div
                        key={f.question}
                        className="rounded-lg border border-[#E2E6EB] bg-white p-5"
                      >
                        <h3 className="font-bold leading-snug">
                          Q. {f.question}
                        </h3>
                        <p className="mt-2 leading-relaxed text-[#4A5C6E]">
                          {f.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
                <section
                  className="mt-12 rounded-lg p-6 text-white sm:p-8"
                  style={{ background: "#20394f" }}
                >
                  <p className="text-xs font-semibold tracking-[0.12em] text-[#bbd1e3]">
                    ONE-DAY · 1:1
                  </p>
                  <h2 className="mt-4 text-xl font-bold sm:text-2xl">
                    {article.ctaHeading}
                  </h2>
                  <p className="mt-2 leading-relaxed text-[#d1e0eb]">
                    {article.ctaBody}
                  </p>
                  <span className="mt-5 inline-block rounded-md bg-white px-5 py-2.5 font-bold text-[#20394f]">
                    {article.ctaLabel} →
                  </span>
                </section>
                <section className="mt-12 rounded-lg border border-[#E2E6EB] bg-white p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A5C6E]">
                    쓴 사람
                  </p>
                  <p className="mt-3 text-lg font-bold leading-snug">
                    {article.author}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#4A5C6E]">
                    {article.authorRole}
                  </p>
                </section>
                <footer className="mt-12 border-t border-[#E2E6EB] pt-6 text-sm leading-relaxed text-[#4A5C6E]">
                  <p>
                    작성자: {article.author} ({article.authorRole})
                  </p>
                  <p className="mt-1">
                    작성일 {article.datePublished} · 최종 수정일{" "}
                    {article.dateModified}
                  </p>
                  <p className="mt-1">{MEDICAL_DISCLAIMER}</p>
                </footer>
              </article>
            </div>
          </div>
        )}

        {mode === "code" && (
          <div className="mt-6">
            <p className="text-sm leading-relaxed text-slate-500">
              아래 코드를 복사해서 Muse에게 보내면 홈페이지에 넣어주고
              배포합니다. lib/articles.ts의 글 목록 안에 붙여 넣는 코드예요.
            </p>
            <pre className="mt-3 overflow-auto rounded-2xl border border-slate-300 bg-slate-900 p-4 text-[13px] leading-relaxed text-slate-100">
              {code}
            </pre>
          </div>
        )}

        <div className="sticky bottom-4 mt-8 flex gap-2 rounded-2xl border border-slate-300 bg-white/95 p-3 shadow-lg">
          <button
            type="button"
            onClick={copyCode}
            className="flex-1 rounded-xl bg-[#FF6F0F] px-4 py-3 text-base font-bold text-white"
          >
            {copied ? "복사했어요 ✓" : "코드 복사하기"}
          </button>
          <Link
            href="/guide/"
            className="rounded-xl border border-slate-300 px-4 py-3 text-base font-bold"
          >
            목록 보기
          </Link>
        </div>
      </div>
    </main>
  );
}
