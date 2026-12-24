"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface EditorialImageRevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Selective GSAP ScrollTrigger clip/scale reveal for key editorial photographs.
 * Runs once on scroll, respects prefers-reduced-motion.
 */
export function EditorialImageReveal({
  children,
  className,
}: EditorialImageRevealProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = wrapperRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          clipPath: "inset(8% 0% 0% 0%)",
          opacity: 0.85,
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className={cn("overflow-hidden", className)}>
      {children}
    </div>
  );
}
