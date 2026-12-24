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
];

export function EditorialStatement() {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>(".statement-word");
      gsap.fromTo(
        words,
        { opacity: 0.24 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      aria-label="Hotel Promise"
      className="bg-[#1A120C] border-y border-[#F6F0E6]/8 py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1040px] px-6 sm:px-10 lg:px-14">
        <p className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-normal leading-[1.22] tracking-[-0.01em] text-[#F6F0E6] heading-balance">
          {STATEMENT_WORDS.map((word, index) => (
            <span
              key={`${word.text}-${index}`}
              className={`statement-word inline-block mr-[0.26em] ${
                word.accent ? "italic text-[#E9C77D]" : "text-[#F6F0E6]"
              }`}
            >
              {word.text}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
