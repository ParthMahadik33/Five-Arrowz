import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { HOTEL_INFO, OG_IMAGE_URL, SITE_URL } from "@/lib/hotel-data";
import { buildSiteKnowledgeGraphJsonLd } from "@/lib/seo-schema";

const HOME_TITLE = "Five Arrowz Hotel Mumbai | Sakinaka";
const HOME_DESCRIPTION =
  "Stay at Five Arrowz Hotel in Sakinaka, Mumbai. Explore comfortable rooms, Wi-Fi and room service, and send an enquiry for your stay.";

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/`,
    siteName: HOTEL_INFO.name,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "Signature air-conditioned guest room at Five Arrowz Hotel, Sakinaka, Mumbai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [OG_IMAGE_URL],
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
