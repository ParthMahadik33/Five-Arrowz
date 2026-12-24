"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, Expand, Play, X } from "lucide-react";
import { GALLERY_ITEMS } from "@/lib/hotel-data";

gsap.registerPlugin(ScrollTrigger);

export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const closeAll = useCallback(() => {
    setActiveIndex(null);
    setVideoOpen(false);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % GALLERY_ITEMS.length
    );
  }, []);

  useEffect(() => {
    if (activeIndex === null && !videoOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
      if (activeIndex !== null) {
        if (e.key === "ArrowLeft") showPrev();
        if (e.key === "ArrowRight") showNext();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [activeIndex, videoOpen, closeAll, showPrev, showNext]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".gallery-figure", {
        y: 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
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
      id="gallery"
      ref={sectionRef}
      aria-labelledby="gallery-heading"
      className="bg-[#211710] border-t border-[#F6F0E6]/8 py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        {/* Header with optional room reel trigger */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 sm:mb-20">
          <div className="max-w-xl space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-[#D9AD56]">
              Visual Impressions
            </p>
            <h2
              id="gallery-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.06] text-[#F6F0E6] heading-balance"
            >
              Inside <span className="italic text-[#E9C77D]">Five Arrowz</span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <p className="text-sm text-[#A99A8A] max-w-sm leading-relaxed">
              Curated perspectives captured from our hotel room walkthrough.
              Select any image to inspect closely.
            </p>
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="inline-flex items-center gap-2.5 self-start sm:self-auto border-b border-[#D9AD56]/70 pb-1 text-xs font-medium uppercase tracking-[0.2em] text-[#E9C77D] transition-colors duration-300 hover:text-[#F6F0E6] hover:border-[#F6F0E6] cursor-pointer shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Watch Room Film
            </button>
          </div>
        </div>

        {/* Organic Asymmetric Editorial Flow — alternating proportions, unboxed */}
        <div className="space-y-12 sm:space-y-16">
          {/* Row 1: 7 / 5 asymmetric pairing */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7 gallery-figure">
              <GalleryFigure
                item={GALLERY_ITEMS[0]}
                aspectClass="aspect-[16/10]"
                onOpen={() => setActiveIndex(0)}
              />
            </div>
            <div className="lg:col-span-5 gallery-figure">
              <GalleryFigure
                item={GALLERY_ITEMS[2]}
                aspectClass="aspect-[4/3]"
                onOpen={() => setActiveIndex(2)}
              />
            </div>
          </div>

          {/* Row 2: 5 / 7 asymmetric pairing */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 gallery-figure">
              <GalleryFigure
                item={GALLERY_ITEMS[3]}
                aspectClass="aspect-[4/3]"
                onOpen={() => setActiveIndex(3)}
              />
            </div>
            <div className="lg:col-span-7 gallery-figure">
              <GalleryFigure
                item={GALLERY_ITEMS[1]}
                aspectClass="aspect-[16/10]"
                onOpen={() => setActiveIndex(1)}
              />
            </div>
          </div>

          {/* Row 3: 6 / 6 serene closing pair */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <div className="gallery-figure">
              <GalleryFigure
                item={GALLERY_ITEMS[4]}
                aspectClass="aspect-[16/10]"
                onOpen={() => setActiveIndex(4)}
              />
            </div>
            <div className="gallery-figure">
              <GalleryFigure
                item={GALLERY_ITEMS[5]}
                aspectClass="aspect-[16/10]"
                onOpen={() => setActiveIndex(5)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Image Lightbox */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={GALLERY_ITEMS[activeIndex].caption}
          className="fixed inset-0 z-50 bg-[#120C08]/95 backdrop-blur-md flex flex-col justify-between p-5 sm:p-10"
          onClick={closeAll}
        >
          <div
            className="flex items-center justify-between text-xs uppercase tracking-[0.24em] text-[#A99A8A]"
            onClick={(e) => e.stopPropagation()}
          >
            <span>
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(GALLERY_ITEMS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={closeAll}
              aria-label="Close lightbox"
              className="inline-flex items-center gap-2 text-[#F6F0E6] hover:text-[#D9AD56] transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">Close</span>
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div
            className="relative mx-auto my-4 w-full max-w-5xl aspect-[16/10] max-h-[72svh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={GALLERY_ITEMS[activeIndex].src}
              alt={GALLERY_ITEMS[activeIndex].alt}
              fill
              sizes="95vw"
              className="object-contain"
              priority
            />
          </div>

          <div
            className="flex items-center justify-between gap-4 max-w-5xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="font-editorial text-xl sm:text-2xl text-[#F6F0E6]">
                {GALLERY_ITEMS[activeIndex].caption}
              </p>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D9AD56]/80 mt-0.5">
                {GALLERY_ITEMS[activeIndex].detail}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#F6F0E6]/20 text-[#F6F0E6] transition-colors hover:border-[#D9AD56] hover:text-[#D9AD56] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#F6F0E6]/20 text-[#F6F0E6] transition-colors hover:border-[#D9AD56] hover:text-[#D9AD56] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Room Walkthrough Film Lightbox */}
      {videoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Five Arrowz Hotel Room Walkthrough Film"
          className="fixed inset-0 z-50 bg-[#120C08]/95 backdrop-blur-md flex flex-col items-center justify-center p-5 sm:p-10"
          onClick={closeAll}
        >
          <div
            className="w-full max-w-5xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-editorial text-2xl text-[#F6F0E6]">
                Guest Room Walkthrough
              </p>
              <button
                type="button"
                onClick={closeAll}
                aria-label="Close room film"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#F6F0E6] hover:text-[#D9AD56] transition-colors cursor-pointer"
              >
                <span>Close</span>
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <video
              controls
              autoPlay
              loop
              muted
              playsInline
              poster="/assets/images/hero-poster.jpg"
              className="w-full aspect-video bg-[#17100B] object-cover"
            >
              <source src="/assets/video/hero-room.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      )}
    </section>
  );
}

function GalleryFigure({
  item,
  aspectClass,
  onOpen,
}: {
  item: (typeof GALLERY_ITEMS)[number];
  aspectClass: string;
  onOpen: () => void;
}) {
  return (
    <figure className="space-y-3">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${item.caption} in full screen`}
        className={`group relative block w-full ${aspectClass} overflow-hidden bg-[#17100B] cursor-pointer text-left`}
      >
        <Image
          src={item.src}
          alt={item.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
        />
        <span className="absolute right-4 bottom-4 inline-flex h-9 w-9 items-center justify-center bg-[#17100B]/70 text-[#F6F0E6] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <Expand className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </span>
      </button>
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="font-editorial text-xl text-[#F6F0E6]/92">
          {item.caption}
        </span>
        <span className="text-[11px] uppercase tracking-[0.2em] text-[#A99A8A]">
          {item.detail}
        </span>
      </figcaption>
    </figure>
  );
}
