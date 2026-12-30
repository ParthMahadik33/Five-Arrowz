import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/hotel-data";

export default function robots(): MetadataRoute.Robots {
  const blocked = ["/admin", "/admin/", "/api", "/api/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: blocked,
      },
      // Explicitly welcome AI search & answer-engine crawlers on public content (GEO / AEO)
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
        ],
        allow: "/",
        disallow: blocked,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
