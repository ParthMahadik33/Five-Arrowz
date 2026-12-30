import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { SITE_URL } from "@/lib/hotel-data";
import { buildSiteKnowledgeGraphJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    url: `${SITE_URL}/`,
  },
};

export default function HomePage() {
  const jsonLd = buildSiteKnowledgeGraphJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient />
    </>
  );
}
