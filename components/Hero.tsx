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
        defaults: { ease: "power3.out", duration: 0.8 },
      });

      tl.from(".hero-eyebrow", { y: 14, opacity: 0, duration: 0.6 })
        .from(".hero-line-1", { y: 22, opacity: 0 }, "-=0.4")
        .from(".hero-line-2", { y: 22, opacity: 0 }, "-=0.6")
        .from(".hero-sub", { y: 16, opacity: 0, duration: 0.7 }, "-=0.45")
        .from(
          ".hero-booking-bar",
          { y: 18, opacity: 0, duration: 0.75 },
          "-=0.45"
        );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative w-full bg-espresso pt-24 sm:pt-28 lg:pt-32"
    >
      {/* Full-bleed Static Photorealistic Hotel Bedroom Photograph */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <Image
          src="/assets/images/hero-bedroom.webp"
          alt="Five Arrowz Hotel Mumbai guest bedroom featuring charcoal upholstered headboard, warm walnut wood panelling, crisp white bedding, dark brown cushions, and warm ambient lighting"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] sm:object-[66%_center] lg:object-center"
        />

        {/* Directional dark espresso gradient — strongest on the left for clear text contrast while keeping the right bed luminous */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(92deg, rgba(29, 15, 9, 0.90) 0%, rgba(41, 22, 14, 0.70) 36%, rgba(41, 22, 14, 0.24) 64%, rgba(41, 22, 14, 0.08) 100%)",
          }}
        />
        {/* Subtle top scrim for transparent navbar legibility */}
        <div
          className="absolute inset-x-0 top-0 h-36"
          style={{
            background:
              "linear-gradient(180deg, rgba(29, 15, 9, 0.74) 0%, rgba(29, 15, 9, 0) 100%)",
          }}
        />
        {/* Gentle bottom scrim behind overlapping booking bar */}
        <div
          className="absolute inset-x-0 bottom-0 h-32"
          style={{
            background:
              "linear-gradient(0deg, rgba(29, 15, 9, 0.52) 0%, rgba(29, 15, 9, 0) 100%)",
          }}
        />
      </div>

      {/* Left-aligned Editorial Hero Copy */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 pt-10 sm:pt-14 lg:pt-20 pb-16 sm:pb-20 lg:pb-28">
        <div className="max-w-[540px]">
          <p className="hero-eyebrow font-sans text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-ivory/85 mb-4">
            {HOTEL_INFO.heroEyebrow}
          </p>

          <h1 className="font-editorial font-normal leading-[1.02] tracking-[-0.02em] mb-6">
            <span className="hero-line-1 block text-gold-pale text-[50px] sm:text-[66px] lg:text-[78px] xl:text-[84px]">
              Five Arrowz
            </span>
            <span className="hero-line-2 block text-ivory text-[50px] sm:text-[66px] lg:text-[78px] xl:text-[84px]">
              Hotel
            </span>
          </h1>

          <div
            aria-hidden="true"
            className="h-px w-16 bg-ivory/35 mb-5"
          />

          <p className="hero-sub font-sans text-[15px] sm:text-[17px] leading-[1.6] text-ivory/90 max-w-[380px]">
            {HOTEL_INFO.heroSupportingLine1}
            <br />
            {HOTEL_INFO.heroSupportingLine2}
          </p>
        </div>
      </div>

      {/* Prominent Horizontal Booking Bar — Positioned Across the Hero Bottom Edge Overlapping the Cream Section Below */}
      <div className="relative z-20 mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 translate-y-1/2 -mt-16 sm:-mt-14 lg:-mt-10">
        <HeroBookingBar onCheckAvailability={onCheckAvailability} />
      </div>
    </section>
  );
}
