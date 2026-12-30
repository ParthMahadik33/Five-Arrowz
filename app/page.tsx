import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { buildSiteKnowledgeGraphJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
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
