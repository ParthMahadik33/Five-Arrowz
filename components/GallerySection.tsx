"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { GALLERY_ITEMS } from "@/lib/hotel-data";
import { GalleryVideoCard } from "@/components/GalleryVideoCard";
import { FiveArrowzCrestDivider } from "@/components/FiveArrowzMotif";
import { EditorialImageReveal } from "@/components/EditorialImageReveal";

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const closeAll = useCallback(() => {
    setActiveIndex(null);
  }, []);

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

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [activeIndex, closeAll, showPrev, showNext]);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-ivory text-ink pt-16 sm:pt-20 pb-24 sm:pb-32 lg:pb-36"
    >
      <FiveArrowzCrestDivider
        label="Interiors & Walkthrough"
        tone="light"
        className="mb-14 sm:mb-20"
      />

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 sm:mb-20">
          <div className="max-w-xl">
            <h2
              id="gallery-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.06] tracking-[-0.015em] text-ink heading-balance"
            >
              Inside Five Arrowz
            </h2>
          </div>

          <p className="text-sm sm:text-[15px] text-taupe max-w-sm leading-relaxed">
            Explore our room walkthrough film and natural interior details.
            Select any photograph to view in full screen.
          </p>
        </div>

        {/* Supporting Hotel Walkthrough Film — IMG_3174.MOV */}
        <div className="mb-14 sm:mb-20">
          <GalleryVideoCard />
        </div>

        {/* Organic Asymmetric Editorial Flow */}
        <div className="space-y-12 sm:space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <EditorialImageReveal>
                <GalleryFigure
                  item={GALLERY_ITEMS[0]}
                  aspectClass="aspect-[16/10]"
                  onOpen={() => setActiveIndex(0)}
                />
              </EditorialImageReveal>
            </div>
            <div className="lg:col-span-5">
              <GalleryFigure
                item={GALLERY_ITEMS[2]}
                aspectClass="aspect-[4/3]"
                onOpen={() => setActiveIndex(2)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <GalleryFigure
                item={GALLERY_ITEMS[3]}
                aspectClass="aspect-[4/3]"
                onOpen={() => setActiveIndex(3)}
              />
            </div>
            <div className="lg:col-span-7">
              <GalleryFigure
                item={GALLERY_ITEMS[1]}
                aspectClass="aspect-[16/10]"
                onOpen={() => setActiveIndex(1)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <div>
              <GalleryFigure
                item={GALLERY_ITEMS[4]}
                aspectClass="aspect-[16/10]"
                onOpen={() => setActiveIndex(4)}
              />
            </div>
            <div>
              <GalleryFigure
                item={GALLERY_ITEMS[5]}
                aspectClass="aspect-[16/10]"
                onOpen={() => setActiveIndex(5)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Deep Walnut Full-Screen Lightbox */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={GALLERY_ITEMS[activeIndex].caption}
          className="fixed inset-0 z-50 bg-walnut-deep/96 backdrop-blur-sm flex flex-col justify-between p-5 sm:p-10 text-ivory"
          onClick={closeAll}
        >
          <div
            className="flex items-center justify-between text-xs font-medium tracking-[0.14em] text-sand/75"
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
              className="inline-flex items-center gap-2 text-ivory hover:text-brass-light transition-colors cursor-pointer"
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
              <p className="font-editorial text-xl sm:text-2xl text-ivory">
                {GALLERY_ITEMS[activeIndex].caption}
              </p>
              <p className="text-xs text-sand/75 mt-0.5">
                {GALLERY_ITEMS[activeIndex].detail}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="inline-flex h-10 w-10 items-center justify-center border border-ivory/25 text-ivory transition-colors hover:border-brass-light hover:text-brass-light cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="inline-flex h-10 w-10 items-center justify-center border border-ivory/25 text-ivory transition-colors hover:border-brass-light hover:text-brass-light cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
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
        className={`group relative block w-full ${aspectClass} overflow-hidden bg-sand cursor-pointer text-left`}
      >
        <Image
          src={item.src}
          alt={item.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
        <span className="absolute right-4 bottom-4 inline-flex h-9 w-9 items-center justify-center bg-walnut/80 text-ivory opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <Expand className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </span>
      </button>
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="font-editorial text-xl text-ink">{item.caption}</span>
        <span className="text-xs text-taupe">{item.detail}</span>
      </figcaption>
    </figure>
  );
}
