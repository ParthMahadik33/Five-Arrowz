"use client";

import Image from "next/image";
import type { RoomCategory } from "@/lib/hotel-data";
import { DirectionalCue } from "@/components/FiveArrowzMotif";
import { cn } from "@/lib/utils";

interface RoomCardProps {
  room: RoomCategory;
  isActive: boolean;
  onSelect: () => void;
  onEnquire: (roomName: string) => void;
}

export function RoomCard({
  room,
  isActive,
  onSelect,
  onEnquire,
}: RoomCardProps) {
  return (
    <article
      onMouseEnter={onSelect}
      onFocus={onSelect}
      className={cn(
        "group border-t border-ink/14 transition-colors duration-300",
        isActive && "border-brass/70"
      )}
    >
      <div className="py-7 sm:py-8 lg:py-9">
        <div className="flex items-start justify-between gap-6">
          {/* Left: Index + Category Title */}
          <button
            type="button"
            onClick={onSelect}
            aria-expanded={isActive}
            className="flex-1 text-left focus-visible:outline-2 focus-visible:outline-brass cursor-pointer"
          >
            <div className="flex items-baseline gap-4 sm:gap-6">
              <span
                className={cn(
                  "font-sans text-xs font-medium tracking-[0.14em] transition-colors duration-300",
                  isActive ? "text-brass" : "text-taupe"
                )}
              >
                {room.index}
              </span>
              <h3
                className={cn(
                  "font-editorial text-[28px] sm:text-[36px] lg:text-[40px] font-normal leading-[1.1] transition-colors duration-300",
                  isActive
                    ? "text-ink"
                    : "text-ink/72 group-hover:text-ink"
                )}
              >
                {room.name}
              </h3>
            </div>
          </button>

          {/* Right: Displayed Tariff */}
          <div className="text-right shrink-0 pt-1">
            <p
              className={cn(
                "font-editorial text-2xl sm:text-[30px] font-normal leading-none transition-colors duration-300",
                isActive ? "text-walnut" : "text-ink/80"
              )}
            >
              {room.tariff}
            </p>
            <p className="text-[11px] font-medium text-taupe mt-1.5">
              + Taxes
            </p>
          </div>
        </div>

        {/* Expanded Editorial Details */}
        <div
          className={cn(
            "pl-8 sm:pl-11 pt-4 space-y-4 transition-opacity duration-300",
            isActive
              ? "opacity-100"
              : "opacity-80 lg:opacity-70 lg:group-hover:opacity-95"
          )}
        >
          {/* Mobile-only contextual room preview when active */}
          {isActive && (
            <div className="lg:hidden relative aspect-[16/10] w-full overflow-hidden bg-ivory my-2">
              <Image
                src={room.image}
                alt={room.imageAlt}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
          )}

          <p className="text-sm sm:text-[15px] leading-[1.78] text-ink/78 max-w-xl body-pretty">
            {room.summary}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p className="text-xs text-taupe">
              {room.highlights.join("  ·  ")}
            </p>

            <button
              type="button"
              onClick={() => onEnquire(room.name)}
              className="group/btn inline-flex items-center gap-3 text-sm font-medium text-ink transition-colors duration-300 hover:text-brass cursor-pointer"
            >
              <span>Enquire</span>
              <DirectionalCue className="text-brass group-hover/btn:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
