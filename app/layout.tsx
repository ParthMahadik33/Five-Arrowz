import type { Metadata, Viewport } from "next";
import { Newsreader, Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { HOTEL_INFO, OG_IMAGE_URL, SITE_URL } from "@/lib/hotel-data";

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
  title: "Five Arrowz Hotel Mumbai | Sakinaka",
  description:
    "Stay at Five Arrowz Hotel in Sakinaka, Mumbai. Explore comfortable rooms, Wi-Fi and room service, and send an enquiry for your stay.",
  keywords: [
    "Five Arrowz Hotel Mumbai",
    "Hotel in Sakinaka Mumbai",
    "Hotel near Mumbai International Airport",
    "Hotel near BKC Mumbai",
    "Hotel near Juhu Beach Mumbai",
    "Hotel near Andheri Kurla Road",
    "Hotel near Marol Metro Aqua Line (Airport Metro) Sakinaka Line",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/`,
    siteName: HOTEL_INFO.name,
    title: "Five Arrowz Hotel Mumbai | Sakinaka",
    description:
      "Stay at Five Arrowz Hotel in Sakinaka, Mumbai. Explore comfortable rooms, Wi-Fi and room service, and send an enquiry for your stay.",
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
    title: "Five Arrowz Hotel Mumbai | Sakinaka",
    description:
      "Stay at Five Arrowz Hotel in Sakinaka, Mumbai. Explore comfortable rooms, Wi-Fi and room service, and send an enquiry for your stay.",
    images: [OG_IMAGE_URL],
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
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${newsreader.variable} ${dmSans.variable} bg-cream`}
    >
      <body className="font-sans bg-cream text-ink antialiased">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
