"use client";

import { ROOM_CATEGORIES } from "@/lib/hotel-data";
import { RoomSelector } from "@/components/RoomSelector";

interface RoomsSectionProps {
  onEnquireRoom: (roomName: string) => void;
}

export function RoomsSection({ onEnquireRoom }: RoomsSectionProps) {
  return (
    <section
      id="rooms"
      aria-labelledby="rooms-heading"
      className="bg-espresso text-ivory py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Top Row: Left Heading + Right Supporting Line */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="space-y-2">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-soft">
              Our Rooms
            </p>
            <h2
              id="rooms-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[48px] font-normal leading-[1.08] tracking-[-0.015em] text-ivory"
            >
              Choose Your Room
            </h2>
          </div>

          <p className="text-sm text-taupe-light max-w-sm leading-relaxed body-pretty">
            Five distinct room categories, each designed for comfort,
            convenience, and a relaxed stay in Mumbai.
          </p>
        </div>

        {/* 3-Part Interactive Room Selector */}
        <RoomSelector rooms={ROOM_CATEGORIES} onEnquireRoom={onEnquireRoom} />
      </div>
    </section>
  );
}
