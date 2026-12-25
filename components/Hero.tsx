"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { HeroBookingBar } from "@/components/HeroBookingBar";
import { HOTEL_INFO } from "@/lib/hotel-data";
import type { BookingDraft } from "@/lib/validations";

interface HeroProps {
  onCheckAvailability: (draft: BookingDraft) => void;
}

export function Hero({ onCheckAvailability }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.75 },
      });

      tl.from(".hero-eyebrow", { y: 12, opacity: 0, duration: 0.55 })
        .from(".hero-line-1", { y: 20, opacity: 0 }, "-=0.35")
        .from(".hero-line-2", { y: 20, opacity: 0 }, "-=0.55")
        .from(".hero-sub", { y: 14, opacity: 0, duration: 0.65 }, "-=0.4")
        .from(
          ".hero-booking-bar",
          { y: 16, opacity: 0, duration: 0.7 },
          "-=0.45"
        );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative w-full bg-mist pt-24 sm:pt-28 lg:pt-28"
    >
      {/* Balanced Hero Backdrop: ~30% Crisp Warm Cream-White Left + ~70% Sunlit Hotel Bedroom Right */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="relative h-full w-full lg:w-[73%] lg:ml-auto">
          <Image
            src="/assets/rooms/arrowz-royal-suite.webp"
            alt="Sunlit Five Arrowz Hotel guest bedroom with charcoal upholstered headboard, warm walnut panelling, crisp white linens, dark chocolate cushions, and seating corner"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 75vw"
            className="object-cover object-[56%_center] lg:object-[52%_center]"
          />
        </div>

        {/* Clean, focused cream-white feathering matching the reference: solid warm cream on the left 25%, smoothly revealing the full bed & armchair from 32% rightward */}
        <div
          className="absolute inset-0 hidden lg:block"
          style={{
            background:
              "linear-gradient(90deg, #F0E0D1 0%, #F0E0D1 25%, rgba(240, 224, 209, 0.88) 31%, rgba(240, 224, 209, 0.35) 39%, rgba(240, 224, 209, 0) 47%)",
          }}
        />
        {/* Mobile/tablet gentle left cream wash so dark text stays crisp on smaller viewports */}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(90deg, rgba(240, 224, 209, 0.94) 0%, rgba(240, 224, 209, 0.82) 55%, rgba(240, 224, 209, 0.35) 100%)",
          }}
        />
        {/* Soft top cream veil strictly behind the transparent navbar */}
        <div
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(180deg, rgba(243, 232, 221, 0.92) 0%, rgba(243, 232, 221, 0.50) 55%, rgba(243, 232, 221, 0) 100%)",
          }}
        />
      </div>

      {/* Left-aligned Hero Copy — Playfair Display Serif on "Five Arrowz Hotel" (Logo untouched) */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 pt-8 sm:pt-12 lg:pt-16 pb-16 sm:pb-20 lg:pb-28">
        <div className="max-w-[440px]">
          <p className="hero-eyebrow font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-ink mb-3.5">
            {HOTEL_INFO.heroEyebrow}
          </p>

          <h1 className="font-hero-display font-medium leading-[1.04] tracking-[-0.015em] text-ink mb-5">
            <span className="hero-line-1 block text-[48px] sm:text-[62px] lg:text-[72px] xl:text-[78px]">
              Five Arrowz
            </span>
            <span className="hero-line-2 block text-[48px] sm:text-[62px] lg:text-[72px] xl:text-[78px]">
              Hotel
            </span>
          </h1>

          <div
            aria-hidden="true"
            className="h-[2px] w-11 bg-bronze mb-5"
          />

          <p className="hero-sub font-sans text-[15px] sm:text-[17px] font-medium leading-[1.58] text-ink max-w-[360px]">
            {HOTEL_INFO.heroSupportingLine1}
            <br />
            {HOTEL_INFO.heroSupportingLine2}.
          </p>
        </div>
      </div>

      {/* Overlapping Cream Booking Bar Straddling the Hero Bottom Edge */}
      <div className="relative z-20 mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 translate-y-1/2 -mt-16 sm:-mt-14 lg:-mt-10">
        <HeroBookingBar onCheckAvailability={onCheckAvailability} />
      </div>
    </section>
  );
}
