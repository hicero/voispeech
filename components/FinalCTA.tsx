export default function FinalCTA() {
  return (
    <section className="section-pad vs-final-cta" aria-label="수업 예약 안내" data-reveal="scale">
      <div className="content-shell">
        <h2 className="cta-title">
          내 목소리, 한 번은
          <br />
          제대로 들어볼 시간
        </h2>
        <p className="cta-desc">
          원데이 클래스로 가볍게 시작해 보세요. 지금의 목소리를 확인하는
          것부터가 연습의 시작입니다.
        </p>
        <div className="cta-actions">
          <a href="#booking" className="vs-btn vs-btn-light vs-btn-cta">
            수업 예약하기
          </a>
          <a
            href="http://pf.kakao.com/_RxflxmX"
            target="_blank"
            rel="noopener noreferrer"
            className="vs-btn vs-btn-ghost-dark vs-btn-cta"
          >
            카카오채널로 문의하기
          </a>
        </div>
        <p className="cta-note">
          당근 보컬모임은 장소 대관료 실비 분담 1만원으로 참여할 수 있습니다
        </p>
      </div>
    </section>
  );
}
