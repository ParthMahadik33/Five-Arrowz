"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HOTEL_INFO, type RoomCategory } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

interface RoomSelectorProps {
  rooms: RoomCategory[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  onEnquireRoom: (roomName: string) => void;
}

export function RoomSelector({
  rooms,
  selectedIndex,
  onSelectIndex,
  onEnquireRoom,
}: RoomSelectorProps) {
  const selectedRoom = rooms[selectedIndex] ?? rooms[0];
  const [photoIndex, setPhotoIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const activePhotos =
    selectedRoom?.images && selectedRoom.images.length > 0
      ? selectedRoom.images
      : selectedRoom
        ? [selectedRoom.image]
        : [];
  const hasMultiplePhotos = activePhotos.length > 1;
  const safePhotoIndex =
    photoIndex < activePhotos.length ? photoIndex : 0;

  // Reset to the lead photo whenever the visitor switches room categories
  useEffect(() => {
    setPhotoIndex(0);
  }, [selectedIndex]);

  const selectPrevRoom = useCallback(() => {
    onSelectIndex((selectedIndex - 1 + rooms.length) % rooms.length);
  }, [selectedIndex, rooms.length, onSelectIndex]);

  const selectNextRoom = useCallback(() => {
    onSelectIndex((selectedIndex + 1) % rooms.length);
  }, [selectedIndex, rooms.length, onSelectIndex]);

  const showPrevPhoto = useCallback(() => {
    if (activePhotos.length > 1) {
      setPhotoIndex(
        (prev) => (prev - 1 + activePhotos.length) % activePhotos.length
      );
    } else {
      selectPrevRoom();
    }
  }, [activePhotos.length, selectPrevRoom]);

  const showNextPhoto = useCallback(() => {
    if (activePhotos.length > 1) {
      setPhotoIndex((prev) => (prev + 1) % activePhotos.length);
    } else {
      selectNextRoom();
    }
  }, [activePhotos.length, selectNextRoom]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) showNextPhoto();
    else showPrevPhoto();
  };

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      selectNextRoom();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectPrevRoom();
    }
  };

  if (!selectedRoom) return null;

  const formatShortPrice = (tariff: string) => tariff.replace(/\/-$/, "");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 xl:gap-10 items-start">
      {/* LEFT: Large 4:3 Actual Room Photograph Gallery (Swipeable on mobile) */}
      <div className="lg:col-span-5">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="rooms-shared-photo relative aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-walnut-deep will-change-transform touch-pan-y"
        >
          {activePhotos.map((src, idx) => {
            const isCurrent = idx === safePhotoIndex;
            return (
              <Image
                key={`${selectedRoom.id}-${src}`}
                src={src}
                alt={`${selectedRoom.imageAlt}${
                  activePhotos.length > 1
                    ? ` (Photo ${idx + 1} of ${activePhotos.length})`
                    : ""
                }`}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                priority={idx === 0}
                className={cn(
                  "object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isCurrent
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-[1.03] pointer-events-none"
                )}
              />
            );
          })}

          <div className="absolute left-3.5 bottom-3.5 sm:left-4 sm:bottom-4 z-10 flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={showPrevPhoto}
              aria-label={
                hasMultiplePhotos
                  ? `Previous ${selectedRoom.name} photograph`
                  : "Previous room category"
              }
              className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-paper text-ink shadow-md transition-colors duration-200 hover:bg-cream cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={showNextPhoto}
              aria-label={
                hasMultiplePhotos
                  ? `Next ${selectedRoom.name} photograph`
                  : "Next room category"
              }
              className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-paper text-ink shadow-md transition-colors duration-200 hover:bg-cream cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>
            <span className="ml-1 rounded-full bg-walnut-deep/65 px-2.5 py-1 backdrop-blur-xs font-sans text-xs font-semibold tracking-[0.08em] text-ivory-text">
              {hasMultiplePhotos
                ? `${String(safePhotoIndex + 1).padStart(2, "0")} / ${String(
                    activePhotos.length
                  ).padStart(2, "0")}`
                : `${selectedRoom.index} / 0${rooms.length}`}
            </span>
          </div>
        </div>

        {/* Subtle thumbnail pills when the selected room has multiple actual photos */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-taupe-light/85">
            Actual {selectedRoom.name} photograph — Five Arrowz Hotel.
          </p>
          {hasMultiplePhotos && (
            <div className="flex items-center gap-1.5" role="group" aria-label={`${selectedRoom.name} photos`}>
              {activePhotos.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setPhotoIndex(idx)}
                  aria-label={`View photo ${idx + 1} of ${selectedRoom.name}`}
                  aria-current={idx === safePhotoIndex ? "true" : undefined}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-250 cursor-pointer",
                    idx === safePhotoIndex
                      ? "w-5 bg-rooms-cta"
                      : "w-1.5 bg-ivory-text/40 hover:bg-ivory-text/70"
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MIDDLE: Four Selectable Room Categories */}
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
              onClick={() => onSelectIndex(index)}
              className={cn(
                "w-full flex items-center justify-between gap-2.5 sm:gap-4 px-3.5 sm:px-4 py-3 sm:py-3.5 rounded-[5px] text-left transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer",
                isSelected
                  ? "bg-taupe-active text-ink shadow-[0_6px_18px_rgba(30,20,14,0.2)]"
                  : "bg-transparent text-ivory-text/90 hover:bg-walnut-deep/35 hover:text-ivory-text"
              )}
            >
              <div className="flex items-baseline gap-2.5 sm:gap-3.5 min-w-0">
                <span
                  className={cn(
                    "font-sans text-xs font-semibold tracking-[0.06em] shrink-0",
                    isSelected ? "text-ink" : "text-taupe-light/85"
                  )}
                >
                  {room.index}
                </span>
                <span
                  className={cn(
                    "font-sans text-[14px] sm:text-[15px] truncate",
                    isSelected ? "font-semibold text-ink" : "font-medium"
                  )}
                >
                  {room.name}
                </span>
              </div>

              <span
                className={cn(
                  "font-sans text-[13.5px] sm:text-sm shrink-0 whitespace-nowrap",
                  isSelected
                    ? "text-ink font-bold"
                    : "text-ivory-text font-medium"
                )}
              >
                {formatShortPrice(room.tariff)}
                <span
                  className={cn(
                    "text-[11px] sm:text-xs ml-1",
                    isSelected
                      ? "text-ink-muted font-medium"
                      : "text-taupe-light/85 font-normal"
                  )}
                >
                  / tariff
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* RIGHT: Selected Room Details & Warm Cream CTA */}
      <div
        id="selected-room-panel"
        role="tabpanel"
        aria-live="polite"
        className="lg:col-span-3 border-t border-ivory-text/18 pt-6 lg:border-t-0 lg:pt-0 lg:border-l lg:border-ivory-text/20 lg:pl-7 space-y-5"
      >
        <div className="space-y-2.5">
          <h3 className="font-editorial text-3xl sm:text-[34px] font-medium text-ivory-text leading-tight">
            {selectedRoom.name}
          </h3>
          <p className="text-sm text-taupe-light leading-relaxed body-pretty">
            {selectedRoom.summary}
          </p>
        </div>

        <ul className="space-y-1.5 text-xs text-ivory-text/90">
          {selectedRoom.highlights.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-rooms-cta shrink-0"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="pt-2 space-y-1">
          <div className="flex items-baseline gap-1.5">
            <span className="font-editorial text-4xl font-medium text-ivory-text leading-none">
              {formatShortPrice(selectedRoom.tariff)}
            </span>
            <span className="text-xs text-taupe-light">/ tariff</span>
          </div>
          <p className="text-xs text-taupe-light">
            Extra person: {formatShortPrice(HOTEL_INFO.extraPersonTariff)} |{" "}
            {HOTEL_INFO.taxNote}
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => onEnquireRoom(selectedRoom.name)}
            className="group w-full inline-flex items-center justify-center gap-2.5 bg-rooms-cta text-ink px-5 py-3.5 rounded-[5px] font-sans text-sm font-semibold transition-colors duration-250 hover:bg-cream active:scale-[0.985] cursor-pointer"
          >
            <span>Enquire About This Room</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
