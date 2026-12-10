import type { MetadataRoute } from "next";
import { SITE_URL, articles } from "../lib/articles";

// Next.js App Router sitemap (/sitemap.xml)
// 전략 9(1주차): sitemap.xml 만들기. /guide/와 글 페이지를 포함한다.
// 프로젝트가 output: "export"(정적 내보내기)라서 sitemap 라우트에 force-static이 필요함.
// 없으면 "Failed to collect page data for /sitemap.xml"로 빌드가 실패한다.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-10");
  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/booking/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/guide/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...articles.map((article) => ({
      url: `${SITE_URL}/guide/${article.slug}/`,
      lastModified: new Date(article.dateModified),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
