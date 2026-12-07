"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "완전 초보인데 수업을 들을 수 있나요?",
    a: "네, 처음 배우시는 분이나 다시 시작하는 분도 많이 오십니다. 첫 수업에서 5 VOICE CHECK로 지금 목소리를 확인하고 필요한 연습 방향을 잡아드립니다.",
  },
  {
    q: "5 Voice Check가 무엇인가요?",
    a: "숨과 소리 연결, 저음·고음 연결, 목·턱·혀의 힘, 모음·울림 조절, 소리 구별·재현의 다섯 영역을 살펴보는 VoiSpeech 코칭 기준입니다. 의료적 진단이 아니라 지금 발성 패턴과 연습 반응을 정리해 수업 방향을 잡는 데 씁니다.",
  },
  {
    q: "코칭 리포트는 어떤 내용인가요?",
    a: "원데이 수업에서 확인한 현재 발성 특징, 잘 되는 부분, 조정이 필요한 부분, 연습 방향과 노래 적용 포인트를 개인 PDF로 정리합니다. 제공 일정은 수업 시 안내합니다.",
  },
  {
    q: "레슨은 몇 분이고, 주 몇 회가 좋은가요?",
    a: "1:1 원데이 수업은 50분을 기준으로 진행합니다. 정규 수업의 횟수와 일정은 목표와 연습 여건을 함께 살펴 정합니다.",
  },
  {
    q: "당근 보컬모임 참가비는 어떻게 되나요?",
    a: "당근 보컬모임은 커뮤니티 모임입니다. 참가비는 장소 대관료를 실비로 나누어 내는 1만원입니다.",
  },
  {
    q: "수업 문의는 어떻게 하나요?",
    a: "원데이 수업은 위 레슨 예약 섹션에서 원하는 날짜와 시간을 바로 고르시면 됩니다. 정규 수업 문의는 아래 수업 문의를 이용해 주세요. 기존 정규 수강생의 일정 변경은 코치와 직접 조율합니다.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="section-pad" style={{ background: "#F2F4F7" }}>
      <div className="content-shell">
        <div className="vs-sec-head center" data-reveal="fade">
          <p className="vs-eyebrow">FAQ</p>
          <h2 className="vs-sec-title" style={{ marginTop: 14 }}>
            자주 묻는 질문
          </h2>
          <p className="vs-sec-sub">
            처음 오시는 분들이 가장 많이 물어보시는 것들입니다
          </p>
        </div>

        <Accordion
          type="single"
          collapsible
          defaultValue="item-0"
          className="vs-faq-list"
        >
          {faqs.map((item, i) => (
            <AccordionItem
              key={item.q}
              value={`item-${i}`}
              className="vs-faq-item"
            >
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>
                <p className="faq-a">{item.a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
