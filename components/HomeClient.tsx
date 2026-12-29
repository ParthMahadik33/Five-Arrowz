"use client";

import { useCallback, useState } from "react";
import { CinematicIntro } from "@/components/CinematicIntro";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { AboutSection } from "@/components/AboutSection";
import { RoomsSection } from "@/components/RoomsSection";
import { AmenitiesSection } from "@/components/AmenitiesSection";
import { GallerySection } from "@/components/GallerySection";
import { LocationSection } from "@/components/LocationSection";
import { Footer } from "@/components/Footer";
import { BookingModal } from "@/components/BookingModal";
import { MobileStickyBooking } from "@/components/MobileStickyBooking";
import { getDefaultBookingDates, resolveRoomOption } from "@/lib/booking";
import { ROOM_CATEGORIES } from "@/lib/hotel-data";
import type { BookingDraft } from "@/lib/validations";

export function HomeClient() {
  const [introRevealed, setIntroRevealed] = useState(false);
  const [preloadHeroVideo, setPreloadHeroVideo] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Shared selected room state connecting RoomSelector -> GallerySection
  const [selectedRoomIndex, setSelectedRoomIndex] = useState(
    ROOM_CATEGORIES.length > 1 ? 1 : 0
  );
  const [bookingDraft, setBookingDraft] = useState<
    Partial<BookingDraft> | undefined
  >(undefined);

  const selectedRoom = ROOM_CATEGORIES[selectedRoomIndex] ?? ROOM_CATEGORIES[0];

  const handleIntroRevealStart = useCallback(() => {
    setPreloadHeroVideo(true);
    setIntroRevealed(true);
  }, []);

  const handlePreloadHero = useCallback(() => {
    setPreloadHeroVideo(true);
  }, []);

  const openBookingModal = useCallback((draft?: Partial<BookingDraft>) => {
    setBookingDraft(draft);
    setModalOpen(true);
  }, []);

  const openRoomEnquiry = useCallback((roomName: string) => {
    const defaults = getDefaultBookingDates();
    setBookingDraft({
      checkIn: defaults.checkIn,
      checkOut: defaults.checkOut,
      adults: 2,
      children: 0,
      roomPreference: resolveRoomOption(roomName),
    });
    setModalOpen(true);
  }, []);

  return (
    <>
      {/* Stage 1: Full-screen cinematic arrival intro (fades seamlessly into Stage 2) */}
      <CinematicIntro
        onRevealStart={handleIntroRevealStart}
        onPreloadNext={handlePreloadHero}
      />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-walnut-btn focus:text-cream focus:px-4 focus:py-2 focus:text-xs focus:font-medium"
      >
        Skip to main content
      </a>

      <Navbar
        onOpenBooking={() => openBookingModal()}
        onMobileMenuChange={setMobileMenuOpen}
        revealed={introRevealed}
      />

      <main id="main-content">
        <Hero
          onCheckAvailability={(draft) => openBookingModal(draft)}
          revealed={introRevealed}
          preloadVideo={preloadHeroVideo}
        />
        <AboutSection />
        <RoomsSection
          selectedIndex={selectedRoomIndex}
          onSelectIndex={setSelectedRoomIndex}
          onEnquireRoom={openRoomEnquiry}
        />
        <AmenitiesSection />
        <GallerySection selectedRoom={selectedRoom} />
        <LocationSection />
      </main>

      <Footer />

      <MobileStickyBooking
        onOpenBooking={() => openBookingModal()}
        hidden={!introRevealed || modalOpen || mobileMenuOpen}
      />

      <BookingModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialDraft={bookingDraft}
      />
    </>
  );
}
