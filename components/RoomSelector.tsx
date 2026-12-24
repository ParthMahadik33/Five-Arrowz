"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { HOTEL_INFO, type RoomCategory } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

interface RoomSelectorProps {
  rooms: RoomCategory[];
  onEnquireRoom: (roomName: string) => void;
}

export function RoomSelector({ rooms, onEnquireRoom }: RoomSelectorProps) {
  // Default to Arrowz Classic (index 0)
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
      {/* LEFT PART: Large 4:3 Room Photograph + Clean Circular Prev / Next Controls */}
      <div className="lg:col-span-5">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-chocolate">
          {rooms.map((room, index) => {
            const isSelected = index === selectedIndex;
            return (
              <Image
                key={room.id}
                src={room.image}
                alt={room.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                priority={index === 0}
                className={cn(
                  "object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isSelected
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-[1.03] pointer-events-none"
                )}
              />
            );
          })}

          {/* Bottom-left circular Previous / Next buttons matching the reference */}
          <div className="absolute left-4 bottom-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={selectPrev}
              aria-label="Previous room category"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper/95 text-espresso shadow-sm transition-colors duration-200 hover:bg-gold-soft cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={selectNext}
              aria-label="Next room category"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper/95 text-espresso shadow-sm transition-colors duration-200 hover:bg-gold-soft cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <p className="mt-3 text-[11.5px] text-taupe-light/75 leading-relaxed">
          Conceptual room preview inspired by Five Arrowz Hotel interiors.
          Actual room layouts vary by category.
        </p>
      </div>

      {/* MIDDLE PART: Selectable Vertical Room List (Terracotta Active Highlight) */}
      <div
        role="tablist"
        aria-label="Choose a room category"
        aria-orientation="vertical"
        onKeyDown={handleKeyNavigation}
        className="lg:col-span-4 space-y-1.5"
      >
        {rooms.map((room, index) => {
          const isSelected = index === selectedIndex;
          return (
            <button
              key={room.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="selected-room-panel"
              onClick={() => setSelectedIndex(index)}
              className={cn(
                "w-full flex items-center justify-between gap-4 px-4 py-3.5 rounded-[5px] text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer",
                isSelected
                  ? "bg-terracotta text-ivory shadow-[0_6px_20px_rgba(0,0,0,0.2)]"
                  : "bg-transparent text-ivory/82 hover:bg-chocolate/70 hover:text-ivory"
              )}
            >
              <div className="flex items-baseline gap-3.5 min-w-0">
                <span
                  className={cn(
                    "font-sans text-xs font-medium tracking-[0.08em] shrink-0",
                    isSelected ? "text-ivory/85" : "text-taupe-light/70"
                  )}
                >
                  {room.index}
                </span>
                <span className="font-sans text-[15px] font-medium truncate">
                  {room.name}
                </span>
              </div>

              <span
                className={cn(
                  "font-sans text-sm shrink-0 whitespace-nowrap",
                  isSelected
                    ? "text-ivory font-semibold"
                    : "text-ivory/80 font-normal"
                )}
              >
                {formatShortPrice(room.tariff)}
                <span
                  className={cn(
                    "text-xs ml-1",
                    isSelected ? "text-ivory/80" : "text-taupe-light/75"
                  )}
                >
                  / tariff
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* RIGHT PART: Selected Room Details & "Enquire About This Room" CTA */}
      <div
        id="selected-room-panel"
        role="tabpanel"
        aria-live="polite"
        className="lg:col-span-3 space-y-5 lg:pt-1"
      >
        <div className="space-y-2.5">
          <h3 className="font-editorial text-3xl sm:text-[34px] font-normal text-ivory leading-tight">
            {selectedRoom.name}
          </h3>
          <p className="text-sm text-taupe-light leading-relaxed body-pretty">
            {selectedRoom.summary}
          </p>
        </div>

        {/* Concise verified room features */}
        <ul className="space-y-1.5 text-xs text-ivory/80">
          {selectedRoom.highlights.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-gold-soft shrink-0"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Tariff & Verified Notes */}
        <div className="pt-2 space-y-1.5 border-t border-ivory/12">
          <div className="flex items-baseline gap-1.5">
            <span className="font-editorial text-4xl font-normal text-ivory leading-none">
              {formatShortPrice(selectedRoom.tariff)}
            </span>
            <span className="text-xs text-taupe-light">displayed tariff</span>
          </div>
          <p className="text-xs text-taupe-light/90">
            Extra person: {formatShortPrice(HOTEL_INFO.extraPersonTariff)} |{" "}
            {HOTEL_INFO.taxNote}
          </p>
        </div>

        {/* Warm Muted Antique Gold CTA matching reference */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onEnquireRoom(selectedRoom.name)}
            className="group w-full inline-flex items-center justify-center gap-2.5 bg-gold-soft text-espresso px-5 py-3.5 rounded-[5px] font-sans text-sm font-medium transition-colors duration-300 hover:bg-gold hover:text-ivory active:scale-[0.985] cursor-pointer"
          >
            <span>Enquire About This Room</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
