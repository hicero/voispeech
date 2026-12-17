import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// voispeech.vercel.app으로 들어온 공개 페이지만 공식 도메인으로 넘긴다.
// 훈련관·관리자·인증 경로는 matcher에 없어 그대로 열린다.
export function middleware(request: NextRequest) {
  if (request.headers.get("host") === "voispeech.vercel.app") {
    const url = new URL(request.nextUrl.pathname, "https://voispeech.kr");
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/guide/:path*", "/booking/:path*"],
};
