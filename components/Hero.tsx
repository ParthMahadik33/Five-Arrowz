"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroBookingBar } from "@/components/HeroBookingBar";
import { HeroVideoSequence } from "@/components/HeroVideoSequence";
import { HOTEL_INFO } from "@/lib/hotel-data";
import type { BookingDraft } from "@/lib/validations";

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  onCheckAvailability: (draft: BookingDraft) => void;
  revealed?: boolean;
  preloadVideo?: boolean;
}

export function Hero({
  onCheckAvailability,
  revealed = true,
  preloadVideo = true,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const hasPlayedRevealRef = useRef(false);

  // Staggered Stage 2 homepage reveal triggered when Stage 1 intro fades out
  useEffect(() => {
    if (!revealed || hasPlayedRevealRef.current) return;
    hasPlayedRevealRef.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.75 },
      });

      intro
        .from(".hero-eyebrow", { y: 12, opacity: 0, duration: 0.55 })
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
  }, [revealed]);

  // 1. HERO TO EXPERIENCE — FULLSCREEN TAKEOVER (Scrubbed, non-pinning)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(min-width: 1024px)", () => {
        const takeover = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.7,
          },
        });

        takeover
          .to(
            ".hero-photo-stage",
            {
              scale: 1.14,
              xPercent: -7,
              ease: "none",
            },
            0
          )
          .to(
            ".hero-mist-veil",
            {
              opacity: 0.28,
              ease: "none",
            },
            0
          )
          .to(
            ".hero-copy-block",
            {
              y: -28,
              opacity: 0.15,
              ease: "none",
            },
            0
          )
          .fromTo(
            ".hero-cream-blend",
            { opacity: 0 },
            {
              opacity: 0.94,
              ease: "none",
            },
            0.25
          );
      });

      mm.add("(max-width: 1023px)", () => {
        const takeoverMobile = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.55,
          },
        });

        takeoverMobile
          .to(
            ".hero-photo-stage",
            {
              scale: 1.07,
              ease: "none",
            },
            0
          )
          .fromTo(
            ".hero-cream-blend",
            { opacity: 0 },
            {
              opacity: 0.78,
              ease: "none",
            },
            0.35
          );
      });
    }, heroRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative w-full bg-mist pt-22 sm:pt-26 lg:pt-28 pb-7 sm:pb-10 lg:pb-0"
    >
      {/* Balanced Hero Backdrop with Sequential Hotel Video & Scrubbed Takeover Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="hero-photo-stage relative h-full w-full lg:w-[73%] lg:ml-auto will-change-transform origin-[65%_center]">
          <HeroVideoSequence started={revealed} preloadFirst={preloadVideo} />
        </div>

        {/* Left warm cream feathering — recedes smoothly during fullscreen scroll takeover */}
        <div
          className="hero-mist-veil absolute inset-0 hidden lg:block will-change-[opacity]"
          style={{
            background:
              "linear-gradient(90deg, #F0E0D1 0%, #F0E0D1 25%, rgba(240, 224, 209, 0.88) 31%, rgba(240, 224, 209, 0.35) 39%, rgba(240, 224, 209, 0) 47%)",
          }}
        />
        {/* Mobile/tablet soft cream veil: keeps text crisp on top-left while revealing sunlit bedroom clearly */}
        <div
          className="hero-mist-veil absolute inset-0 lg:hidden will-change-[opacity]"
          style={{
            background:
              "linear-gradient(180deg, rgba(240, 224, 209, 0.88) 0%, rgba(240, 224, 209, 0.72) 38%, rgba(240, 224, 209, 0.36) 68%, rgba(250, 240, 230, 0.92) 100%)",
          }}
        />
        <div
          className="hero-mist-veil absolute inset-0 lg:hidden will-change-[opacity]"
          style={{
            background:
              "linear-gradient(90deg, rgba(240, 224, 209, 0.74) 0%, rgba(240, 224, 209, 0.32) 60%, rgba(240, 224, 209, 0) 100%)",
          }}
        />

        {/* Soft top cream veil strictly behind the transparent navbar */}
        <div
          className="absolute inset-x-0 top-0 h-24 sm:h-28"
          style={{
            background:
              "linear-gradient(180deg, rgba(243, 232, 221, 0.92) 0%, rgba(243, 232, 221, 0.50) 55%, rgba(243, 232, 221, 0) 100%)",
          }}
        />

        {/* Seamless warm cream dissolve into the Experience section as the photo expands */}
        <div
          className="hero-cream-blend pointer-events-none absolute inset-0 opacity-0 will-change-[opacity]"
          style={{
            background:
              "linear-gradient(180deg, rgba(250, 240, 230, 0.08) 0%, rgba(250, 240, 230, 0.55) 62%, #FAF0E6 100%)",
          }}
        />
      </div>

      {/* Left-aligned Hero Copy */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 pt-5 sm:pt-10 lg:pt-16 pb-10 sm:pb-14 lg:pb-28">
        <div className="hero-copy-block max-w-[440px] will-change-transform">
          <p className="hero-eyebrow font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-ink mb-2.5 sm:mb-3.5">
            {HOTEL_INFO.heroEyebrow}
          </p>

          <h1 className="font-hero-display font-medium leading-[1.04] tracking-[-0.015em] text-ink mb-4 sm:mb-5">
            <span className="hero-line-1 block text-[42px] sm:text-[60px] lg:text-[72px] xl:text-[78px]">
              Five Arrowz
            </span>
            <span className="hero-line-2 block text-[42px] sm:text-[60px] lg:text-[72px] xl:text-[78px]">
              Hotel
            </span>
          </h1>

          <div aria-hidden="true" className="h-[2px] w-11 bg-bronze mb-4 sm:mb-5" />

          <p className="hero-sub font-sans text-[14.5px] sm:text-[17px] font-medium leading-[1.56] text-ink max-w-[330px] sm:max-w-[360px]">
            {HOTEL_INFO.heroSupportingLine1}
            <br />
            {HOTEL_INFO.heroSupportingLine2}.
          </p>
        </div>
      </div>

      {/* Booking Bar — Natural Flow on Mobile/Tablet (zero overlap), Overlapping on Desktop */}
      <div className="relative z-20 mx-auto max-w-[1220px] px-4 sm:px-8 lg:px-12 lg:translate-y-1/2 lg:-mt-10">
        <HeroBookingBar onCheckAvailability={onCheckAvailability} />
      </div>
    </section>
  );
}
