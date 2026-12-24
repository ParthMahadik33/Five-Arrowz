"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { RoomCategory } from "@/lib/hotel-data";

interface RoomCardProps {
  room: RoomCategory;
  onEnquire: (roomName: string) => void;
}

export function RoomCard({ room, onEnquire }: RoomCardProps) {
  return (
    <article className="room-row group border-t border-[#F6F0E6]/12 py-10 sm:py-12 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#D9AD56]/40">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Editorial Room Still */}
        <div className="lg:col-span-4">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#17100B]">
            <Image
              src={room.image}
              alt={room.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
          </div>
        </div>

        {/* Flowing Room Copy */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-baseline gap-4">
            <span className="text-xs font-medium tracking-[0.24em] text-[#D9AD56]">
              {room.index}
            </span>
            <h3 className="font-editorial text-3xl sm:text-[36px] font-normal leading-tight text-[#F6F0E6] transition-colors duration-300 group-hover:text-[#E9C77D]">
              {room.name}
            </h3>
          </div>

          <p className="text-sm sm:text-[15px] leading-[1.75] text-[#A99A8A] body-pretty max-w-lg">
            {room.summary}
          </p>

          <p className="text-xs tracking-[0.04em] text-[#F6F0E6]/72 pt-1 leading-relaxed">
            {room.highlights.join("  ·  ")}
          </p>
        </div>

        {/* Tariff & Uncluttered Action */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col items-end justify-between lg:items-end lg:justify-center gap-4 pt-2 lg:pt-0">
          <div className="text-left lg:text-right">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A99A8A]">
              Displayed Tariff
            </p>
            <p className="font-editorial text-3xl sm:text-4xl font-normal text-[#E9C77D] mt-0.5">
              {room.tariff}
            </p>
            <p className="text-[11px] text-[#A99A8A]/85 mt-0.5">
              Taxes as applicable
            </p>
          </div>

          <button
            type="button"
            onClick={() => onEnquire(room.name)}
            className="inline-flex items-center gap-2 border-b border-[#D9AD56]/70 pb-1 text-xs font-medium uppercase tracking-[0.2em] text-[#F6F0E6] transition-all duration-300 hover:border-[#E9C77D] hover:text-[#E9C77D] cursor-pointer"
          >
            <span>Enquire</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-[#D9AD56] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}
