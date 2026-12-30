import type { Metadata, Viewport } from "next";
import { Newsreader, Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { HOTEL_INFO, SITE_URL } from "@/lib/hotel-data";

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
    "Five Arrowz Hotel in Sakinaka on Andheri-Kurla Road, Mumbai offers comfortable air-conditioned rooms close to Mumbai International Airport, BKC, Juhu Beach, and Marol Metro, Aqua Line (Airport Metro) & Sakinaka Metro Line.",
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
    title: "Five Arrowz Hotel, Mumbai — Close to International Airport",
    description:
      "A comfortable and convenient stay on Andheri-Kurla Road, Sakinaka, Mumbai, close to the International Airport, BKC, Juhu Beach, and Metro lines. Air-conditioned rooms, 24-hours front desk, airport transfer, and free Wi-Fi.",
    images: [
      {
        url: "/assets/images/gallery/pic-1.webp",
        width: 1152,
        height: 864,
        alt: "Signature air-conditioned double guest room at Five Arrowz Hotel, Mumbai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Five Arrowz Hotel, Mumbai — Close to International Airport",
    description:
      "Comfortable air-conditioned accommodation on Andheri-Kurla Road, Sakinaka, Mumbai, close to the International Airport, BKC, Juhu Beach, and Metro connectivity.",
    images: ["/assets/images/gallery/pic-1.webp"],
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
