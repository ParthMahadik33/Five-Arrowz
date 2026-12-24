"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HOTEL_INFO, ROOM_CATEGORIES } from "@/lib/hotel-data";
import { RoomCard } from "@/components/RoomCard";

gsap.registerPlugin(ScrollTrigger);

interface RoomsSectionProps {
  onEnquireRoom: (roomName: string) => void;
}

export function RoomsSection({ onEnquireRoom }: RoomsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".room-row", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="rooms"
      ref={sectionRef}
      aria-labelledby="rooms-heading"
      className="bg-[#211710] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        {/* Editorial Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 sm:mb-16">
          <div className="max-w-xl space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-[#D9AD56]">
              Accommodation &amp; Tariff
            </p>
            <h2
              id="rooms-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.06] text-[#F6F0E6] heading-balance"
            >
              Five Categories of{" "}
              <span className="italic text-[#E9C77D]">Quiet Comfort</span>
            </h2>
          </div>

          <p className="text-sm sm:text-[15px] text-[#A99A8A] max-w-md leading-[1.8] body-pretty">
            Each air-conditioned stay combines understated contemporary interiors
            with dependable everyday amenities. Select a category below to send
            a direct stay enquiry.
          </p>
        </div>

        {/* Open Horizontal Editorial Ledger */}
        <div className="border-b border-[#F6F0E6]/12">
          {ROOM_CATEGORIES.map((room) => (
            <RoomCard key={room.id} room={room} onEnquire={onEnquireRoom} />
          ))}
        </div>

        {/* Verified Tariff Board Footnote */}
        <div className="mt-10 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs sm:text-[13px] text-[#A99A8A] leading-relaxed">
          <p className="text-[#F6F0E6]/85">
            Extra Person:{" "}
            <span className="text-[#E9C77D] font-medium">
              {HOTEL_INFO.extraPersonTariff}
            </span>
            <span className="mx-3 text-[#D9AD56]/40">&middot;</span>
            Check-in: {HOTEL_INFO.checkIn}
            <span className="mx-3 text-[#D9AD56]/40">&middot;</span>
            Check-out: {HOTEL_INFO.checkOut}
            <span className="mx-3 text-[#D9AD56]/40">&middot;</span>
            {HOTEL_INFO.taxNote}
          </p>
          <p className="max-w-md md:text-right text-[#A99A8A]/85">
            Please confirm current rate basis, inclusions, and availability with
            our reception desk when enquiring.
          </p>
        </div>
      </div>
    </section>
  );
}
