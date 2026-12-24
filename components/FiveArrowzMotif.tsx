"use client";

import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

/**
 * Five Arrowz minimal architectural crest mark:
 * Five slender ascending shafts inspired by the hotel emblem,
 * center shaft tallest in muted antique brass, outer shafts harmonized to surface tone.
 */
export function FiveArrowzMark({
  className,
  size = "sm",
  tone = "light",
}: {
  className?: string;
  size?: "xs" | "sm" | "md";
  tone?: "light" | "dark";
}) {
  const dims =
    size === "xs"
      ? "w-7 h-4"
      : size === "md"
      ? "w-11 h-6"
      : "w-9 h-5";

  const outerClass =
    tone === "dark" ? "text-sand/45" : "text-taupe/55";
  const innerClass =
    tone === "dark" ? "text-ivory/65" : "text-ink/55";
  const centerClass =
    tone === "dark" ? "text-brass-light" : "text-brass";

  return (
    <svg
      viewBox="0 0 44 24"
      fill="none"
      aria-hidden="true"
      className={cn(dims, "shrink-0", className)}
    >
      <path
        d="M14 22L6 9M6 9H10M6 9L5.5 13"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={outerClass}
      />
      <path
        d="M18.5 22L14 5.5M14 5.5L11.5 8.5M14 5.5L17 8"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={innerClass}
      />
      <path
        d="M22 22V2M22 2L19 5.5M22 2L25 5.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={centerClass}
      />
      <path
        d="M25.5 22L30 5.5M30 5.5L27 8M30 5.5L32.5 8.5"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={innerClass}
      />
      <path
        d="M30 22L38 9M38 9H34M38 9L38.5 13"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={outerClass}
      />
    </svg>
  );
}

/**
 * Editorial section transition rule anchored by the Five Arrowz micro-crest.
 */
export function FiveArrowzCrestDivider({
  label,
  tone = "light",
  className,
}: {
  label?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14 flex items-center gap-5",
        className
      )}
    >
      <FiveArrowzMark size="xs" tone={tone} />
      <div
        className={cn(
          "h-px flex-1",
          tone === "dark" ? "bg-ivory/14" : "bg-ink/12"
        )}
        aria-hidden="true"
      />
      {label && (
        <span
          className={cn(
            "font-sans text-[11px] font-medium uppercase tracking-[0.16em]",
            tone === "dark" ? "text-sand/75" : "text-taupe"
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
}

/**
 * Bespoke elongated directional hairline arrow replacing generic link icons.
 */
export function DirectionalCue({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 12"
      fill="none"
      aria-hidden="true"
      className={cn(
        "h-3 w-7 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className
      )}
    >
      <path
        d="M0 6H26M21.5 1.5L26 6L21.5 10.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DARK_SECTION_HREFS = new Set(["#home", "#amenities"]);

/**
 * Signature desktop scroll rail:
 * Five delicate directional ticks mirroring the Five Arrowz motif,
 * automatically adapting contrast across light (ivory/sand) and dark (walnut) bands.
 */
export function FiveArrowzProgressRail() {
  const [activeHref, setActiveHref] = useState<string>("#home");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setVisible(window.scrollY > window.innerHeight * 0.45);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.replace("#", ""));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (current[0]?.target?.id) {
          setActiveHref(`#${current[0].target.id}`);
        }
      },
      {
        rootMargin: "-30% 0px -45% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const onDark = DARK_SECTION_HREFS.has(activeHref);

  return (
    <aside
      aria-label="Page section progress"
      className={cn(
        "hidden 2xl:flex fixed right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-4 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        visible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      )}
    >
      {NAV_LINKS.map((item) => {
        const isActive = activeHref === item.href;
        return (
          <a
            key={item.href}
            href={item.href}
            aria-label={`Jump to ${item.label}`}
            aria-current={isActive ? "true" : undefined}
            className="group flex items-center gap-3 py-1"
          >
            <span
              className={cn(
                "text-[11px] font-medium tracking-[0.12em] uppercase transition-all duration-300",
                isActive
                  ? onDark
                    ? "text-brass-light opacity-100 translate-x-0"
                    : "text-brass opacity-100 translate-x-0"
                  : onDark
                  ? "text-sand/75 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
                  : "text-taupe opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
              )}
            >
              {item.label}
            </span>
            <span className="relative flex items-center justify-end w-7 h-3">
              <span
                className={cn(
                  "block h-px transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isActive
                    ? onDark
                      ? "w-7 bg-brass-light"
                      : "w-7 bg-brass"
                    : onDark
                    ? "w-3 bg-sand/45 group-hover:w-5 group-hover:bg-ivory/80"
                    : "w-3 bg-taupe/50 group-hover:w-5 group-hover:bg-ink/80"
                )}
              />
              {isActive && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "ml-[-4px] h-1.5 w-1.5 border-t border-r rotate-45",
                    onDark ? "border-brass-light" : "border-brass"
                  )}
                />
              )}
            </span>
          </a>
        );
      })}
    </aside>
  );
}
