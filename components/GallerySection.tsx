"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { GALLERY_ITEMS } from "@/lib/hotel-data";

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const featuredStrip = GALLERY_ITEMS.slice(0, 4);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);
  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  }, []);
  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % GALLERY_ITEMS.length
    );
  }, []);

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

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-sand text-ink py-14 sm:py-16 lg:py-18"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-6 items-center">
          {/* Left: Heading & Bold Dark-Outlined Circular Arrow */}
          <div className="lg:col-span-2 space-y-3.5">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
              Gallery
            </p>
            <h2
              id="gallery-heading"
              className="font-editorial text-4xl sm:text-[40px] font-medium leading-[1.08] text-ink"
            >
              A Closer
              <br />
              Look
            </h2>
            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              aria-label="Open full photo gallery"
              className="group inline-flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-ink text-ink transition-colors duration-250 hover:bg-walnut-btn hover:text-cream hover:border-walnut-btn cursor-pointer"
            >
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </button>
          </div>

          {/* Right: Four Horizontally Arranged Photographs */}
          <div className="lg:col-span-10 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {featuredStrip.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Inspect ${item.caption} in full screen`}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-[4px] bg-mist cursor-pointer text-left"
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

      {/* Full-Screen Gallery Lightbox */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={GALLERY_ITEMS[activeIndex].caption}
          className="fixed inset-0 z-50 bg-walnut-deep/95 backdrop-blur-sm flex flex-col justify-between p-5 sm:p-10 text-ivory-text"
          onClick={closeLightbox}
        >
          <div
            className="flex items-center justify-between text-xs font-semibold tracking-[0.14em] text-taupe-light"
            onClick={(e) => e.stopPropagation()}
          >
            <span>
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(GALLERY_ITEMS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close gallery"
              className="inline-flex items-center gap-2 text-ivory-text hover:text-cream transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">Close</span>
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>

          <div
            className="relative mx-auto my-4 w-full max-w-5xl aspect-[4/3] max-h-[72svh]"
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
              <p className="font-editorial text-xl sm:text-2xl text-ivory-text">
                {GALLERY_ITEMS[activeIndex].caption}
              </p>
              <p className="text-xs text-taupe-light mt-0.5">
                {GALLERY_ITEMS[activeIndex].detail}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory-text/40 text-ivory-text transition-colors hover:bg-paper hover:text-ink cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory-text/40 text-ivory-text transition-colors hover:bg-paper hover:text-ink cursor-pointer"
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
