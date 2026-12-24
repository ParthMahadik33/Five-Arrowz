"use client";

import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { DirectionalCue } from "@/components/FiveArrowzMotif";
import { HOTEL_INFO } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

interface MobileStickyBookingProps {
  onOpenBooking: () => void;
  hidden?: boolean;
}

export function MobileStickyBooking({
  onOpenBooking,
  hidden = false,
}: MobileStickyBookingProps) {
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setPastHero(window.scrollY > window.innerHeight * 0.65);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const visible = pastHero && !hidden;

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "lg:hidden fixed inset-x-0 bottom-0 z-30 bg-walnut/96 backdrop-blur-md border-t border-ivory/14 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        visible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "translate-y-full opacity-0 pointer-events-none"
      )}
    >
      <div className="flex items-center gap-3">
        <a
          href={HOTEL_INFO.phones[0].href}
          aria-label={`Call ${HOTEL_INFO.name} at ${HOTEL_INFO.phones[0].display}`}
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-ivory/22 rounded-[4px] text-brass-light transition-colors hover:border-brass-light"
        >
          <Phone className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={onOpenBooking}
          className="group flex-1 inline-flex items-center justify-between h-12 px-5 rounded-[4px] bg-ivory text-ink font-sans text-sm font-medium transition-colors duration-300 hover:bg-sand cursor-pointer"
        >
          <span>Check Availability</span>
          <DirectionalCue className="text-brass group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
