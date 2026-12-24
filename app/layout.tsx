import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { AMENITY_GROUPS, HOTEL_INFO, SITE_URL } from "@/lib/hotel-data";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#211710",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:
    "Five Arrowz Hotel Mumbai | Hotel Near Mumbai International Airport, Sakinaka",
  description:
    "Five Arrowz Hotel in Sakinaka on Andheri-Kurla Road, Mumbai offers comfortable air-conditioned rooms close to Mumbai International Airport with 24-hour front desk, free Wi-Fi, airport transfer, and round-the-clock room service.",
  keywords: [
    "Five Arrowz Hotel Mumbai",
    "Hotel near Mumbai International Airport",
    "Hotel in Sakinaka Mumbai",
    "Hotel near Andheri Kurla Road",
    "Accommodation in Sakinaka",
    "Safed Pool Sakinaka hotel",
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
      "A comfortable and convenient stay in Sakinaka, Andheri-Kurla Road, Mumbai. Air-conditioned rooms, 24-hour front desk, airport transfer, free Wi-Fi, and complimentary breakfast.",
    images: [
      {
        url: "/assets/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Five Arrowz Hotel Mumbai guest room interior",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Five Arrowz Hotel, Mumbai — Close to International Airport",
    description:
      "Comfortable air-conditioned accommodation in Sakinaka, Andheri-Kurla Road, close to Mumbai International Airport.",
    images: ["/assets/images/og-image.jpg"],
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

  return {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: HOTEL_INFO.name,
    description:
      "Five Arrowz Hotel is located in Sakinaka on Andheri-Kurla Road, Mumbai, offering well-appointed air-conditioned rooms close to Mumbai International Airport.",
    url: SITE_URL,
    image: `${SITE_URL}/assets/images/og-image.jpg`,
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
      className={`${cormorant.variable} ${manrope.variable} bg-[#211710]`}
    >
      <body className="font-sans bg-[#211710] text-[#F6F0E6] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
