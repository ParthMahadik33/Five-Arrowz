import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, MessageCircle, Phone } from "lucide-react";
import { SubpageLayout } from "@/components/SubpageLayout";
import { RoomsPageTracker } from "@/components/RoomsPageTracker";
import {
  AMENITY_GROUPS,
  HOTEL_INFO,
  ROOM_CATEGORIES,
} from "@/lib/hotel-data";
import { buildQuickWhatsAppUrl } from "@/lib/booking";
import {
  buildBreadcrumbJsonLd,
  buildRoomsItemListJsonLd,
} from "@/lib/seo-schema";

export const metadata: Metadata = {
  title:
    "Rooms & Tariffs | Five Arrowz Hotel Mumbai (Close to International Airport)",
  description:
    "Compare all five air-conditioned room categories and verified tariffs at Five Arrowz Hotel in Sakinaka on Andheri-Kurla Road, Mumbai — Arrowz Classic (₹3,999/-) to Arrowz Royal Suite (₹7,499/-). Extra person ₹999/-, taxes as applicable.",
  alternates: { canonical: "/rooms" },
  openGraph: {
    title: "Rooms & Tariffs — Five Arrowz Hotel, Mumbai",
    description:
      "Five air-conditioned room categories close to Mumbai International Airport, BKC, Juhu Beach, and Mumbai Metro lines.",
    url: "/rooms",
    images: [
      {
        url: "/assets/images/gallery/img_3181.webp",
        width: 1600,
        height: 1200,
        alt: "Spacious air-conditioned guest room at Five Arrowz Hotel, Mumbai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rooms & Tariffs — Five Arrowz Hotel, Mumbai",
    description:
      "Five air-conditioned room categories from ₹3,999/- to ₹7,499/- close to Mumbai International Airport.",
    images: ["/assets/images/gallery/img_3181.webp"],
  },
};

export default function RoomsGuidePage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Rooms & Tariffs", path: "/rooms" },
  ]);
  const roomsListJsonLd = buildRoomsItemListJsonLd();

  return (
    <SubpageLayout
      activePath="/rooms"
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Rooms & Tariffs" }]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(roomsListJsonLd) }}
      />
      <RoomsPageTracker />

      <div className="space-y-12 sm:space-y-16">
        {/* Answer-First Header (SEO + GEO + AEO) */}
        <header className="max-w-3xl space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-bronze">
            Accommodation &amp; Verified Tariff Board
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-ink heading-balance">
            Rooms &amp; Tariffs at Five Arrowz Hotel, Mumbai
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed body-pretty">
            Five Arrowz Hotel on Andheri-Kurla Road, close to Mumbai
            International Airport, offers five air-conditioned room categories
            ranging from{" "}
            <strong className="font-semibold text-ink">
              Arrowz Classic (₹3,999/-)
            </strong>{" "}
            to{" "}
            <strong className="font-semibold text-ink">
              Arrowz Royal Suite (₹7,499/-)
            </strong>
            . Standard check-in is {HOTEL_INFO.checkIn}, check-out is{" "}
            {HOTEL_INFO.checkOut}, extra person tariff is{" "}
            {HOTEL_INFO.extraPersonTariff}, and taxes apply as per prevailing
            norms.
          </p>
        </header>

        {/* AEO-Friendly Structured Tariff Comparison Table */}
        <section
          aria-labelledby="tariff-table-heading"
          className="rounded-[6px] border border-ink/14 bg-paper overflow-hidden"
        >
          <div className="px-5 sm:px-6 py-4 border-b border-ink/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2
              id="tariff-table-heading"
              className="font-editorial text-2xl font-medium text-ink"
            >
              Room Tariff Overview
            </h2>
            <p className="text-xs text-muted">
              Extra person: {HOTEL_INFO.extraPersonTariff} · {HOTEL_INFO.taxNote}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/12 bg-sand/50 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                  <th className="py-3 px-5">Room Category</th>
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Displayed Tariff</th>
                  <th className="py-3 px-4">Key In-Room Features</th>
                  <th className="py-3 px-5 text-right">Enquiry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {ROOM_CATEGORIES.map((room) => (
                  <tr key={room.id} className="hover:bg-cream/65">
                    <td className="py-4 px-5 font-semibold text-ink whitespace-nowrap">
                      <a href={`#${room.id}`} className="hover:underline">
                        {room.name}
                      </a>
                    </td>
                    <td className="py-4 px-4 text-xs text-muted whitespace-nowrap">
                      {room.tierLabel}
                    </td>
                    <td className="py-4 px-4 font-semibold text-ink tabular-nums whitespace-nowrap">
                      {room.tariff}
                    </td>
                    <td className="py-4 px-4 text-xs text-ink-muted">
                      {room.highlights.join(" · ")}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <a
                        href={buildQuickWhatsAppUrl({
                          roomPreference: `${room.name} (${room.tariff})`,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-analytics-placement="rooms_tariff_table"
                        data-analytics-room={room.name}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-walnut-btn hover:underline"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 sm:px-6 py-3 text-xs text-muted border-t border-ink/10 bg-cream/55">
            {HOTEL_INFO.tariffDisclaimer}
          </p>
        </section>

        {/* Detailed Category Cards */}
        <section aria-labelledby="categories-detail-heading" className="space-y-6">
          <h2
            id="categories-detail-heading"
            className="font-editorial text-3xl font-medium text-ink"
          >
            Explore Each Room Category
          </h2>

          <div className="space-y-6">
            {ROOM_CATEGORIES.map((room) => (
              <article
                key={room.id}
                id={room.id}
                className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-[6px] border border-ink/14 bg-paper p-5 sm:p-6 items-center"
              >
                <div className="lg:col-span-5">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[5px] bg-mist">
                    <Image
                      src={room.image}
                      alt={room.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-muted">
                    Conceptual interior preview inspired by Five Arrowz Hotel.
                  </p>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-bronze">
                        {room.index} · {room.tierLabel}
                      </p>
                      <h3 className="font-editorial text-3xl font-medium text-ink mt-0.5">
                        {room.name}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="font-editorial text-3xl font-medium text-ink tabular-nums">
                        {room.tariff}
                      </p>
                      <p className="text-xs text-muted">{HOTEL_INFO.taxNote}</p>
                    </div>
                  </div>

                  <p className="text-sm text-ink-muted leading-relaxed">
                    {room.summary}
                  </p>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-ink">
                    {room.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <Check
                          className="h-3.5 w-3.5 text-bronze shrink-0"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <a
                      href={buildQuickWhatsAppUrl({
                        roomPreference: `${room.name} (${room.tariff})`,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-analytics-placement="rooms_detail_card"
                      data-analytics-room={room.name}
                      className="inline-flex items-center gap-2 rounded-[5px] bg-walnut-btn px-4 py-2.5 text-xs font-semibold text-cream hover:bg-walnut-btn-hover transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp Room Enquiry</span>
                    </a>

                    <a
                      href={HOTEL_INFO.phones[0].href}
                      className="inline-flex items-center gap-2 rounded-[5px] border border-ink/25 px-4 py-2.5 text-xs font-semibold text-ink hover:bg-sand/70 transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Call {HOTEL_INFO.phones[0].display}</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Verified Amenities Directory */}
        <section
          aria-labelledby="verified-amenities-heading"
          className="rounded-[6px] border border-ink/14 bg-paper p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2
              id="verified-amenities-heading"
              className="font-editorial text-3xl font-medium text-ink"
            >
              Verified Hotel Amenities &amp; Guest Services
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Available across stays at Five Arrowz Hotel, Mumbai.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {AMENITY_GROUPS.map((group) => (
              <div key={group.id} className="space-y-3">
                <h3 className="font-editorial text-xl font-medium text-ink">
                  {group.title}
                </h3>
                <ul className="space-y-2 text-sm text-ink-muted">
                  {group.items.map((item) => (
                    <li key={item.label} className="flex items-baseline gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-bronze shrink-0 translate-y-[-2px]"
                      />
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Cross-Links for Topic Authority */}
        <section className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/14 pt-6 text-sm">
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/location"
              className="font-semibold text-walnut-btn hover:underline"
            >
              Location &amp; Metro Guide →
            </Link>
            <Link
              href="/hotel-near-mumbai-airport"
              className="font-semibold text-walnut-btn hover:underline"
            >
              Airport Stay Guide →
            </Link>
            <Link
              href="/faq"
              className="font-semibold text-walnut-btn hover:underline"
            >
              Guest FAQs →
            </Link>
          </div>
        </section>
      </div>
    </SubpageLayout>
  );
}
