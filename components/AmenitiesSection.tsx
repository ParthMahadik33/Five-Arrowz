"use client";

import { useState } from "react";
import {
  Bell,
  Car,
  Clock,
  MinusCircle,
  Plane,
  PlusCircle,
  Utensils,
  Wifi,
} from "lucide-react";
import { AMENITY_GROUPS } from "@/lib/hotel-data";

const PRIMARY_AMENITIES = [
  { label: "Free Wi-Fi", icon: Wifi },
  { label: "Complimentary Breakfast", icon: Utensils },
  { label: "Free Parking", icon: Car },
  { label: "Room Service", icon: Bell },
  { label: "Airport Transfer", icon: Plane },
  { label: "24-Hour Front Desk", icon: Clock },
] as const;

export function AmenitiesSection() {
  const [showAll, setShowAll] = useState(false);

  return (
    <section
      id="amenities"
      aria-labelledby="amenities-heading"
      className="bg-ivory text-ink py-16 sm:py-20 lg:py-22"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left: Strong Editorial Heading */}
          <div className="lg:col-span-4 space-y-2.5">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
              Amenities
            </p>
            <h2
              id="amenities-heading"
              className="font-editorial text-3xl sm:text-4xl lg:text-[40px] font-normal leading-[1.12] tracking-[-0.015em] text-ink heading-balance"
            >
              Everything You Need{" "}
              <span className="block text-terracotta">
                For A Comfortable Stay.
              </span>
            </h2>
          </div>

          {/* Right: Horizontal Restrained Line-Icon Strip */}
          <div className="lg:col-span-8 lg:border-l lg:border-ink/12 lg:pl-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-y sm:divide-y-0 lg:divide-x divide-ink/10">
              {PRIMARY_AMENITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex flex-col items-center justify-center text-center gap-2.5 px-3 py-4 lg:py-2"
                  >
                    <Icon
                      className="h-6 w-6 text-gold"
                      strokeWidth={1.45}
                      aria-hidden="true"
                    />
                    <span className="font-sans text-xs font-medium text-ink/90 leading-snug">
                      {item.label}
                    </span>
                  </div>
                );
              })}

              {/* Additional Amenities Expand Toggle */}
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                aria-expanded={showAll}
                className="col-span-2 sm:col-span-1 flex flex-col items-center justify-center text-center gap-2.5 px-3 py-4 lg:py-2 text-ink transition-colors duration-200 hover:text-terracotta cursor-pointer"
              >
                {showAll ? (
                  <MinusCircle
                    className="h-6 w-6 text-terracotta"
                    strokeWidth={1.45}
                    aria-hidden="true"
                  />
                ) : (
                  <PlusCircle
                    className="h-6 w-6 text-gold"
                    strokeWidth={1.45}
                    aria-hidden="true"
                  />
                )}
                <span className="font-sans text-xs font-medium leading-snug">
                  {showAll ? "Show Less" : "Additional Amenities"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Complete Verified Amenities Directory */}
        {showAll && (
          <div className="mt-10 pt-8 border-t border-ink/12 grid grid-cols-1 md:grid-cols-3 gap-8">
            {AMENITY_GROUPS.map((group) => (
              <div key={group.id} className="space-y-3">
                <h3 className="font-editorial text-2xl font-normal text-ink">
                  {group.title}
                </h3>
                <ul className="space-y-2 text-sm text-taupe">
                  {group.items.map((item) => (
                    <li key={item.label} className="flex items-baseline gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-terracotta shrink-0 translate-y-[-3px]"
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
