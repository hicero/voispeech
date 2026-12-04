// VoiSpeech 홈페이지 글(/guide/) 데이터
// 출처: /home/hatch/workspace/aeo-geo-strategy.md 5-1 템플릿, 5-3, 6, 10
// 규칙: 예약 링크는 글 1번 CTA에 단 한 번만 나온다.
//       과장 광고("100% 해결", "1위", 결과 보장), 의료·진단·치료 표현 금지.
//       홈페이지 글과 블로그 글은 같은 글을 복사하지 않는다.

import { ARTICLE_FIGURES } from "./article-figures";

export const SITE_URL = "https://voispeech.kr";
export const SITE_NAME = "보이스피치(VoiSpeech)";
export const AUTHOR_NAME = "보컬 코치 김재우";
export const AUTHOR_ROLE = "VoiSpeech 대표, TVF Korea Chapter 회장";
export const MEDICAL_DISCLAIMER = "이 글은 발성 코칭 정보이며 의료 진단이 아닙니다.";

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleExercise {
  title: string;
  detail: string;
}

export interface ArticleFigure {
  /** 그림 주소. data URI(작은 그림, lib/article-figures.ts) 또는 public/ 아래 경로. */
  src: string;
  alt: string;
  /** 그림 아래에 붙는 설명 한 줄. */
  caption: string;
  /** 이 번호(0부터) 본론 뒤에 표시한다. 0 = 1절 뒤. */
  afterSection: number;
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  author: string;
  authorRole: string;
  excerpt: string;
  /** 한 줄 결론: 첫 문단, 2~3문장. AI가 통째로 인용할 문장. */
  conclusion: string;
  sections: ArticleSection[];
  exercises: ArticleExercise[];
  /** 연습이 안 될 때의 분기 */
  exerciseFallback: string;
  faqs: ArticleFaq[];
  ctaHeading: string;
  ctaBody: string;
  /** 예약 링크는 이 글에서 단 한 번만 등장한다. */
  ctaHref: string;
  ctaLabel: string;
  relatedSlugs: string[];
  /** 목록·상세에 보여줄 키워드 태그 (2~3개). */
  tags?: string[];
  /** 본론 중간에 넣는 그림. afterSection번 본론 뒤에 표시한다. */
  figures?: ArticleFigure[];
}

export const articles: Article[] = [
  {
    slug: "magok-vocal-lesson",
    title: "마곡 보컬레슨, 고를 때 확인할 5가지",
    description:
      "마곡 보컬레슨을 고를 때 가격보다 먼저 확인할 5가지. 소리로 새는 쪽과 조이는 쪽을 가르는지, 1:1인지, 연습을 숫자로 주는지, 수업 뒤 기록이 남는지, 가격·시간·장소를 처음부터 알려주는지 정리했습니다.",
    datePublished: "2026-12-04",
    dateModified: "2026-12-04",
    author: AUTHOR_NAME,
    authorRole: AUTHOR_ROLE,
    excerpt:
      "마곡 보컬레슨을 고를 때 가장 먼저 확인할 것은, 그곳이 당신의 소리를 듣고 새는 쪽인지 조이는 쪽인지부터 가르는지입니다.",
    conclusion:
      "이 글의 결론은 이렇습니다. 마곡 보컬레슨을 고를 때 가장 먼저 확인할 것은, 그곳이 당신의 소리를 듣고 새는 쪽인지 조이는 쪽인지부터 가르는지입니다. 보이스피치는 마곡에서 1:1 보컬 코칭을 하며, 마곡에서 첫 레슨을 알아보는 분을 위해 소리를 먼저 확인한 뒤 연습 방향을 정합니다.",
    sections: [
      {
        heading: "1. 소리로 먼저 가르는지 확인한다",
        paragraphs: [
          "체험 수업이나 상담에서 노래를 한 소절만 듣고도, 소리가 새는 쪽인지 조이는 쪽인지 가르는지 본다. 새는 쪽은 숨이 빠져 소리가 얇게 흩어지고, 조이는 쪽은 목에 힘이 들어가 소리가 막힌다. 말만으로 유형을 정하는 곳보다, 음높이와 세기, 모음을 하나씩 바꿔가며 소리가 어떻게 달라지는지 보여주는 곳이 낫다.",
          "이 기준은 코칭 현장에서 쓰는 관행에 해당한다. 소리를 듣고 방향을 정한다는 원칙은 보이스피치의 코칭 방식과 같다. 상담에서 내 노래를 듣지 않고 바로 과정을 권하는 곳이라면, 한 번 더 물어볼 만하다.",
        ],
      },
      {
        heading: "2. 1:1인지, 반으로 나눠 가르치지 않는지 확인한다",
        paragraphs: [
          "같은 시간에 여러 명을 나눠 가르치면 내 소리를 들을 시간이 줄어든다. 보이스피치는 반으로 나눠 가르치지 않고 1:1로 진행한다. 수업이 1:1인지, 내 목표와 여건에 맞춰 방향을 잡아주는지 물어본다. 내 소리의 조건을 하나씩 확인하고 싶다면, 1:1로 진행되는 수업이 맞는다.",
        ],
      },
      {
        heading: "3. 연습을 숫자로 주는지 확인한다",
        paragraphs: [
          "“열심히 연습하세요”가 아니라, 빨대 직경 몇 mm, 물 수심 몇 cm, 하루 몇 분처럼 숫자가 있는 연습을 주는지 본다. 숫자가 있으면 집에서 같은 조건으로 다시 해볼 수 있고, 무엇이 달라졌는지도 비교할 수 있다. 연습에 숫자가 없으면, 다음 수업에서 그 숫자를 직접 물어본다.",
        ],
      },
      {
        heading: "4. 수업 뒤에 기록이 남는지 확인한다",
        paragraphs: [
          "수업이 끝나고 무엇을 확인했고 다음 연습이 무엇인지 적힌 기록이 남는지 본다. 보이스피치는 원데이 수업 뒤 5 VOICE CHECK로 확인한 내용과 연습 방향을 담은 코칭 리포트를 PDF 한 장으로 남긴다. 기록이 있으면 다음 수업이 어디서 이어지는지 알 수 있다.",
        ],
      },
      {
        heading: "5. 가격·시간·장소를 처음부터 알려주는지 확인한다",
        paragraphs: [
          "원데이 50분, 마곡 위치, 수업에 무엇이 포함되는지를 처음부터 알려주는지 본다. 가격을 숨기고 문의부터 유도하는 곳보다, 구성을 먼저 보여주는 곳이 고르기 쉽다. 세부 구성과 비용은 상담할 때 안내받는다. 이 다섯 가지를 확인한 뒤에 가격을 비교해도 늦지 않다.",
        ],
      },
    ],
    exercises: [
      {
        title: "빨대 연습 — 3mm 빨대, 물 1~2cm, 5분",
        detail:
          "직경 3mm 빨대를 물 1~2cm 깊이에 꽂고, 낮은 음부터 편한 음까지 5분간 천천히 소리를 낸다. 소리가 물방울과 함께 고르게 나오는지, 중간에 끊기는지 들어본다. 목에 힘을 주지 않고, 소리가 나오는 동안 숨이 고르게 이어지는지 확인한다.",
      },
      {
        title: "작은 소리로 허밍 — 3분",
        detail:
          "입을 다물고 작은 소리로 3분간 허밍한다. 소리가 떨리는지, 목에 힘이 들어가는지 느껴본다. 소리가 작아도 일정하게 이어지면, 다음에는 음을 조금씩 올려본다.",
      },
      {
        title: "한 음 길게 내기 — 5초, 3번",
        detail:
          "편한 음을 5초간 일정하게 3번 내본다. 시작과 끝의 세기가 같은지, 중간에 소리가 새는지 들어본다. 세 번 중 한 번이라도 소리가 자꾸 끊기면, 그 음이 아니라 더 편한 음에서 다시 해본다.",
      },
    ],
    exerciseFallback:
      "세 가지 연습 중 어느 하나라도 소리가 자꾸 끊기거나 목이 금방 피로해지면, 혼자서만 해보기보다 소리를 들어주는 사람과 함께 확인하는 편이 낫다. 그럴 때는 원데이 클래스에서 5 VOICE CHECK로 지금 목소리를 확인받고, 다음 연습 방향을 잡으면 된다.",
    faqs: [
      {
        question: "처음인데 수업을 들을 수 있나요?",
        answer:
          "네, 처음 배우는 분이나 다시 시작하는 분도 많이 옵니다. 첫 수업에서 5 VOICE CHECK로 지금 목소리를 확인하고 필요한 연습 방향을 잡아드립니다.",
      },
      {
        question: "마곡 보컬레슨 가격은 어떻게 알 수 있나요?",
        answer:
          "원데이 클래스에 무엇이 포함되는지부터 확인하고, 세부 구성과 비용은 상담할 때 안내받습니다. 가격만 보고 고르기보다, 위 다섯 가지를 먼저 확인하는 것이 좋습니다.",
      },
      {
        question: "체험 수업은 어떻게 진행되나요?",
        answer:
          "원데이 50분 수업에서 5 VOICE CHECK로 지금 목소리를 확인하고, 수업 뒤에는 확인한 내용과 연습 방향을 담은 코칭 리포트를 PDF 한 장으로 받습니다.",
      },
      {
        question: "연습은 얼마나 해야 하나요?",
        answer:
          "정해진 분량은 없습니다. 수업에서 정한 연습을 짧게라도 매일 같은 조건으로 해보는 것이 중요합니다. 조건이 바뀌면 소리가 어떻게 달라지는지 비교하기 어렵기 때문입니다.",
      },
    ],
    ctaHeading: "내 목소리를 확인받고 싶다면",
    ctaBody:
      "처음 확인·방향이 필요할 때, 원데이 클래스에서 5 VOICE CHECK로 지금 목소리를 확인하고 코칭 리포트로 연습 방향을 정리해 드립니다.",
    ctaHref: "https://voispeech.kr/booking/",
    ctaLabel: "원데이 클래스 예약하기",
    relatedSlugs: [],
    tags: ["마곡 보컬레슨", "레슨 고르기", "1:1 코칭"],
  },
  {
    slug: "straw-phonation-diameter",
    title: "빨대 발성, 굵기 고르는 법",
    description:
      "빨대 발성은 성대에 브레이크를 거는 연습입니다. 3mm가 흔한 출발점이지만 정해진 건 아닙니다. 굵기를 고르는 기준, 공기 중과 물속에서 하는 방법, 빨대가 해주지 않는 것까지 정리했습니다.",
    datePublished: "2026-12-04",
    dateModified: "2026-12-04",
    author: AUTHOR_NAME,
    authorRole: AUTHOR_ROLE,
    excerpt:
      "빨대를 물면 공기가 느려지고, 느려진 공기가 성대 쪽으로 압력을 돌려줍니다. 그래서 성대가 덜 부딪히면서 붙습니다.",
    conclusion:
      "빨대 발성은 성대에 브레이크를 거는 연습입니다. 빨대를 물면 공기가 느려지고, 느려진 공기가 성대 쪽으로 압력을 돌려줘 성대가 덜 부딪히면서 붙습니다. 3mm가 흔한 출발점이지만 정해진 건 아닙니다. 맞는 굵기는 목소리 상태에 따라 다르고, 빨대는 무대를 만들 뿐 붙이는 건 부는 사람의 몫입니다.",
    sections: [
      {
        heading: "1. 빨대 하나가 바꾸는 것",
        paragraphs: [
          "노래하기 전에 목이 안 풀린다고 느낄 때가 있습니다. 목소리는 이미 준비돼 있는데, 공기가 너무 빨리 새 나가면 성대가 버거워집니다. 빨대를 물면 출구가 좁아져 공기가 느려지고, 느려진 공기가 성대 쪽으로 압력을 돌려줍니다. 압력이 맞으면 성대가 편하게 붙습니다.",
          "이 원리는 Titze가 2006년에 정리한 반폐쇄 성도(SOVT) 개념과 같습니다. 빨대는 성도 출구를 좁혀 성대 위 압력을 높이고, 그 압력이 성대의 충돌을 줄여줍니다.",
          "다만 빨대가 성대를 대신 붙여주는 건 아닙니다. 빨대는 조건만 만드는 훈련 바퀴이고, 붙이는 건 부는 사람의 몫입니다. 코치의 귀가 마지막 변수입니다.",
        ],
      },
      {
        heading: "2. 굵기는 어떻게 고르나",
        paragraphs: [
          "빨대가 좁을수록 배압이 세게 걸립니다. 3mm는 흔한 출발점이지만, 꼭 3mm부터 시작해야 하는 건 아닙니다. 시중 일반 빨대 7mm, 야쿠르트 빨대 4mm, 버블티 빨대 10mm 정도입니다. 처음에는 3mm로 시작해 효과를 느낀 뒤 굵기를 바꿉니다.",
          "너무 굵으면 배압이 약해서 빨대인지 그냥 부는 건지 구분이 안 될 수 있습니다. 반대로 너무 좁으면 숨이 막혀 세게 불게 되고, 세게 불면 목이 조여집니다. 맞는 굵기는 목소리 상태에 따라 다릅니다.",
        ],
      },
      {
        heading: "3. 시작하는 3가지 방법",
        paragraphs: [
          "방법은 세 가지입니다. 지친 한숨처럼 입술 떨기, 빨대 없이 입술만 빨대 모양으로 만들기, 콧소리로 내기입니다. 셋 중 제일 편한 걸 하나만 고르면 됩니다.",
          "낮은 음에서 시작해 편한 음에서 소리가 고르게 이어지는지 들어보고, 고르면 음을 조금씩 올려봅니다. 편한 범위 안에서만 움직입니다.",
        ],
      },
      {
        heading: "4. 물속 빨대, 수심은 1~2cm",
        paragraphs: [
          "물속에서 빨대를 불면 물방울이 보여 소리가 고르게 나오는지 눈으로 볼 수 있습니다. 수심은 1~2cm로 얕게 합니다. 얕은 물은 배압을 조금 더해주되 부담은 크게 안 올립니다.",
          "깊은 물은 쓰지 않습니다. 5cm 이상 깊어지면 압력이 많이 올라 세게 불게 되고, 세게 불면 흉성이 고착될 수 있습니다. 물속 연습은 공기 중에서 편해진 뒤 확인용으로 씁니다.",
        ],
      },
      {
        heading: "5. 빨대가 해주지 않는 것",
        paragraphs: [
          "빨대를 불어도 숨이 새는 사람은 그대로입니다. 빨대를 불어도 성대가 저절로 붙는 건 아니기 때문입니다. 물이 깊어도 작게 불면 기포가 작아지고, 브레시한 사람은 세게 불어도 브레시합니다.",
          "빨대는 웜업의 기초이자 노래로 옮기기 전 출발점입니다. 빨대에서 편해진 느낌을 '우' 모음으로, 다시 열린 모음으로 옮기는 게 다음 단계입니다. 빨대만 오래 불면 빨대 안에서만 편해집니다.",
          "Laukkanen 팀의 2008년 근전도 연구에서 성도 임피던스가 올라가면 TA/CT 비율이 올라갔고, Zhang의 2026년 컴퓨터 모델 연구도 같은 방향을 가리킵니다. 내전이 약하면 반폐쇄가 발성 시작 압력을 올려 내전을 더하게 이끌고, 내전이 과하면 접촉 시간이 길어져 내전을 풀게 이끈다는 겁니다. Laukkanen 연구는 참가자 1명, Zhang 연구는 컴퓨터 모델이라 사람에게서 직접 확인한 건 아닙니다.",
        ],
      },
    ],
    exercises: [
      {
        title: "3mm 빨대, 공기 중 글라이드 — 5분",
        detail:
          "3mm 빨대를 입에 물고, 낮은 음에서 편한 음까지 천천히 글라이드합니다. 5분간 소리가 끊기지 않고 고르게 이어지는지 들어봅니다. 목에 힘주지 않고 숨이 고르게 이어지는지 봅니다.",
      },
      {
        title: "3mm 빨대, 물 1~2cm — 5분",
        detail:
          "3mm 빨대를 물 1~2cm에 꽂고, 낮은 음부터 편한 음까지 5분간 소리를 냅니다. 물방울이 고르게 나오는지, 중간에 끊기는지 봅니다. 소리가 물방울과 함께 고르면 잘하고 있는 겁니다.",
      },
      {
        title: "빨대 → '우' 모음 전이 — 3번",
        detail:
          "빨대로 낸 소리를 '우' 모음으로 바꿉니다. 같은 음을 빨대로 한 번, '우'로 한 번, 번갈아 3번 냅니다. '우'에서도 빨대 때 편한 느낌이 유지되는지 들어봅니다. '우'가 편해지면 '오', '아' 순으로 엽니다.",
      },
    ],
    exerciseFallback:
      "연습 중 소리가 자꾸 끊기거나 목이 금방 피로해지면, 혼자서만 해보기보다 소리를 들어주는 사람과 함께 확인하는 편이 낫습니다. 원데이 클래스에서 5 VOICE CHECK로 목소리를 확인받고, 다음 연습 방향을 잡으면 됩니다.",
    faqs: [
      {
        question: "빨대가 없으면 어떻게 하나요?",
        answer:
          "입술만 빨대 모양으로 만들거나, 지친 한숨처럼 입술을 떨며 소리를 내면 됩니다. 빨대가 없어도 반폐쇄 효과는 낼 수 있고, 빨대는 직경이 정해져 있어 조건 고정이 쉽습니다.",
      },
      {
        question: "3mm가 너무 답답하면 어떻게 하나요?",
        answer:
          "4mm로 바꿔봅니다. 그래도 답답하면 세게 불고 있진 않은지 확인합니다.",
      },
      {
        question: "물속에서 하면 더 좋나요?",
        answer:
          "물속은 소리가 고르게 나오는지 눈으로 볼 수 있어 좋습니다. 다만 수심은 1~2cm로 얕게, 공기 중에서 편해진 뒤 확인용으로 씁니다. 깊은 물은 쓰지 않습니다.",
      },
      {
        question: "빨대로 고음이 해결되나요?",
        answer:
          "빨대는 고음 해결책이 아니라 웜업의 기초이자 노래로 옮기기 전 출발점입니다. 편해진 느낌을 열린 모음과 노래로 옮기는 연습이 따로 필요합니다.",
      },
    ],
    ctaHeading: "내 목소리를 확인받고 싶다면",
    ctaBody:
      "빨대 연습이 맞는지, 지금 목소리에 어떤 연습이 필요한지 확인받고 싶다면, 원데이 클래스에서 5 VOICE CHECK로 지금 목소리를 확인하고 코칭 리포트로 연습 방향을 정리해 드립니다.",
    ctaHref: "https://voispeech.kr/booking/",
    ctaLabel: "원데이 클래스 예약하기",
    relatedSlugs: ["magok-vocal-lesson"],
    tags: ["빨대 발성", "SOVT", "빨대 굵기"],
    figures: [
      {
        src: ARTICLE_FIGURES["sovt-diagram"],
        alt: "SOVT 원리 도식: 빨대를 물면 공기가 느려지고 성대 위 압력이 올라가 성대의 충돌이 줄어든다",
        caption:
          "빨대를 물면 출구가 좁아져 공기가 느려지고, 느려진 공기가 성대 쪽으로 압력을 돌려준다. 그 압력이 성대의 충돌을 줄여준다.",
        afterSection: 0,
      },
      {
        src: ARTICLE_FIGURES["straw-pressure-graph"],
        alt: "빨대 직경별 배압 그래프(개략도): 직경이 좁을수록 배압이 높아진다",
        caption:
          "빨대가 좁을수록 배압이 세게 걸린다. 개략도로, 경향성을 보여주는 참고용이다.",
        afterSection: 1,
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getRelated(article: Article): Article[] {
  return article.relatedSlugs
    .map((slug) => getArticle(slug))
    .filter((a): a is Article => a !== undefined);
}

/** 글 본문 글자 수(결론 + 본론 + 연습 + FAQ 질문·답변). 5-1 템플릿 기준 1,500~2,500자. */
export function articleBodyCharCount(article: Article): number {
  const parts: string[] = [
    article.conclusion,
    ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ...article.exercises.flatMap((e) => [e.title, e.detail]),
    article.exerciseFallback,
    ...article.faqs.flatMap((f) => [f.question, f.answer]),
  ];
  return parts.join("").length;
}

/** 읽는 시간(분). 한글 기준 분당 약 500자로 계산, 최소 1분. */
export function articleReadingMinutes(article: Article): number {
  return Math.max(1, Math.round(articleBodyCharCount(article) / 500));
}
