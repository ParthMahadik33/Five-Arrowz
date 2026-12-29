"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { GALLERY_ITEMS, type RoomCategory } from "@/lib/hotel-data";

gsap.registerPlugin(ScrollTrigger);

interface GallerySectionProps {
  selectedRoom: RoomCategory;
}

export function GallerySection({ selectedRoom }: GallerySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const lightboxTouchStartX = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Shared-element link: Lead gallery photograph reflects the visitor's selected room
  const items = useMemo(() => {
    const sharedLead = {
      id: `shared-${selectedRoom.id}`,
      src: selectedRoom.image,
      alt: selectedRoom.imageAlt,
      caption: `${selectedRoom.name} Interior`,
      detail: "Selected Room Preview",
      isConceptual: true,
    };
    return [sharedLead, ...GALLERY_ITEMS.slice(1)];
  }, [selectedRoom]);

  const featuredStrip = items.slice(0, 4);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);
  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);
  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % items.length
    );
  }, [items.length]);

  const handleLightboxTouchStart = (e: React.TouchEvent) => {
    lightboxTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleLightboxTouchEnd = (e: React.TouchEvent) => {
    if (lightboxTouchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? lightboxTouchStartX.current;
    const deltaX = endX - lightboxTouchStartX.current;
    lightboxTouchStartX.current = null;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) showNext();
    else showPrev();
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  // 3b. ROOMS TO GALLERY — SHARED ELEMENT ARRIVAL (Responsive scrubbed scale + position glide)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(min-width: 1024px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 95%",
            end: "top 32%",
            scrub: 0.7,
          },
        });

        tl.fromTo(
          ".gallery-shared-lead",
          {
            y: -36,
            scale: 1.07,
            clipPath: "inset(6% 0% 0% 0% round 4px)",
          },
          {
            y: 0,
            scale: 1,
            clipPath: "inset(0% 0% 0% 0% round 4px)",
            ease: "none",
          },
          0
        ).fromTo(
          ".gallery-companion-frame",
          {
            y: 22,
            opacity: 0.72,
          },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            ease: "none",
          },
          0.08
        );
      });

      mm.add("(max-width: 1023px)", () => {
        const tlMobile = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 95%",
            end: "top 40%",
            scrub: 0.55,
          },
        });

        tlMobile
          .fromTo(
            ".gallery-shared-lead",
            {
              y: -14,
              scale: 1.03,
            },
            {
              y: 0,
              scale: 1,
              ease: "none",
            },
            0
          )
          .fromTo(
            ".gallery-companion-frame",
            {
              y: 14,
              opacity: 0.8,
            },
            {
              y: 0,
              opacity: 1,
              stagger: 0.06,
              ease: "none",
            },
            0.06
          );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      aria-labelledby="gallery-heading"
      className="bg-sand text-ink py-12 sm:py-16 lg:py-18 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 lg:gap-6 items-center">
          {/* Left: Heading & Bold Dark-Outlined Circular Arrow */}
          <div className="lg:col-span-2 flex items-end justify-between lg:block lg:space-y-3.5">
            <div className="space-y-1.5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
                Gallery
              </p>
              <h2
                id="gallery-heading"
                className="font-editorial text-[34px] sm:text-[40px] font-medium leading-[1.08] text-ink"
              >
                A Closer
                <br className="hidden lg:inline" />{" "}
                Look
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              aria-label="Open full photo gallery"
              className="group inline-flex h-11 w-11 lg:h-10 lg:w-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink text-ink transition-colors duration-250 hover:bg-walnut-btn hover:text-cream hover:border-walnut-btn cursor-pointer"
            >
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </button>
          </div>

          {/* Right: Four Horizontally Arranged Photographs (Lead frame linked to Selected Room) */}
          <div className="lg:col-span-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {featuredStrip.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Inspect ${item.caption} in full screen`}
                className={`group relative aspect-[4/3] w-full overflow-hidden rounded-[4px] bg-mist cursor-pointer text-left will-change-transform ${
                  idx === 0 ? "gallery-shared-lead" : "gallery-companion-frame"
                }`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 22vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Screen Gallery Lightbox (Touch-Swipe Enabled) */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={items[activeIndex].caption}
          data-lenis-prevent
          onTouchStart={handleLightboxTouchStart}
          onTouchEnd={handleLightboxTouchEnd}
          className="fixed inset-0 z-50 bg-walnut-deep/95 backdrop-blur-sm flex flex-col justify-between px-4 sm:px-10 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ivory-text"
          onClick={closeLightbox}
        >
          <div
            className="flex items-center justify-between text-xs font-semibold tracking-[0.14em] text-taupe-light"
            onClick={(e) => e.stopPropagation()}
          >
            <span>
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close gallery"
              className="inline-flex h-11 min-w-11 px-2 items-center justify-center gap-2 text-ivory-text hover:text-cream transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">Close</span>
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>

          <div
            className="relative mx-auto my-3 w-full max-w-5xl aspect-[4/3] max-h-[68dvh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={items[activeIndex].src}
              alt={items[activeIndex].alt}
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
            <div className="min-w-0">
              <p className="font-editorial text-lg sm:text-2xl text-ivory-text truncate">
                {items[activeIndex].caption}
              </p>
              <p className="text-xs text-taupe-light mt-0.5">
                {items[activeIndex].detail}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory-text/40 text-ivory-text transition-colors hover:bg-paper hover:text-ink cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory-text/40 text-ivory-text transition-colors hover:bg-paper hover:text-ink cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
