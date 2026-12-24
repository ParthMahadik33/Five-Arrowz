"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HOTEL_INFO, type RoomCategory } from "@/lib/hotel-data";
import { DirectionalCue } from "@/components/FiveArrowzMotif";
import { cn } from "@/lib/utils";

interface RoomSelectorProps {
  rooms: RoomCategory[];
  onEnquireRoom: (roomName: string) => void;
}

export function RoomSelector({ rooms, onEnquireRoom }: RoomSelectorProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectedRoom = rooms[selectedIndex] ?? rooms[0];

  const selectPrev = useCallback(() => {
    setSelectedIndex((idx) => (idx - 1 + rooms.length) % rooms.length);
  }, [rooms.length]);

  const selectNext = useCallback(() => {
    setSelectedIndex((idx) => (idx + 1) % rooms.length);
  }, [rooms.length]);

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      selectNext();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectPrev();
    }
  };

  if (!selectedRoom) return null;

  const formatShortPrice = (tariff: string) => tariff.replace(/\/-$/, "");

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* SPLIT-SCREEN: Dedicated 4:3 Editorial Photograph (Left) + Vertical Selectable List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
        {/* LEFT SIDE: 4:3 Photorealistic Room Showcase */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-ivory">
            {rooms.map((room, index) => {
              const isSelected = index === selectedIndex;
              return (
                <Image
                  key={room.id}
                  src={room.image}
                  alt={room.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  priority={index === 0}
                  className={cn(
                    "object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isSelected
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-[1.025] pointer-events-none"
                  )}
                />
              );
            })}

            {/* Subtle bottom gradient + lookbook caption & prev/next controls */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-walnut-deep/78 via-walnut-deep/24 to-transparent px-5 sm:px-7 pt-14 pb-4 sm:pb-5 flex items-end justify-between gap-4 text-ivory">
              <div>
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-brass-light">
                  {selectedRoom.index} / 0{rooms.length} &middot;{" "}
                  {selectedRoom.tierLabel}
                </p>
                <p className="font-editorial text-2xl sm:text-[26px] font-normal text-ivory leading-snug">
                  {selectedRoom.name}
                </p>
              </div>

              {/* Clean architectural Prev / Next lookbook controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectPrev}
                  aria-label="Previous room category"
                  className="inline-flex h-9 w-9 items-center justify-center bg-walnut-deep/75 border border-ivory/25 text-ivory transition-colors duration-200 hover:border-brass-light hover:text-brass-light cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={selectNext}
                  aria-label="Next room category"
                  className="inline-flex h-9 w-9 items-center justify-center bg-walnut-deep/75 border border-ivory/25 text-ivory transition-colors duration-200 hover:border-brass-light hover:text-brass-light cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
            </div>
          </div>

          {/* Honest authenticity note directly beneath the 4:3 frame */}
          <p className="mt-2.5 text-[11.5px] text-taupe leading-relaxed">
            Conceptual room preview inspired by Five Arrowz Hotel interiors.
            Actual room layout and furnishings may vary by category.
          </p>
        </div>

        {/* MOBILE HORIZONTAL TOUCH SELECTOR (< lg) */}
        <div
          role="tablist"
          aria-label="Room categories"
          onKeyDown={handleKeyNavigation}
          className="lg:hidden no-scrollbar -mx-6 px-6 flex items-stretch gap-2.5 overflow-x-auto pb-1"
        >
          {rooms.map((room, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={room.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="selected-room-details"
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "shrink-0 min-w-[172px] text-left px-4 py-3.5 transition-colors duration-200 border cursor-pointer",
                  isSelected
                    ? "bg-ivory border-brass text-ink"
                    : "bg-ivory/45 border-ink/12 text-ink/75 hover:bg-ivory/75"
                )}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span
                    className={cn(
                      "text-[11px] font-medium tracking-[0.12em]",
                      isSelected ? "text-brass" : "text-taupe"
                    )}
                  >
                    {room.index}
                  </span>
                  <span className="font-editorial text-base text-walnut">
                    {formatShortPrice(room.tariff)}
                  </span>
                </div>
                <p className="font-editorial text-lg leading-tight text-ink truncate">
                  {room.name}
                </p>
              </button>
            );
          })}
        </div>

        {/* RIGHT SIDE: Vertical Selectable List of All Five Room Categories (Desktop) */}
        <div
          role="tablist"
          aria-label="Room categories"
          aria-orientation="vertical"
          onKeyDown={handleKeyNavigation}
          className="hidden lg:flex lg:col-span-5 flex-col justify-between self-start lg:self-stretch mb-7 border-t border-b border-ink/15 divide-y divide-ink/12"
        >
          {rooms.map((room, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={room.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="selected-room-details"
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "group relative w-full flex-1 flex items-center justify-between gap-5 px-5 xl:px-6 py-4 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-brass cursor-pointer",
                  isSelected
                    ? "bg-ivory text-ink"
                    : "bg-transparent text-ink/72 hover:bg-ivory/45 hover:text-ink"
                )}
              >
                {/* Crisp antique-brass active edge */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-0 bottom-0 w-[3px] transition-opacity duration-300",
                    isSelected ? "bg-brass opacity-100" : "bg-brass opacity-0"
                  )}
                />

                <div className="flex items-baseline gap-4 min-w-0">
                  <span
                    className={cn(
                      "font-sans text-xs font-medium tracking-[0.14em] transition-colors duration-200",
                      isSelected ? "text-brass" : "text-taupe"
                    )}
                  >
                    {room.index}
                  </span>
                  <div className="min-w-0">
                    <span
                      className={cn(
                        "block font-editorial text-[26px] xl:text-[28px] font-normal leading-tight truncate transition-colors duration-200",
                        isSelected
                          ? "text-ink"
                          : "text-ink/75 group-hover:text-ink"
                      )}
                    >
                      {room.name}
                    </span>
                    <span
                      className={cn(
                        "block font-sans text-xs mt-0.5 transition-colors duration-200",
                        isSelected ? "text-brass" : "text-taupe/85"
                      )}
                    >
                      {room.tierLabel}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={cn(
                      "block font-editorial text-2xl font-normal leading-none transition-colors duration-200",
                      isSelected ? "text-walnut" : "text-ink/75"
                    )}
                  >
                    {formatShortPrice(room.tariff)}
                  </span>
                  <span className="block text-[11px] text-taupe mt-1">
                    {isSelected ? "Viewing" : "Tariff"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SELECTED ROOM DETAILS DOSSIER (Tactile Warm Ivory Band Beneath Split-Screen) */}
      <div
        id="selected-room-details"
        role="tabpanel"
        aria-live="polite"
        className="bg-ivory/75 border-t border-b border-ink/14 px-6 sm:px-8 lg:px-10 py-8 sm:py-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Room Name, Verified Description & Verified Features */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-brass">
                Category {selectedRoom.index}
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-normal text-ink leading-tight">
                {selectedRoom.name}
              </h3>
            </div>

            <p className="text-sm sm:text-[15px] leading-[1.82] text-ink/82 max-w-2xl body-pretty">
              {selectedRoom.summary}
            </p>

            {/* Clean Verified Room Features */}
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 pt-2 max-w-2xl">
              {selectedRoom.highlights.map((feature) => (
                <li
                  key={feature}
                  className="flex items-baseline gap-3 text-sm text-ink/88"
                >
                  <span
                    aria-hidden="true"
                    className="h-[3px] w-[3px] shrink-0 translate-y-[-3px] rotate-45 bg-brass"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tariff Breakdown, Tax / Extra Person Notes & Primary Room Enquiry CTA */}
          <div className="lg:col-span-5 lg:border-l lg:border-ink/12 lg:pl-10 space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-taupe">
                Displayed Tariff
              </p>
              <div className="flex items-baseline gap-3">
                <p className="font-editorial text-4xl sm:text-[44px] font-normal text-walnut leading-none">
                  {selectedRoom.tariff}
                </p>
                <span className="text-xs text-taupe">
                  {HOTEL_INFO.taxNote}
                </span>
              </div>
              <p className="text-xs text-taupe pt-1.5 leading-relaxed">
                Extra person charge:{" "}
                <span className="text-ink font-medium">
                  {HOTEL_INFO.extraPersonTariff}
                </span>{" "}
                (where applicable) &middot; Check-in {HOTEL_INFO.checkIn}{" "}
                &middot; Check-out {HOTEL_INFO.checkOut}
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => onEnquireRoom(selectedRoom.name)}
                className="group w-full sm:w-auto inline-flex items-center justify-between gap-6 min-w-[276px] h-[54px] px-7 rounded-[5px] bg-walnut text-ivory font-sans text-xs sm:text-[13px] font-medium uppercase tracking-[0.14em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-walnut-deep active:scale-[0.985] cursor-pointer"
              >
                <span>Enquire About This Room</span>
                <DirectionalCue className="text-brass-light group-hover:translate-x-1" />
              </button>

              <p className="text-xs text-taupe leading-relaxed">
                Preselects{" "}
                <span className="text-ink">{selectedRoom.name}</span> in our
                reservation enquiry desk to confirm live availability and
                applicable taxes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
