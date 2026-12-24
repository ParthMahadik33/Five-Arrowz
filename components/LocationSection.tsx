"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { HOTEL_INFO } from "@/lib/hotel-data";

gsap.registerPlugin(ScrollTrigger);

export function LocationSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".location-reveal", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="location"
      ref={sectionRef}
      aria-labelledby="location-heading"
      className="bg-[#1A120C] border-t border-[#F6F0E6]/8 py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Verified Address & Airport Proximity Copy */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <p className="location-reveal text-xs uppercase tracking-[0.3em] text-[#D9AD56]">
                Location &amp; Connectivity
              </p>
              <h2
                id="location-heading"
                className="location-reveal font-editorial text-4xl sm:text-5xl lg:text-[52px] font-normal leading-[1.08] text-[#F6F0E6] heading-balance"
              >
                Conveniently Positioned{" "}
                <span className="italic text-[#E9C77D]">
                  Close to International Airport
                </span>
              </h2>
              <p className="location-reveal text-sm sm:text-[15px] leading-[1.85] text-[#A99A8A] body-pretty">
                Located along Andheri-Kurla Road at Safed Pool in Sakinaka,
                Five Arrowz Hotel offers practical access for air travellers and
                visitors to Mumbai&apos;s commercial corridor, complemented by
                hotel airport transfer assistance.
              </p>
            </div>

            <div className="location-reveal space-y-6 border-t border-[#F6F0E6]/12 pt-7">
              <div className="flex items-start gap-3.5">
                <MapPin
                  className="h-5 w-5 shrink-0 mt-0.5 text-[#D9AD56]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#A99A8A] mb-1.5">
                    Hotel Address
                  </p>
                  <address className="not-italic text-sm sm:text-[15px] text-[#F6F0E6]/92 leading-relaxed">
                    {HOTEL_INFO.address}
                  </address>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone
                  className="h-5 w-5 shrink-0 mt-0.5 text-[#D9AD56]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#A99A8A] mb-1.5">
                    Telephone
                  </p>
                  <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm sm:text-[15px]">
                    {HOTEL_INFO.phones.map((phone) => (
                      <a
                        key={phone.raw}
                        href={phone.href}
                        className="text-[#F6F0E6]/92 hover:text-[#E9C77D] transition-colors"
                      >
                        {phone.display}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail
                  className="h-5 w-5 shrink-0 mt-0.5 text-[#D9AD56]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#A99A8A] mb-1.5">
                    Email
                  </p>
                  <a
                    href={HOTEL_INFO.emailHref}
                    className="text-sm sm:text-[15px] text-[#F6F0E6]/92 hover:text-[#E9C77D] transition-colors"
                  >
                    {HOTEL_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="location-reveal pt-1">
              <a
                href={HOTEL_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 border-b border-[#D9AD56]/75 pb-1.5 text-xs font-medium uppercase tracking-[0.22em] text-[#E9C77D] transition-colors duration-300 hover:text-[#F6F0E6] hover:border-[#F6F0E6]"
              >
                <span>Open Directions in Google Maps</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          {/* Harmonized Dark Map Embed */}
          <div className="lg:col-span-7 location-reveal">
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#211710] border border-[#F6F0E6]/10">
              <iframe
                title="Five Arrowz Hotel Sakinaka Mumbai Map Location"
                src={HOTEL_INFO.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0 grayscale-[0.8] invert-[0.88] contrast-[0.9] sepia-[0.25] transition-all duration-700 hover:grayscale-[0.4] hover:invert-[0.85]"
              />
            </div>
            <p className="mt-3 text-xs text-[#A99A8A]/85">
              Map pin displays the Safed Pool, Andheri-Kurla Road locality in
              Sakinaka, Mumbai. Please call reception if you require arrival
              guidance or airport pickup coordination.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
