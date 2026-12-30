"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ROOM_CATEGORIES } from "@/lib/hotel-data";
import { RoomSelector } from "@/components/RoomSelector";
import { parseTariffInr, trackViewRoom } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

interface RoomsSectionProps {
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  onEnquireRoom: (roomName: string) => void;
}

export function RoomsSection({
  selectedIndex,
  onSelectIndex,
  onEnquireRoom,
}: RoomsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const inViewRef = useRef(false);
  const viewedRoomIdsRef = useRef<Set<string>>(new Set());

  // Track `view_room` once per room category when the Rooms section is in view
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const emitCurrentRoomView = (source: "homepage_rooms" | "room_selector") => {
      const room = ROOM_CATEGORIES[selectedIndex];
      if (!room || viewedRoomIdsRef.current.has(room.id)) return;
      viewedRoomIdsRef.current.add(room.id);
      trackViewRoom({
        roomId: room.id,
        roomName: room.name,
        tariffInr: parseTariffInr(room.tariff),
        source,
      });
    };

    if (inViewRef.current) {
      emitCurrentRoomView("room_selector");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          inViewRef.current = true;
          emitCurrentRoomView("homepage_rooms");
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [selectedIndex]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // 2. EXPERIENCE TO ROOMS — EXPANDING TAUPE PANEL (Scrubbed, zero layout shift)
      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          ".rooms-expanding-panel",
          {
            clipPath: "inset(0% 4.5% 0% 4.5% round 14px)",
          },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 92%",
              end: "top 22%",
              scrub: 0.65,
            },
          }
        );

        gsap.fromTo(
          ".rooms-content-stage",
          { y: 24, opacity: 0.84 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 88%",
              end: "top 32%",
              scrub: 0.65,
            },
          }
        );
      });

      mm.add("(max-width: 767px)", () => {
        gsap.fromTo(
          ".rooms-expanding-panel",
          {
            clipPath: "inset(0% 2.5% 0% 2.5% round 10px)",
          },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 94%",
              end: "top 35%",
              scrub: 0.55,
            },
          }
        );
      });

      // 3a. ROOMS TO GALLERY — SHARED ELEMENT HANDOFF (Exit glide on selected room photo)
      gsap.to(".rooms-shared-photo", {
        y: 22,
        scale: 0.97,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "bottom 92%",
          end: "bottom 25%",
          scrub: 0.7,
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      id="rooms"
      ref={sectionRef}
      aria-labelledby="rooms-heading"
      className="relative bg-cream text-ivory-text py-16 sm:py-20 lg:py-22 overflow-x-clip"
    >
      {/* Expanding Architectural Taupe Background Panel */}
      <div
        aria-hidden="true"
        className="rooms-expanding-panel pointer-events-none absolute inset-0 bg-taupe-band will-change-[clip-path]"
      />

      <div className="rooms-content-stage relative z-10 mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 will-change-transform">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5 mb-8 sm:mb-12">
          <div className="space-y-1.5">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-taupe-light/85">
              Our Rooms
            </p>
            <h2
              id="rooms-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[48px] font-normal leading-[1.08] tracking-[-0.015em] text-ivory-text"
            >
              Choose Your Room
            </h2>
          </div>

          <p className="text-sm text-taupe-light max-w-sm leading-relaxed body-pretty">
            Four distinct room categories, each designed for comfort,
            convenience, and a relaxed stay in Mumbai.
          </p>
        </div>

        <RoomSelector
          rooms={ROOM_CATEGORIES}
          selectedIndex={selectedIndex}
          onSelectIndex={onSelectIndex}
          onEnquireRoom={onEnquireRoom}
        />
      </div>
    </section>
  );
}
