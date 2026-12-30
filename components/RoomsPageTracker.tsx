"use client";

import { useEffect, useRef } from "react";
import { parseTariffInr, trackViewRoom } from "@/lib/analytics";
import { ROOM_CATEGORIES } from "@/lib/hotel-data";

/**
 * Fires `view_room` once per room card as the visitor views it on `/rooms`,
 * keeping `app/rooms/page.tsx` a statically rendered Server Component.
 */
export function RoomsPageTracker() {
  const viewedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const elements = ROOM_CATEGORIES.map((room) => ({
      room,
      el: document.getElementById(room.id),
    })).filter((entry): entry is { room: (typeof ROOM_CATEGORIES)[number]; el: HTMLElement } =>
      Boolean(entry.el)
    );

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const roomId = entry.target.id;
          if (viewedRef.current.has(roomId)) continue;
          const room = ROOM_CATEGORIES.find((r) => r.id === roomId);
          if (!room) continue;
          viewedRef.current.add(roomId);
          trackViewRoom({
            roomId: room.id,
            roomName: room.name,
            tariffInr: parseTariffInr(room.tariff),
            source: "rooms_page",
          });
        }
      },
      { threshold: 0.35 }
    );

    elements.forEach(({ el }) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}
