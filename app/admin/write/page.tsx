import type { Metadata } from "next";
import GuideEditor from "@/components/GuideEditor";

export const metadata: Metadata = {
  title: "코칭노트 글 쓰기 | VoiSpeech",
  robots: { index: false, follow: false },
};

export default function GuideWritePage() {
  return <GuideEditor />;
}
