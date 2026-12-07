const steps = [
  {
    num: "01",
    en: "CHECK",
    title: "현재 패턴 관찰",
    text: "지금 목소리와 노래를 먼저 듣고 어디서 어려워지는지 봅니다.",
  },
  {
    num: "02",
    en: "INTERPRET",
    title: "가능한 연결 확인",
    text: "소리, 음높이, 모음, 세기를 바꿔 보며 발성이 어디서 달라지는지 살핍니다.",
  },
  {
    num: "03",
    en: "TRAIN",
    title: "다른 조절 시도",
    text: "그 반응에 맞춰 다른 방법과 소리 조건을 써 봅니다.",
  },
  {
    num: "04",
    en: "SONG",
    title: "노래 적용",
    text: "연습에서 찾은 변화를 모음과 가사, 노래에 바로 붙여봅니다.",
  },
];

export default function Method() {
  return (
    <section id="method" className="section-pad" style={{ background: "#F9FAFB" }}>
      <div className="content-shell">
        <div className="vs-sec-head" data-reveal="fade">
          <p className="vs-eyebrow">METHOD</p>
          <h2 className="vs-sec-title" style={{ marginTop: 14 }}>
            살펴보고, 바꿔보고, 노래하기
          </h2>
          <p className="vs-sec-sub">
            소리만 듣고 원인을 단정하지 않습니다. 조건을 하나씩 바꿔보며 소리가
            어떻게 달라지는지 확인하고 그 변화를 다음 연습으로 이어갑니다.
          </p>
        </div>

        <ol className="vs-steps" data-reveal="left">
          {steps.map((step) => (
            <li className="vs-step" key={step.num}>
              <span className="vs-step-no">STEP {step.num}</span>
              <span className="vs-step-en">{step.en}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
