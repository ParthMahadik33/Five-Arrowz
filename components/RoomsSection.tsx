"use client";

import { useState } from "react";
import Image from "next/image";
import { HOTEL_INFO, ROOM_CATEGORIES } from "@/lib/hotel-data";
import { RoomCard } from "@/components/RoomCard";
import { FiveArrowzCrestDivider } from "@/components/FiveArrowzMotif";

interface RoomsSectionProps {
  onEnquireRoom: (roomName: string) => void;
}

export function RoomsSection({ onEnquireRoom }: RoomsSectionProps) {
  const [activeId, setActiveId] = useState<string>(ROOM_CATEGORIES[0].id);

  const activeRoom =
    ROOM_CATEGORIES.find((r) => r.id === activeId) ?? ROOM_CATEGORIES[0];

  return (
    <section
      id="rooms"
      aria-labelledby="rooms-heading"
      className="bg-sand text-ink pt-16 sm:pt-20 pb-24 sm:pb-32 lg:pb-36"
    >
      <FiveArrowzCrestDivider
        label="Accommodation & Tariffs"
        tone="light"
        className="mb-14 sm:mb-20"
      />

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        {/* Asymmetric Masthead */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-14 sm:mb-20">
          <div className="lg:col-span-6">
            <h2
              id="rooms-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[58px] font-normal leading-[1.06] tracking-[-0.015em] text-ink heading-balance"
            >
              Five Room Categories
            </h2>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-sm sm:text-[15px] text-ink/78 leading-[1.82] body-pretty">
              Every stay is air-conditioned and supported by 24-hour reception,
              free Wi-Fi, television, and tea &amp; coffee facilities. Select a
              category to inspect or enquire directly with our desk.
            </p>
          </div>
        </div>

        {/* Signature Interactive Five-Tier Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Desktop Sticky Synchronized Frame */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
            <figure className="space-y-4">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory">
                {ROOM_CATEGORIES.map((room) => {
                  const visible = room.id === activeRoom.id;
                  return (
                    <Image
                      key={room.id}
                      src={room.image}
                      alt={room.imageAlt}
                      fill
                      sizes="42vw"
                      className={`object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        visible
                          ? "opacity-100 scale-100"
                          : "opacity-0 scale-[1.03] pointer-events-none"
                      }`}
                    />
                  );
                })}
              </div>

              <figcaption className="flex items-baseline justify-between gap-4 border-t border-ink/14 pt-4">
                <div>
                  <span className="text-xs font-medium tracking-[0.14em] text-brass">
                    {activeRoom.index} / 05
                  </span>
                  <p className="font-editorial text-2xl text-ink mt-0.5">
                    {activeRoom.name}
                  </p>
                </div>
                <span className="font-editorial text-xl text-taupe">
                  {activeRoom.tariff}
                </span>
              </figcaption>
            </figure>
          </div>

          {/* Right: Five-Tier Typographic Tariff Ledger */}
          <div className="lg:col-span-7 border-b border-ink/14">
            {ROOM_CATEGORIES.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                isActive={room.id === activeRoom.id}
                onSelect={() => setActiveId(room.id)}
                onEnquire={onEnquireRoom}
              />
            ))}
          </div>
        </div>

        {/* Verified Tariff Board Footnote */}
        <div className="mt-10 sm:mt-12 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs sm:text-[13px] text-taupe leading-relaxed">
          <p className="text-ink/85">
            Extra Person:{" "}
            <span className="text-walnut font-semibold">
              {HOTEL_INFO.extraPersonTariff}
            </span>
            <span className="mx-3 text-ink/30">&middot;</span>
            Check-in: {HOTEL_INFO.checkIn}
            <span className="mx-3 text-ink/30">&middot;</span>
            Check-out: {HOTEL_INFO.checkOut}
            <span className="mx-3 text-ink/30">&middot;</span>
            {HOTEL_INFO.taxNote}
          </p>
          <p className="max-w-md md:text-right text-taupe">
            Please confirm rate basis, meal inclusions, and live availability
            with reception when enquiring.
          </p>
        </div>
      </div>
    </section>
  );
}
