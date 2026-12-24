import Image from "next/image";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { HOTEL_INFO } from "@/lib/hotel-data";

export function LocationSection() {
  return (
    <section
      id="contact"
      aria-labelledby="location-heading"
      className="relative bg-ivory text-ink overflow-hidden"
    >
      <div id="location" className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Full-Bleed Golden-Hour Mumbai Airport Visual Fading Smoothly Into Warm Cream */}
        <div className="relative lg:col-span-4 min-h-[240px] sm:min-h-[280px] lg:min-h-[300px]">
          <Image
            src="/assets/images/location-airport.webp"
            alt="Mumbai International Airport architectural canopy at golden hour representing Five Arrowz Hotel's convenient airport connectivity"
            fill
            sizes="(max-width: 1024px) 100vw, 35vw"
            className="object-cover object-left"
          />
          {/* Smooth right fade into warm ivory canvas on desktop & bottom fade on mobile */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(244,232,216,0) 45%, rgba(244,232,216,0.75) 82%, rgba(244,232,216,1) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(244,232,216,0) 55%, rgba(244,232,216,1) 100%)",
            }}
          />
        </div>

        {/* Center + Right: Location Heading, Verified Address/Phone/Email & View on Map CTA */}
        <div className="lg:col-span-8 mx-auto w-full max-w-[1000px] px-5 sm:px-8 lg:px-10 py-12 sm:py-14 lg:py-16 flex items-center">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-6 items-center w-full">
            {/* Heading */}
            <div className="md:col-span-5 space-y-2.5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-terracotta">
                Our Location
              </p>
              <h2
                id="location-heading"
                className="font-editorial text-3xl sm:text-4xl lg:text-[38px] font-normal leading-[1.12] tracking-[-0.015em] text-ink heading-balance"
              >
                Well Connected To The City, And The World.
              </h2>
            </div>

            {/* Verified Contact Details */}
            <div className="md:col-span-5 space-y-3.5 text-sm text-ink/90">
              <div className="flex items-start gap-3">
                <MapPin
                  className="h-4 w-4 shrink-0 mt-1 text-gold"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <address className="not-italic leading-relaxed">
                  {HOTEL_INFO.address}
                </address>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="h-4 w-4 shrink-0 mt-0.5 text-gold"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <div className="flex flex-wrap gap-x-2 gap-y-1">
                  {HOTEL_INFO.phones.map((phone, idx) => (
                    <span key={phone.raw} className="inline-flex items-center">
                      {idx > 0 && <span className="mr-2 text-taupe">/</span>}
                      <a
                        href={phone.href}
                        className="hover:text-terracotta transition-colors"
                      >
                        {phone.display}
                      </a>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="h-4 w-4 shrink-0 mt-0.5 text-gold"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <a
                  href={HOTEL_INFO.emailHref}
                  className="hover:text-terracotta transition-colors break-all"
                >
                  {HOTEL_INFO.email}
                </a>
              </div>
            </div>

            {/* View on Map CTA */}
            <div className="md:col-span-2 md:flex md:justify-end">
              <a
                href={HOTEL_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 border border-gold text-ink px-4 py-2.5 rounded-[5px] text-xs font-medium transition-colors duration-300 hover:bg-espresso hover:text-ivory hover:border-espresso whitespace-nowrap"
              >
                <span>View on Map</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={1.8}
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
