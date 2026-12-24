"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { BookingButton } from "@/components/BookingButton";
import { HeroBookingBar } from "@/components/HeroBookingBar";
import { AmenitiesStrip } from "@/components/AmenitiesStrip";
import { HOTEL_INFO } from "@/lib/hotel-data";
import type { BookingDraft } from "@/lib/validations";

interface HeroProps {
  onOpenBooking: () => void;
  onCheckAvailability: (draft: BookingDraft) => void;
}

export function Hero({ onOpenBooking, onCheckAvailability }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const skipVideo = mq.matches || Boolean(conn?.saveData);
    setReducedMotion(skipVideo);

    if (!skipVideo) {
      setVideoSrc(
        window.innerWidth < 768
          ? "/assets/videos/hero-room-mobile.mp4"
          : "/assets/videos/hero-room.mp4"
      );
    }

    if (mq.matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.9 },
      });

      tl.from(".hero-eyebrow", { y: 18, opacity: 0, duration: 0.7 })
        .from(".hero-line-1", { y: 28, opacity: 0 }, "-=0.45")
        .from(".hero-line-2", { y: 28, opacity: 0 }, "-=0.65")
        .from(
          ".hero-rule",
          { scaleX: 0, transformOrigin: "left center", duration: 0.65 },
          "-=0.5"
        )
        .from(".hero-sub", { y: 18, opacity: 0, duration: 0.8 }, "-=0.45")
        .from(".hero-cta", { y: 16, opacity: 0, duration: 0.75 }, "-=0.5")
        .from(
          ".hero-booking-bar",
          { y: 20, opacity: 0, duration: 0.8 },
          "-=0.55"
        )
        .from(".hero-strip", { y: 14, opacity: 0, duration: 0.7 }, "-=0.5");
    }, heroRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoSrc || reducedMotion) return;
    v.play().catch(() => {
      // Autoplay blocked on strict low-power browsers — poster image stays seamlessly visible
    });
  }, [videoSrc, reducedMotion]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-x-clip bg-walnut-deep"
    >
      {/* Full-screen Hotel Room Video + Graceful Poster Fallback */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <Image
          src="/assets/posters/hero-poster.jpg"
          alt="Five Arrowz Hotel guest room interior with warm walnut panelling, upholstered headboard, and soft lighting"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[64%_center] sm:object-[58%_center] lg:object-[56%_center] scale-[1.01]"
        />

        {!reducedMotion && !videoFailed && videoSrc && (
          <video
            ref={videoRef}
            src={videoSrc}
            className={`absolute inset-0 h-full w-full object-cover object-[64%_center] sm:object-[58%_center] lg:object-[56%_center] transition-opacity duration-1000 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/assets/posters/hero-poster.jpg"
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
          />
        )}

        {/* Directional deep walnut gradient — strongest on the left for legibility, warm over bed & sconce on the right */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, rgba(36, 27, 21, 0.90) 0%, rgba(52, 40, 32, 0.72) 34%, rgba(52, 40, 32, 0.30) 60%, rgba(52, 40, 32, 0.10) 100%)",
          }}
        />
        {/* Subtle top scrim for transparent navbar legibility */}
        <div
          className="absolute inset-x-0 top-0 h-36"
          style={{
            background:
              "linear-gradient(180deg, rgba(36, 27, 21, 0.68) 0%, rgba(36, 27, 21, 0) 100%)",
          }}
        />
        {/* Gentle bottom scrim anchoring the booking bar & amenities strip */}
        <div
          className="absolute inset-x-0 bottom-0 h-56"
          style={{
            background:
              "linear-gradient(0deg, rgba(36, 27, 21, 0.88) 0%, rgba(36, 27, 21, 0.36) 58%, rgba(36, 27, 21, 0) 100%)",
          }}
        />
      </div>

      {/* Top spacer for fixed navbar */}
      <div className="h-24 sm:h-28 lg:h-28 shrink-0" aria-hidden="true" />

      {/* Left-aligned Hero Copy */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-14 pt-6 pb-6 sm:py-8 my-auto">
        <div className="max-w-[620px]">
          <p className="hero-eyebrow text-xs sm:text-[13px] font-medium uppercase tracking-[0.22em] text-ivory/88 mb-4 sm:mb-5">
            {HOTEL_INFO.heroEyebrow}
          </p>

          <h1 className="font-editorial font-normal leading-[0.98] tracking-[-0.02em] mb-5 sm:mb-6">
            <span className="hero-line-1 block italic text-brass-light text-[52px] sm:text-[68px] lg:text-[82px] xl:text-[92px] 2xl:text-[100px]">
              Five Arrowz
            </span>
            <span className="hero-line-2 block text-ivory text-[52px] sm:text-[68px] lg:text-[82px] xl:text-[92px] 2xl:text-[100px]">
              Hotel
            </span>
          </h1>

          <div
            className="hero-rule h-[1.5px] w-12 sm:w-14 bg-brass-light/90 mb-5 sm:mb-6"
            aria-hidden="true"
          />

          <p className="hero-sub font-editorial text-[20px] sm:text-[24px] lg:text-[26px] xl:text-[28px] leading-[1.38] text-ivory/90 mb-8 lg:mb-0 max-w-[500px]">
            {HOTEL_INFO.heroSupportingLine1}
            <br />
            {HOTEL_INFO.heroSupportingLine2}
          </p>

          {/* Mobile/Tablet Single Primary CTA (Desktop uses the integrated horizontal booking bar below) */}
          <div className="hero-cta lg:hidden">
            <BookingButton onClick={onOpenBooking} />
          </div>
        </div>
      </div>

      {/* Desktop Integrated Horizontal Editorial Booking Bar + Bottom Amenities Strip */}
      <div className="relative z-20 w-full mt-2 sm:mt-4">
        <div className="hidden lg:block mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14 mb-6">
          <HeroBookingBar onCheckAvailability={onCheckAvailability} />
        </div>
        <AmenitiesStrip />
      </div>
    </section>
  );
}
