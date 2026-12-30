import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Mail,
  MapPin,
  Phone,
  Plane,
  TrainFront,
} from "lucide-react";
import { SubpageLayout } from "@/components/SubpageLayout";
import { HOTEL_INFO, NEARBY_CONNECTIVITY } from "@/lib/hotel-data";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Location, Airport & Metro Guide | Five Arrowz Hotel, Sakinaka Mumbai",
  description:
    "Directions, full address, and connectivity guide for Five Arrowz Hotel on Andheri-Kurla Road, Sakinaka, Close to International Airport, Mumbai — near BKC, Juhu Beach, Marol Metro, Aqua Line (Airport Metro) & Sakinaka Metro Line.",
  alternates: { canonical: "/location" },
  openGraph: {
    title: "Location & Metro Connectivity — Five Arrowz Hotel, Mumbai",
    description:
      "Located on Andheri-Kurla Road, Close to International Airport, Mumbai-72, with convenient access to BKC, Juhu Beach, and Mumbai Metro lines.",
    url: "/location",
    images: [
      {
        url: "/assets/images/location-airport.webp",
        width: 1280,
        height: 853,
        alt: "Mumbai International Airport near Five Arrowz Hotel, Andheri-Kurla Road",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Location & Metro Connectivity — Five Arrowz Hotel, Mumbai",
    description:
      "Full address and directions for Five Arrowz Hotel on Andheri-Kurla Road, Sakinaka, close to Mumbai International Airport.",
    images: ["/assets/images/location-airport.webp"],
  },
};

export default function LocationGuidePage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Location & Metro", path: "/location" },
  ]);

  return (
    <SubpageLayout
      activePath="/location"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Location & Metro Guide" },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="space-y-12 sm:space-y-14">
        <header className="max-w-3xl space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-bronze">
            Directions &amp; Neighbourhood Connectivity
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-ink heading-balance">
            Five Arrowz Hotel Location, Airport &amp; Metro Access
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed body-pretty">
            Five Arrowz Hotel is located at{" "}
            <strong className="font-semibold text-ink">
              {HOTEL_INFO.address}
            </strong>
            . Positioned on Andheri-Kurla Road, it connects flight passengers,
            business visitors, and city travellers directly to Mumbai
            International Airport, BKC, Juhu Beach, and three key
            Mumbai Metro corridors.
          </p>
        </header>

        {/* Address & Airport Photo Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-[6px] border border-ink/14 bg-paper overflow-hidden">
          <div className="relative lg:col-span-5 min-h-[260px]">
            <Image
              src="/assets/images/location-airport.webp"
              alt="Mumbai International Airport canopy at sunset near Five Arrowz Hotel"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
            <h2 className="font-editorial text-3xl font-medium text-ink">
              Verified Address &amp; 24-Hours Desk Contact
            </h2>

            <div className="space-y-3.5 text-sm text-ink">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-bronze shrink-0 mt-1" strokeWidth={2} />
                <address className="not-italic leading-relaxed font-medium">
                  {HOTEL_INFO.address}
                </address>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-bronze shrink-0 mt-1" strokeWidth={2} />
                <div className="flex flex-wrap gap-x-3 gap-y-1 font-medium">
                  {HOTEL_INFO.phones.map((p) => (
                    <a
                      key={p.raw}
                      href={p.href}
                      className="hover:text-walnut-btn transition-colors"
                    >
                      {p.display}
                    </a>
                  ))}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-bronze shrink-0 mt-1" strokeWidth={2} />
                <a
                  href={HOTEL_INFO.emailHref}
                  className="font-medium hover:text-walnut-btn transition-colors"
                >
                  {HOTEL_INFO.email}
                </a>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap gap-3">
              <a
                href={HOTEL_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[5px] bg-walnut-btn px-5 py-2.5 text-xs font-semibold text-cream hover:bg-walnut-btn-hover transition-colors"
              >
                <span>Open in Google Maps</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/rooms"
                className="inline-flex items-center gap-2 rounded-[5px] border border-ink/25 px-5 py-2.5 text-xs font-semibold text-ink hover:bg-sand/70 transition-colors"
              >
                <span>View Rooms &amp; Tariffs</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Connectivity Cards (Landmarks + Metro + Airport Transfer) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-[6px] border border-ink/14 bg-paper p-6 space-y-3">
            <Compass className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Nearby Landmarks
            </h2>
            <ul className="space-y-2 text-sm text-ink-muted">
              {NEARBY_CONNECTIVITY.landmarks.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-bronze shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[6px] border border-ink/14 bg-paper p-6 space-y-3">
            <TrainFront className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Metro Connectivity
            </h2>
            <ul className="space-y-2 text-sm text-ink-muted">
              {NEARBY_CONNECTIVITY.metro.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-bronze shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[6px] border border-ink/14 bg-paper p-6 space-y-3">
            <Plane className="h-5 w-5 text-bronze" strokeWidth={1.9} />
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Airport &amp; Travel Desk
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Airport pickup and drop / airport transfer assistance, travel
              assistance, ticketing services, and luggage storage are available
              through our 24-hours front desk.
            </p>
          </div>
        </section>

        {/* Dedicated Corridor Landing Guides */}
        <section
          aria-labelledby="corridor-guides-heading"
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <h2 id="corridor-guides-heading" className="sr-only">
            Nearby Area Stay Guides
          </h2>
          <Link
            href="/hotel-near-mumbai-airport"
            className="group rounded-[6px] border border-ink/14 bg-paper p-6 hover:border-walnut-btn transition-colors space-y-2"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-bronze">
              Transit &amp; Flight Stays
            </p>
            <h3 className="font-editorial text-2xl font-medium text-ink group-hover:text-walnut-btn">
              Hotel Near Mumbai International Airport →
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              Airport transfer assistance, 24-hours front desk, and verified room
              tariffs on Andheri-Kurla Road.
            </p>
          </Link>

          <Link
            href="/hotel-near-bkc"
            className="group rounded-[6px] border border-ink/14 bg-paper p-6 hover:border-walnut-btn transition-colors space-y-2"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-bronze">
              Business &amp; Leisure Access
            </p>
            <h3 className="font-editorial text-2xl font-medium text-ink group-hover:text-walnut-btn">
              Hotel Near BKC &amp; Juhu Beach →
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              Convenient stay for BKC corporate visits, Juhu Beach outings, and
              Metro commuting.
            </p>
          </Link>
        </section>
      </div>
    </SubpageLayout>
  );
}
