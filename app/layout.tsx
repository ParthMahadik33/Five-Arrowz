import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Newsreader, Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { HOTEL_INFO, SITE_URL } from "@/lib/hotel-data";
import { buildSiteKnowledgeGraphJsonLd } from "@/lib/seo-schema";

const GTM_ID = "GTM-WSVQ3M9G";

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
    "Five Arrowz Hotel on Andheri-Kurla Road, Mumbai offers comfortable air-conditioned rooms close to Mumbai International Airport, BKC, Juhu Beach, and Marol, Airport & Sakinaka Metro connectivity.",
  keywords: [
    "Five Arrowz Hotel Mumbai",
    "Hotel near Mumbai International Airport",
    "Hotel near BKC Mumbai",
    "Hotel near Juhu Beach Mumbai",
    "Hotel near Andheri Kurla Road",
    "Hotel near Marol Metro Aqua Line (Airport Metro) Sakinaka Line",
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
      "A comfortable and convenient stay on Andheri-Kurla Road, Mumbai, close to the International Airport, BKC, Juhu Beach, and Metro lines. Air-conditioned rooms, 24-hours front desk, airport transfer, and free Wi-Fi.",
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
      "Comfortable air-conditioned accommodation on Andheri-Kurla Road, Mumbai, close to the International Airport, BKC, Juhu Beach, and Metro connectivity.",
    images: ["/assets/rooms/arrowz-royal-suite.webp"],
  },
  category: "hospitality",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildSiteKnowledgeGraphJsonLd();

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${newsreader.variable} ${dmSans.variable} bg-cream`}
    >
      <body className="font-sans bg-cream text-ink antialiased">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
        <Script id="gtm-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        <Script
          id="gtm-script"
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
