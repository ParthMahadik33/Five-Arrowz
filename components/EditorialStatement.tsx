"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_WORDS = [
  { text: "Calm", accent: false },
  { text: "air-conditioned", accent: false },
  { text: "rooms,", accent: false },
  { text: "round-the-clock", accent: false },
  { text: "hospitality,", accent: false },
  { text: "and", accent: false },
  { text: "an", accent: false },
  { text: "address", accent: false },
  { text: "conveniently", accent: false },
  { text: "close", accent: true },
  { text: "to", accent: true },
  { text: "Mumbai", accent: true },
  { text: "International", accent: true },
  { text: "Airport.", accent: true },
] as const;

const HIGHLIGHTS = [
  "Air-Conditioned Rooms",
  "24-Hour Hospitality",
  "Convenient Airport Location",
] as const;

export function EditorialStatement() {
  const containerRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>(".statement-word");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 82%",
          end: "bottom 48%",
          scrub: 0.45,
        },
      });

      words.forEach((word, index) => {
        const isAccent = word.dataset.accent === "true";
        const startColor = isAccent
          ? "rgba(168, 135, 85, 0.32)"
          : "rgba(129, 119, 106, 0.34)";
        const endColor = isAccent ? "#A88755" : "#302820";

        tl.fromTo(
          word,
          { color: startColor },
          {
            color: endColor,
            duration: 0.7,
            ease: "none",
          },
          index * 0.14
        );
      });

      if (progressBarRef.current) {
        tl.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: tl.duration(),
            ease: "none",
          },
          0
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      aria-labelledby="editorial-statement-eyebrow"
      className="bg-ivory text-ink border-t border-ink/10 py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[980px] px-6 sm:px-10 lg:px-14">
        {/* Eyebrow */}
        <div className="flex items-center gap-3.5 mb-7 sm:mb-9">
          <span aria-hidden="true" className="h-px w-8 bg-brass/70 shrink-0" />
          <p
            id="editorial-statement-eyebrow"
            className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-brass"
          >
            A Different Kind of Stay
          </p>
        </div>

        {/* Focal Scroll-Highlighted Newsreader Statement */}
        <p className="font-editorial text-[32px] sm:text-[44px] lg:text-[52px] font-normal leading-[1.24] sm:leading-[1.2] tracking-[-0.015em] text-ink heading-balance">
          {STATEMENT_WORDS.map((word, index) => (
            <span
              key={`${word.text}-${index}`}
              data-accent={word.accent ? "true" : "false"}
              className={`statement-word inline-block mr-[0.25em] ${
                word.accent ? "italic text-brass" : "text-ink"
              }`}
            >
              {word.text}
            </span>
          ))}
        </p>

        {/* Subtle Antique Brass Scroll Progress Hairline */}
        <div
          aria-hidden="true"
          className="mt-10 sm:mt-12 mb-7 sm:mb-8 h-px w-full bg-ink/12 overflow-hidden"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-brass will-change-transform"
          />
        </div>

        {/* Typography-Only Highlights Row */}
        <ul
          aria-label="Stay Highlights"
          className="flex flex-wrap sm:flex-nowrap items-center gap-x-5 sm:gap-x-7 gap-y-2.5 font-sans text-xs font-medium uppercase tracking-[0.12em] text-taupe"
        >
          {HIGHLIGHTS.map((item, idx) => (
            <li key={item} className="inline-flex items-center gap-5 sm:gap-7">
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-3.5 w-px bg-ink/20"
                />
              )}
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
