"use client";

import { ROOM_CATEGORIES } from "@/lib/hotel-data";
import { RoomSelector } from "@/components/RoomSelector";
import { FiveArrowzCrestDivider } from "@/components/FiveArrowzMotif";

interface RoomsSectionProps {
  onEnquireRoom: (roomName: string) => void;
}

export function RoomsSection({ onEnquireRoom }: RoomsSectionProps) {
  return (
    <section
      id="rooms"
      aria-labelledby="rooms-heading"
      className="bg-sand text-ink pt-16 sm:pt-20 pb-24 sm:pb-32 lg:pb-36"
    >
      <FiveArrowzCrestDivider
        label="Accommodation & Tariffs"
        tone="light"
        className="mb-12 sm:mb-16"
      />

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        {/* Restrained Editorial Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-end mb-10 sm:mb-14">
          <div className="lg:col-span-6">
            <h2
              id="rooms-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-normal leading-[1.06] tracking-[-0.015em] text-ink heading-balance"
            >
              Rooms &amp; Accommodation
            </h2>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-sm sm:text-[15px] text-ink/78 leading-[1.8] body-pretty">
              Explore all five air-conditioned room categories side by side.
              Select any category to view its tariff and verified stay
              essentials, then enquire directly with reception.
            </p>
          </div>
        </div>

        {/* Interactive Split-Screen Room Selector */}
        <RoomSelector
          rooms={ROOM_CATEGORIES}
          onEnquireRoom={onEnquireRoom}
        />
      </div>
    </section>
  );
}
