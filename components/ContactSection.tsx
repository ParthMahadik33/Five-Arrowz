"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mail, Phone } from "lucide-react";
import { HOTEL_INFO } from "@/lib/hotel-data";
import { BookingForm } from "@/components/BookingForm";

gsap.registerPlugin(ScrollTrigger);

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".contact-reveal", {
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
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="bg-[#211710] border-t border-[#F6F0E6]/8 py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-start">
          {/* Editorial Lead & Direct Desk Info */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <p className="contact-reveal text-xs uppercase tracking-[0.3em] text-[#D9AD56]">
                Reservations &amp; Enquiries
              </p>
              <h2
                id="contact-heading"
                className="contact-reveal font-editorial text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.06] text-[#F6F0E6] heading-balance"
              >
                Plan Your Stay with{" "}
                <span className="italic text-[#E9C77D]">Five Arrowz</span>
              </h2>
              <p className="contact-reveal text-sm sm:text-[15px] leading-[1.85] text-[#A99A8A] body-pretty">
                Contact us for room enquiries, availability, airport transfer
                coordination, and current tariff details. Our 24-hour front desk
                assists every request personally.
              </p>
            </div>

            <div className="contact-reveal space-y-5 border-t border-[#F6F0E6]/12 pt-7">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#A99A8A] mb-2">
                  Speak with Reception
                </p>
                <div className="flex flex-col gap-2">
                  {HOTEL_INFO.phones.map((phone) => (
                    <a
                      key={phone.raw}
                      href={phone.href}
                      className="inline-flex items-center gap-3 font-editorial text-2xl text-[#F6F0E6] transition-colors duration-300 hover:text-[#E9C77D]"
                    >
                      <Phone
                        className="h-4 w-4 text-[#D9AD56]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      {phone.display}
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#A99A8A] mb-2">
                  Email Reservations
                </p>
                <a
                  href={HOTEL_INFO.emailHref}
                  className="inline-flex items-center gap-3 text-sm sm:text-base text-[#F6F0E6]/92 transition-colors duration-300 hover:text-[#E9C77D]"
                >
                  <Mail
                    className="h-4 w-4 text-[#D9AD56]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  {HOTEL_INFO.email}
                </a>
              </div>
            </div>
          </div>

          {/* Unboxed Hairline Booking Enquiry Form */}
          <div className="lg:col-span-7 contact-reveal">
            <BookingForm idPrefix="section-enquiry" />
          </div>
        </div>
      </div>
    </section>
  );
}
