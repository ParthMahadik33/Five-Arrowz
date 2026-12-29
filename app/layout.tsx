import type { Metadata, Viewport } from "next";
import { Newsreader, Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import {
  AMENITY_GROUPS,
  HOTEL_INFO,
  ROOM_CATEGORIES,
  SITE_URL,
} from "@/lib/hotel-data";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FAF0E6",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:
    "Five Arrowz Hotel Mumbai | Hotel Close to Mumbai International Airport",
  description:
    "Five Arrowz Hotel on Andheri-Kurla Road, Mumbai offers comfortable air-conditioned rooms close to Mumbai International Airport, BKC Consulates, Juhu Beach, and Marol, Airport & Sakinaka Metro connectivity.",
  keywords: [
    "Five Arrowz Hotel Mumbai",
    "Hotel near Mumbai International Airport",
    "Hotel near BKC Consulates Mumbai",
    "Hotel near Juhu Beach Mumbai",
    "Hotel near Andheri Kurla Road",
    "Hotel near Marol Metro Airport Metro Sakinaka Line",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: HOTEL_INFO.name,
    title: "Five Arrowz Hotel, Mumbai — Close to International Airport",
    description:
      "A comfortable and convenient stay on Andheri-Kurla Road, Mumbai, close to the International Airport, BKC Consulates, Juhu Beach, and Metro lines. Air-conditioned rooms, 24-hours front desk, airport transfer, and free Wi-Fi.",
    images: [
      {
        url: "/assets/rooms/arrowz-royal-suite.webp",
        width: 1280,
        height: 960,
        alt: "Five Arrowz Hotel Mumbai guest room interior",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Five Arrowz Hotel, Mumbai — Close to International Airport",
    description:
      "Comfortable air-conditioned accommodation on Andheri-Kurla Road, Mumbai, close to the International Airport, BKC Consulates, Juhu Beach, and Metro connectivity.",
    images: ["/assets/rooms/arrowz-royal-suite.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

function buildHotelJsonLd() {
  const verifiedAmenities = AMENITY_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      "@type": "LocationFeatureSpecification",
      name: item.label,
      value: true,
    }))
  );

  const verifiedOffers = ROOM_CATEGORIES.map((room) => ({
    "@type": "Offer",
    name: room.name,
    price: room.tariff.replace(/[^\d]/g, ""),
    priceCurrency: "INR",
    description: `${room.name} at ${HOTEL_INFO.name} (${HOTEL_INFO.taxNote})`,
  }));

  return {
    "@context": "https://schema.org",
    "@type": ["Hotel", "LocalBusiness"],
    name: HOTEL_INFO.name,
    description:
      "Five Arrowz Hotel is located on Andheri-Kurla Road, Mumbai, offering well-appointed air-conditioned rooms close to Mumbai International Airport, BKC Consulates, Juhu Beach, and Metro lines.",
    url: SITE_URL,
    image: `${SITE_URL}/assets/rooms/arrowz-royal-suite.webp`,
    logo: `${SITE_URL}/assets/images/logo.png`,
    telephone: HOTEL_INFO.phones.map((p) => p.display),
    email: HOTEL_INFO.email,
    checkinTime: "12:00",
    checkoutTime: "11:00",
    address: {
      "@type": "PostalAddress",
      streetAddress: HOTEL_INFO.streetAddress,
      addressLocality: HOTEL_INFO.city,
      addressRegion: HOTEL_INFO.region,
      addressCountry: HOTEL_INFO.country,
    },
    amenityFeature: verifiedAmenities,
    makesOffer: verifiedOffers,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildHotelJsonLd();

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${newsreader.variable} ${dmSans.variable} bg-cream`}
    >
      <body className="font-sans bg-cream text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
