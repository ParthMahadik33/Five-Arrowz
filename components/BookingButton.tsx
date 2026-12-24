"use client";

import { Calendar, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingButtonProps {
  onClick?: () => void;
  className?: string;
  label?: string;
}

export function BookingButton({
  onClick,
  className,
  label = "BOOK NOW / CHECK AVAILABILITY",
}: BookingButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative inline-flex w-full sm:w-auto sm:min-w-[344px] lg:min-w-[372px] items-center justify-between gap-4 sm:gap-7 max-w-full overflow-hidden bg-[#D9AD56] text-[#211710] px-5 sm:px-8 lg:px-9 py-4 sm:py-[18px] lg:py-5 rounded-[4px] text-[12px] sm:text-[13px] lg:text-[14px] font-semibold uppercase tracking-[0.15em] sm:tracking-[0.16em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#E9C77D] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.99] cursor-pointer",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#FFF8E7]/25 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-full"
      />
      <span className="relative z-10 inline-flex items-center gap-3 sm:gap-3.5">
        <Calendar
          className="h-[18px] w-[18px] shrink-0 text-[#211710]/90 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>{label}</span>
      </span>
      <ArrowRight
        className="relative z-10 h-[18px] w-[18px] shrink-0 text-[#211710] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5"
        strokeWidth={1.85}
        aria-hidden="true"
      />
    </button>
  );
}
