import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  MessageCircle,
  Phone,
  TrainFront,
  Users,
  Wifi,
} from "lucide-react";
import { SubpageLayout } from "@/components/SubpageLayout";
import { BKC_LANDING_FAQS } from "@/lib/faq-data";
import {
  HOTEL_INFO,
  NEARBY_CONNECTIVITY,
  ROOM_CATEGORIES,
} from "@/lib/hotel-data";
import { buildQuickWhatsAppUrl } from "@/lib/booking";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Hotel Near BKC & Juhu Beach, Mumbai | Five Arrowz Hotel",
  description:
    "Stay at Five Arrowz Hotel on Andheri-Kurla Road, Sakinaka, Close to International Airport, Mumbai — convenient access to BKC, Juhu Beach, and Marol Metro, Aqua Line (Airport Metro) & Sakinaka Metro Line. Air-conditioned rooms from ₹3,999/-.",
  alternates: { canonical: "/hotel-near-bkc" },
  openGraph: {
    title: "Hotel Near BKC & Juhu Beach — Five Arrowz Hotel, Mumbai",
    description:
      "Well-connected stay on Andheri-Kurla Road for BKC corporate visits, Juhu Beach access, and Mumbai International Airport flights.",
    url: "/hotel-near-bkc",
    images: [
      {
        url: "/assets/images/gallery/img_3187.webp",
        width: 1600,
        height: 1200,
        alt: "Air-conditioned guest room at Five Arrowz Hotel near BKC and Juhu Beach, Mumbai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hotel Near BKC & Juhu Beach — Five Arrowz Hotel, Mumbai",
    description:
      "Well-connected air-conditioned rooms on Andheri-Kurla Road for BKC, Juhu Beach, and Mumbai International Airport stays.",
    images: ["/assets/images/gallery/img_3187.webp"],
  },
};

export default function HotelNearBkcPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Location & Metro", path: "/location" },
    { name: "Hotel Near BKC & Juhu Beach", path: "/hotel-near-bkc" },
  ]);
  const faqJsonLd = buildFaqJsonLd(BKC_LANDING_FAQS);

  return (
    <SubpageLayout
      activePath="/hotel-near-bkc"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Location & Metro", href: "/location" },
        { label: "Hotel Near BKC & Juhu Beach" },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="space-y-12">
        <header className="max-w-3xl space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-bronze">
            Business &amp; Leisure Access · Mumbai
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-ink heading-balance">
            Hotel Near BKC &amp; Juhu Beach, Mumbai
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed body-pretty">
            Located on Andheri-Kurla Road at{" "}
            <strong className="font-semibold text-ink">
              {HOTEL_INFO.address}
            </strong>
            , Five Arrowz Hotel offers a calm, well-connected base for guests
            visiting{" "}
            <strong className="font-semibold text-ink">
              BKC (Bandra Kurla Complex)
            </strong>
            , corporate offices,{" "}
            <strong className="font-semibold text-ink">Juhu Beach</strong>, and{" "}
            <strong className="font-semibold text-ink">
              Mumbai International Airport
            </strong>
            , supported by {NEARBY_CONNECTIVITY.metro.join(", ")}.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={buildQuickWhatsAppUrl({})}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[5px] bg-walnut-btn px-5 py-2.5 text-xs font-semibold text-cream hover:bg-walnut-btn-hover transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enquire via WhatsApp</span>
            </a>
            <a
              href={HOTEL_INFO.phones[0].href}
              className="inline-flex items-center gap-2 rounded-[5px] border border-ink/25 px-5 py-2.5 text-xs font-semibold text-ink hover:bg-sand/70 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Call {HOTEL_INFO.phones[0].display}</span>
            </a>
          </div>
        </header>

        {/* Practical Value Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[6px] border border-ink/14 bg-paper p-5 space-y-2">
            <Compass className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-xl font-medium text-ink">
              BKC &amp; Juhu Access
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Practical access to BKC business districts, meetings, and leisure
              evenings near Juhu Beach.
            </p>
          </div>
          <div className="rounded-[6px] border border-ink/14 bg-paper p-5 space-y-2">
            <TrainFront className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-xl font-medium text-ink">
              Three Metro Links
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Connected to Marol Metro, Aqua Line (Airport Metro), and Sakinaka
              Metro Line for dependable commuting across Mumbai.
            </p>
          </div>
          <div className="rounded-[6px] border border-ink/14 bg-paper p-5 space-y-2">
            <Wifi className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-xl font-medium text-ink">
              Work-Ready Comfort
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Air-conditioned rooms with free Wi-Fi, direct dialling, tea &amp;
              coffee facilities, laundry services, and round-the-clock room
              service.
            </p>
          </div>
          <div className="rounded-[6px] border border-ink/14 bg-paper p-5 space-y-2">
            <Users className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-xl font-medium text-ink">
              Meetings &amp; Parking
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              On-site conference and banquet facilities, spacious car parking,
              elevator access, CCTV security, and luggage storage.
            </p>
          </div>
        </section>

        {/* Verified Room Categories */}
        <section className="rounded-[6px] border border-ink/14 bg-paper overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-ink/12 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Rooms &amp; Displayed Tariffs
            </h2>
            <Link
              href="/rooms"
              className="inline-flex items-center gap-1 text-xs font-semibold text-walnut-btn hover:underline"
            >
              <span>Compare All Categories</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="divide-y divide-ink/10">
            {ROOM_CATEGORIES.map((room) => (
              <div
                key={room.id}
                className="px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink">{room.name}</p>
                  <p className="text-xs text-muted">{room.tierLabel}</p>
                </div>
                <p className="font-semibold text-ink tabular-nums">
                  {room.tariff}{" "}
                  <span className="text-xs font-normal text-muted">
                    ({HOTEL_INFO.taxNote})
                  </span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Page-Specific AEO FAQ */}
        <section className="space-y-4">
          <h2 className="font-editorial text-3xl font-medium text-ink">
            BKC, Juhu &amp; Connectivity FAQs
          </h2>
          <div className="divide-y divide-ink/14 border-t border-b border-ink/14">
            {BKC_LANDING_FAQS.map((faq) => (
              <article key={faq.id} className="py-5 space-y-2">
                <h3 className="font-editorial text-xl font-medium text-ink">
                  {faq.question}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-6 text-sm">
          <Link
            href="/hotel-near-mumbai-airport"
            className="font-semibold text-walnut-btn hover:underline"
          >
            Airport Transit Stay Guide →
          </Link>
          <Link
            href="/faq"
            className="font-semibold text-walnut-btn hover:underline"
          >
            View All Guest FAQs →
          </Link>
        </div>
      </div>
    </SubpageLayout>
  );
}
