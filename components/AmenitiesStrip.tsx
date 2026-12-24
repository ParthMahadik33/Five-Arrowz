"use client";

import { Plane, Wifi, Utensils, Car, Clock } from "lucide-react";
import { HERO_AMENITIES } from "@/lib/hotel-data";

const ICON_MAP = {
  Plane,
  Wifi,
  Utensils,
  Car,
  Clock,
} as const;

export function AmenitiesStrip() {
  return (
    <div
      aria-label="Key Hotel Amenities"
      className="hero-strip w-full border-t border-ivory/14 bg-gradient-to-t from-walnut-deep/92 via-walnut/64 to-walnut/18 backdrop-blur-[2px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-10 lg:px-14">
        <ul className="no-scrollbar flex items-stretch overflow-x-auto md:overflow-visible md:grid md:grid-cols-5 py-5 sm:py-6 lg:py-7">
          {HERO_AMENITIES.map((item, idx) => {
            const Icon = ICON_MAP[item.icon];
            return (
              <li
                key={item.id}
                className="relative flex shrink-0 min-w-[148px] sm:min-w-[164px] md:min-w-0 flex-col items-center justify-center gap-2.5 sm:gap-3 px-5 sm:px-4 lg:px-6 text-center"
              >
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-10 sm:h-11 w-px bg-ivory/18"
                  />
                )}
                <Icon
                  className="h-6 w-6 sm:h-[26px] sm:w-[26px] lg:h-[28px] lg:w-[28px] text-brass-light"
                  strokeWidth={1.4}
                  aria-hidden="true"
                />
                <span className="text-[12.5px] sm:text-[13.5px] lg:text-[14.5px] font-medium text-ivory/92 leading-snug">
                  {item.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
