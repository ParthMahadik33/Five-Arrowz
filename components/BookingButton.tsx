"use client";

import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookingButtonProps {
  onClick?: () => void;
  className?: string;
  label?: string;
}

export function BookingButton({
  onClick,
  className,
  label = "Check Availability",
}: BookingButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group inline-flex items-center justify-between w-full max-w-[272px] h-[54px] sm:h-[56px] px-7 rounded-[7px] bg-[#D9AD56] text-[#211710] font-sans text-[15px] sm:text-base font-medium tracking-[0.01em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#C89A42] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#E9C77D] cursor-pointer",
        className
      )}
    >
      <span>{label}</span>
      <ArrowRight
        className="h-[18px] w-[18px] shrink-0 text-[#211710] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </button>
  );
}
