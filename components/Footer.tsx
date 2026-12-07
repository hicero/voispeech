import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="vs-footer">
      <div className="content-shell">
        <div className="vs-footer-grid">
          <div className="vs-footer-brand">
            <div className="f-name">
              <Logo />
            </div>
            <p>내 목소리를 제대로 듣고, 방향을 잡아주는 보컬 코칭</p>
          </div>
          <nav className="vs-footer-col" aria-label="수업 안내">
            <h4>수업 안내</h4>
            <ul>
              <li>
                <a href="#testimonials">수강생 후기</a>
              </li>
              <li>
                <a href="#coach">코치 소개</a>
              </li>
              <li>
                <a href="/guide/">코칭노트</a>
              </li>
              <li>
                <a href="#faq">자주 묻는 질문</a>
              </li>
            </ul>
          </nav>
          <nav className="vs-footer-col" aria-label="예약과 문의">
            <h4>예약 · 문의</h4>
            <ul>
              <li>
                <a href="#booking">수업 예약하기</a>
              </li>
              <li>
                <a
                  href="http://pf.kakao.com/_RxflxmX"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  카카오채널
                </a>
              </li>
              <li>
                <a href="/training">온라인 훈련관</a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="vs-footer-bottom">
          <span>© {new Date().getFullYear()} 보이스피치 VoiSpeech</span>
          <span>이용약관 · 개인정보처리방침</span>
        </div>
      </div>
    </footer>
  );
}
