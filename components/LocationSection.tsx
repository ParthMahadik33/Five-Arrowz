import Image from "next/image";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { HOTEL_INFO } from "@/lib/hotel-data";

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
        <div className="relative lg:col-span-4 min-h-[240px] sm:min-h-[280px] lg:min-h-[290px]">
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
        </div>

        {/* Center + Right: Location Heading, Crisp Dark Symbols, Verified Details & View on Map CTA */}
        <div className="lg:col-span-8 mx-auto w-full max-w-[1000px] px-5 sm:px-8 lg:px-10 py-12 sm:py-14 lg:py-16 flex items-center">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-6 items-center w-full">
            <div className="md:col-span-5 space-y-2.5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
                Our Location
              </p>
              <h2
                id="location-heading"
                className="font-editorial text-3xl sm:text-4xl lg:text-[38px] font-medium leading-[1.12] tracking-[-0.015em] text-ink heading-balance"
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
                        className="hover:text-walnut-btn transition-colors"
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
                  className="hover:text-walnut-btn transition-colors break-all"
                >
                  {HOTEL_INFO.email}
                </a>
              </div>
            </div>

            <div className="md:col-span-2 md:flex md:justify-end">
              <a
                href={HOTEL_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 border-[1.5px] border-ink/60 text-ink px-4 py-2.5 rounded-[5px] text-xs font-semibold transition-colors duration-250 hover:bg-walnut-btn hover:text-cream hover:border-walnut-btn whitespace-nowrap"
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
        </div>
      </div>
    </section>
  );
}
