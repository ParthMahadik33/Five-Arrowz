"use client";

import { useState } from "react";
import {
  Bell,
  Car,
  Clock,
  MinusCircle,
  Plane,
  PlusCircle,
  Wifi,
} from "lucide-react";
import { AMENITY_GROUPS } from "@/lib/hotel-data";

const PRIMARY_AMENITIES = [
  { label: "Free Wi-Fi", icon: Wifi },
  { label: "24-Hours Front Desk", icon: Clock },
  { label: "Free Parking", icon: Car },
  { label: "Room Service", icon: Bell },
  { label: "Airport Transfer", icon: Plane },
] as const;

export function AmenitiesSection() {
  const [showAll, setShowAll] = useState(false);

  return (
    <section
      id="amenities"
      aria-labelledby="amenities-heading"
      className="bg-cream text-ink py-12 sm:py-16 lg:py-18"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-6 items-center">
          {/* Left: Bold Dark Chocolate Serif Heading */}
          <div className="lg:col-span-4 space-y-2">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
              Amenities
            </p>
            <h2
              id="amenities-heading"
              className="font-editorial text-[32px] sm:text-4xl lg:text-[38px] font-medium leading-[1.14] tracking-[-0.015em] text-ink heading-balance"
            >
              Everything You Need
              <br />
              For A Comfortable Stay.
            </h2>
          </div>

          {/* Right: 6-Item Horizontal Bold Line-Icon Strip with Symmetrical Mobile/Tablet/Desktop Hairlines */}
          <div className="lg:col-span-8 lg:border-l lg:border-ink/18 lg:pl-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-t sm:border-t-0 border-ink/14">
              {PRIMARY_AMENITIES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex flex-col items-center justify-center text-center gap-2.5 px-3 py-4.5 sm:py-4 lg:py-2 border-ink/15 ${
                      idx % 2 === 1 ? "border-l sm:border-l-0" : ""
                    } ${idx % 3 !== 0 ? "sm:border-l" : ""} ${
                      idx >= 2 ? "border-t sm:border-t-0" : ""
                    } ${idx >= 3 ? "sm:border-t lg:border-t-0" : ""} ${
                      idx > 0 ? "lg:border-l" : ""
                    }`}
                  >
                    <Icon
                      className="h-[24px] w-[24px] sm:h-[26px] sm:w-[26px] text-ink"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                    <span className="font-sans text-xs font-semibold text-ink leading-snug">
                      {item.label}
                    </span>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                aria-expanded={showAll}
                className="flex flex-col items-center justify-center text-center gap-2.5 px-3 py-4.5 sm:py-4 lg:py-2 border-l border-t sm:border-t lg:border-t-0 border-ink/15 text-ink transition-colors duration-200 hover:text-walnut-btn cursor-pointer"
              >
                {showAll ? (
                  <MinusCircle
                    className="h-[24px] w-[24px] sm:h-[26px] sm:w-[26px] text-walnut-btn"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                ) : (
                  <PlusCircle
                    className="h-[24px] w-[24px] sm:h-[26px] sm:w-[26px] text-ink"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                )}
                <span className="font-sans text-xs font-semibold leading-snug">
                  {showAll ? "Less" : "& More"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Complete Verified Amenities Directory */}
        {showAll && (
          <div className="mt-10 pt-8 border-t border-ink/15 grid grid-cols-1 md:grid-cols-3 gap-8">
            {AMENITY_GROUPS.map((group) => (
              <div key={group.id} className="space-y-3">
                <h3 className="font-editorial text-2xl font-medium text-ink">
                  {group.title}
                </h3>
                <ul className="space-y-2 text-sm text-ink-muted">
                  {group.items.map((item) => (
                    <li key={item.label} className="flex items-baseline gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-walnut-btn shrink-0 translate-y-[-2px]"
                      />
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
