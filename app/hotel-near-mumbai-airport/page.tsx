import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MessageCircle,
  Phone,
  Plane,
  TrainFront,
  Wifi,
} from "lucide-react";
import { SubpageLayout } from "@/components/SubpageLayout";
import { AIRPORT_LANDING_FAQS } from "@/lib/faq-data";
import {
  HOTEL_INFO,
  NEARBY_CONNECTIVITY,
  ROOM_CATEGORIES,
} from "@/lib/hotel-data";
import { buildQuickWhatsAppUrl } from "@/lib/booking";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title:
    "Hotel Near Mumbai International Airport | Five Arrowz Hotel, Sakinaka",
  description:
    "Stay close to Mumbai International Airport at Five Arrowz Hotel on Andheri-Kurla Road, Sakinaka, Mumbai. Air-conditioned rooms from ₹3,999/-, airport pickup & drop assistance, 24-hours front desk, free Wi-Fi, and Marol Metro, Aqua Line (Airport Metro) & Sakinaka Metro Line access.",
  alternates: { canonical: "/hotel-near-mumbai-airport" },
  openGraph: {
    title: "Hotel Near Mumbai International Airport — Five Arrowz Hotel",
    description:
      "Comfortable air-conditioned accommodation close to Mumbai International Airport with 24-hours front desk, airport transfer, and verified tariffs.",
    url: "/hotel-near-mumbai-airport",
    images: [
      {
        url: "/assets/images/gallery/img_3178.webp",
        width: 1600,
        height: 1200,
        alt: "Air-conditioned double room at Five Arrowz Hotel near Mumbai International Airport",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hotel Near Mumbai International Airport — Five Arrowz Hotel",
    description:
      "Air-conditioned rooms from ₹3,999/- close to Mumbai International Airport with 24-hours front desk and airport transfer assistance.",
    images: ["/assets/images/gallery/img_3178.webp"],
  },
};

export default function HotelNearMumbaiAirportPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Location & Metro", path: "/location" },
    {
      name: "Hotel Near Mumbai International Airport",
      path: "/hotel-near-mumbai-airport",
    },
  ]);
  const faqJsonLd = buildFaqJsonLd(AIRPORT_LANDING_FAQS);

  return (
    <SubpageLayout
      activePath="/hotel-near-mumbai-airport"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Location & Metro", href: "/location" },
        { label: "Hotel Near Mumbai International Airport" },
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
        {/* Answer-First Summary */}
        <header className="max-w-3xl space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-bronze">
            Airport &amp; Transit Accommodation · Mumbai
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-ink heading-balance">
            Comfortable Hotel Close to Mumbai International Airport
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed body-pretty">
            <strong className="font-semibold text-ink">
              Five Arrowz Hotel
            </strong>{" "}
            is situated at {HOTEL_INFO.address}. Designed for international and
            domestic flight travellers, corporate visitors, and transit guests,
            the hotel combines air-conditioned rooms, a 24-hours front desk,
            round-the-clock room service, airport pickup &amp; drop assistance,
            and convenient access to {NEARBY_CONNECTIVITY.metro.join(", ")}.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={buildQuickWhatsAppUrl({})}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[5px] bg-walnut-btn px-5 py-2.5 text-xs font-semibold text-cream hover:bg-walnut-btn-hover transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Check Availability via WhatsApp</span>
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

        {/* Key Airport Traveller Essentials */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[6px] border border-ink/14 bg-paper p-5 space-y-2">
            <Plane className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-xl font-medium text-ink">
              Airport Transfer
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Airport pickup and drop assistance, travel support, and ticketing
              services coordinated directly through reception.
            </p>
          </div>
          <div className="rounded-[6px] border border-ink/14 bg-paper p-5 space-y-2">
            <Clock className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-xl font-medium text-ink">
              24-Hours Front Desk
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Round-the-clock reception, room service, luggage storage, and
              concierge care for late-night or early-morning flights.
            </p>
          </div>
          <div className="rounded-[6px] border border-ink/14 bg-paper p-5 space-y-2">
            <TrainFront className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-xl font-medium text-ink">
              Metro Connectivity
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Convenient access to Marol Metro, Aqua Line (Airport Metro), and
              Sakinaka Metro Line alongside Andheri-Kurla Road.
            </p>
          </div>
          <div className="rounded-[6px] border border-ink/14 bg-paper p-5 space-y-2">
            <Wifi className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-xl font-medium text-ink">
              Restful Rooms
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Air-conditioned rooms with free Wi-Fi, tea and coffee facilities,
              running hot and cold water, and daily housekeeping.
            </p>
          </div>
        </section>

        {/* Verified Room Tariffs */}
        <section className="rounded-[6px] border border-ink/14 bg-paper overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-ink/12 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Room Categories &amp; Verified Tariffs
            </h2>
            <Link
              href="/rooms"
              className="inline-flex items-center gap-1 text-xs font-semibold text-walnut-btn hover:underline"
            >
              <span>Full Room Details</span>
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

        {/* Page-Specific AEO FAQ Section */}
        <section className="space-y-4">
          <h2 className="font-editorial text-3xl font-medium text-ink">
            Airport Stay Questions &amp; Answers
          </h2>
          <div className="divide-y divide-ink/14 border-t border-b border-ink/14">
            {AIRPORT_LANDING_FAQS.map((faq) => (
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
            href="/hotel-near-bkc"
            className="font-semibold text-walnut-btn hover:underline"
          >
            Staying near BKC or Juhu Beach? →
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
