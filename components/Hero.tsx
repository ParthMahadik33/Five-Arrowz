"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { BookingButton } from "@/components/BookingButton";
import { AmenitiesStrip } from "@/components/AmenitiesStrip";
import { HOTEL_INFO } from "@/lib/hotel-data";

interface HeroProps {
  onOpenBooking: () => void;
}

export function Hero({ onOpenBooking }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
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
        .from(".hero-strip", { y: 16, opacity: 0, duration: 0.75 }, "-=0.45");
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
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#1A120C]"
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

        {/* Directional dark espresso gradient — strongest on the left for legibility, luminous over bed & sconce on the right */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, rgba(20, 13, 9, 0.94) 0%, rgba(26, 17, 11, 0.80) 32%, rgba(33, 23, 16, 0.38) 58%, rgba(33, 23, 16, 0.14) 100%)",
          }}
        />
        {/* Subtle top scrim for transparent navbar legibility */}
        <div
          className="absolute inset-x-0 top-0 h-36"
          style={{
            background:
              "linear-gradient(180deg, rgba(20, 13, 9, 0.72) 0%, rgba(20, 13, 9, 0) 100%)",
          }}
        />
        {/* Gentle bottom scrim anchoring the amenities strip */}
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              "linear-gradient(0deg, rgba(20, 13, 9, 0.88) 0%, rgba(20, 13, 9, 0.35) 55%, rgba(20, 13, 9, 0) 100%)",
          }}
        />
      </div>

      {/* Top spacer for fixed navbar */}
      <div className="h-24 sm:h-28 lg:h-32 shrink-0" aria-hidden="true" />

      {/* Left-aligned Hero Copy & Single Primary CTA */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-14 py-8 sm:py-10 lg:py-12 my-auto">
        <div className="max-w-[640px]">
          <p className="hero-eyebrow text-xs sm:text-[13px] lg:text-[14px] font-medium uppercase tracking-[0.36em] text-[#F6F0E6]/92 mb-4 sm:mb-5 lg:mb-6">
            {HOTEL_INFO.heroEyebrow}
          </p>

          <h1 className="font-editorial font-normal leading-[0.95] tracking-[-0.015em] mb-6 sm:mb-7 lg:mb-8">
            <span className="hero-line-1 block italic text-[#D9AD56] text-[58px] sm:text-[76px] lg:text-[90px] xl:text-[102px] 2xl:text-[110px]">
              Five Arrowz
            </span>
            <span className="hero-line-2 block text-[#F6F0E6] text-[58px] sm:text-[76px] lg:text-[90px] xl:text-[102px] 2xl:text-[110px]">
              Hotel
            </span>
          </h1>

          <div
            className="hero-rule h-[2px] w-12 sm:w-14 bg-[#D9AD56] mb-6 sm:mb-7 lg:mb-8"
            aria-hidden="true"
          />

          <p className="hero-sub font-editorial italic text-[22px] sm:text-[26px] lg:text-[29px] xl:text-[32px] leading-[1.38] text-[#F6F0E6]/92 mb-8 sm:mb-10 lg:mb-11 max-w-[520px]">
            {HOTEL_INFO.heroSupportingLine1}
            <br />
            {HOTEL_INFO.heroSupportingLine2}
          </p>

          <div className="hero-cta">
            <BookingButton onClick={onOpenBooking} />
          </div>
        </div>
      </div>

      {/* Bottom Amenities Strip */}
      <div className="relative z-10 w-full mt-4 sm:mt-6">
        <AmenitiesStrip />
      </div>
    </section>
  );
}
