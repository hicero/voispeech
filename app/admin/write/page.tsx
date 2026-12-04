import type { Metadata } from "next";
import GuideEditor from "@/components/GuideEditor";

export const metadata: Metadata = {
  title: "가이드 글 쓰기 | VoiSpeech",
  robots: { index: false, follow: false },
};

export default function GuideWritePage() {
  return <GuideEditor />;
}
