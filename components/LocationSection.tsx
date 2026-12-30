import Image from "next/image";
import {
  ArrowRight,
  Compass,
  Mail,
  MapPin,
  Phone,
  TrainFront,
} from "lucide-react";
import { HOTEL_INFO, NEARBY_CONNECTIVITY } from "@/lib/hotel-data";

export function LocationSection() {
  return (
    <section
      id="contact"
      aria-labelledby="location-heading"
      className="relative bg-cream text-ink overflow-hidden"
    >
      <div
        id="location"
        className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
      >
        {/* Left: Mumbai Airport Sunset Photograph Cleanly Framed Flush Left */}
        <div className="relative lg:col-span-4 aspect-[16/10] sm:aspect-[16/8] lg:aspect-auto lg:min-h-[340px]">
          <Image
            src="/assets/images/location-airport.webp"
            alt="Mumbai International Airport architectural canopy at sunset highlighting Five Arrowz Hotel's convenient airport connectivity"
            fill
            sizes="(max-width: 1024px) 100vw, 35vw"
            className="object-cover object-left"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(250,240,230,0) 70%, rgba(250,240,230,0.85) 95%, rgba(250,240,230,1) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-x-0 bottom-0 h-14"
            style={{
              background:
                "linear-gradient(180deg, rgba(250,240,230,0) 0%, rgba(250,240,230,1) 100%)",
            }}
          />
        </div>

        {/* Center + Right: Location Heading, Verified Details, Nearby Landmarks/Metro & View on Map CTA */}
        <div className="lg:col-span-8 mx-auto w-full max-w-[1000px] px-4 sm:px-8 lg:px-10 py-10 sm:py-14 lg:py-15 flex flex-col justify-center gap-7">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 lg:gap-6 items-center w-full">
            <div className="md:col-span-5 space-y-2.5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
                Our Location
              </p>
              <h2
                id="location-heading"
                className="font-editorial text-[32px] sm:text-4xl lg:text-[38px] font-medium leading-[1.12] tracking-[-0.015em] text-ink heading-balance"
              >
                Well Connected To The City, And The World.
              </h2>
            </div>

            <div className="md:col-span-5 space-y-3.5 text-sm font-medium text-ink">
              <div className="flex items-start gap-3">
                <MapPin
                  className="h-[18px] w-[18px] shrink-0 mt-0.5 text-ink"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                <address className="not-italic leading-relaxed">
                  {HOTEL_INFO.address}
                </address>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="h-[18px] w-[18px] shrink-0 mt-0.5 text-ink"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                <div className="flex flex-wrap gap-x-2 gap-y-1">
                  {HOTEL_INFO.phones.map((phone, idx) => (
                    <span key={phone.raw} className="inline-flex items-center">
                      {idx > 0 && <span className="mr-2 text-ink-muted">/</span>}
                      <a
                        href={phone.href}
                        data-analytics-placement="location_section"
                        className="py-0.5 hover:text-walnut-btn transition-colors"
                      >
                        {phone.display}
                      </a>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="h-[18px] w-[18px] shrink-0 mt-0.5 text-ink"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                <a
                  href={HOTEL_INFO.emailHref}
                  className="py-0.5 hover:text-walnut-btn transition-colors break-all"
                >
                  {HOTEL_INFO.email}
                </a>
              </div>
            </div>

            <div className="md:col-span-2 md:flex md:justify-end pt-1 md:pt-0">
              <a
                href={HOTEL_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 border-[1.5px] border-ink/60 text-ink px-5 sm:px-4 py-3 sm:py-2.5 rounded-[5px] text-xs font-semibold transition-colors duration-250 hover:bg-walnut-btn hover:text-cream hover:border-walnut-btn whitespace-nowrap"
              >
                <span>View on Map</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          {/* Subtle Editorial Connectivity Strip — Landmarks & Metro Lines */}
          <div className="border-t border-ink/14 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="flex items-start gap-2.5">
              <Compass
                className="h-4 w-4 shrink-0 mt-0.5 text-bronze"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <div>
                <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-muted mb-1">
                  Nearby Landmarks
                </p>
                <p className="font-sans text-xs sm:text-[13px] font-medium text-ink leading-relaxed">
                  {NEARBY_CONNECTIVITY.landmarks.join("  ·  ")}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:border-l sm:border-ink/14 sm:pl-6">
              <TrainFront
                className="h-4 w-4 shrink-0 mt-0.5 text-bronze"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <div>
                <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-muted mb-1">
                  Metro Connectivity
                </p>
                <p className="font-sans text-xs sm:text-[13px] font-medium text-ink leading-relaxed">
                  {NEARBY_CONNECTIVITY.metro.join("  ·  ")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
