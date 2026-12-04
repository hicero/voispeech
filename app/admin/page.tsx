import Link from 'next/link';
import type { Metadata } from 'next';
import AdminConsole from '@/components/AdminConsole';

export const metadata: Metadata = {
  title: '운영자 콘솔 | VoiSpeech',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="member-page admin-page" id="main-content">
      <Link className="academy-brand admin-brand" href="/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="site-logo-mark"
          src="/brand/voispeech-mark-192.png"
          width={34}
          height={34}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
        <span className="site-logo-text">
          <span className="site-logo-word">VoiSpeech</span>
          <span className="site-logo-ko">ONLINE STUDIO</span>
        </span>
      </Link>
      <AdminConsole />
      <nav className="admin-footer-nav" aria-label="관련 이동">
        <Link href="/account/">← 회원 계정</Link>
        <Link href="/training/">온라인 훈련관</Link>
        <Link href="/admin/write/">코칭노트 글 쓰기</Link>
        <Link href="/">보이스피치 홈</Link>
      </nav>
    </main>
  );
}
