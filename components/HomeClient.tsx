"use client";

import { useCallback, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { AboutSection } from "@/components/AboutSection";
import { EditorialStatement } from "@/components/EditorialStatement";
import { RoomsSection } from "@/components/RoomsSection";
import { AmenitiesSection } from "@/components/AmenitiesSection";
import { GallerySection } from "@/components/GallerySection";
import { LocationSection } from "@/components/LocationSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { BookingModal } from "@/components/BookingModal";
import { MobileStickyBooking } from "@/components/MobileStickyBooking";
import { FiveArrowzProgressRail } from "@/components/FiveArrowzMotif";
import { getDefaultBookingDates, resolveRoomOption } from "@/lib/booking";
import type { BookingDraft } from "@/lib/validations";

export function HomeClient() {
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookingDraft, setBookingDraft] = useState<
    Partial<BookingDraft> | undefined
  >(undefined);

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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-walnut focus:text-ivory focus:px-4 focus:py-2 focus:text-xs focus:font-medium"
      >
        Skip to main content
      </a>

      <Navbar
        onOpenBooking={() => openBookingModal()}
        onMobileMenuChange={setMobileMenuOpen}
      />
      <FiveArrowzProgressRail />

      <main id="main-content">
        <Hero
          onOpenBooking={() => openBookingModal()}
          onCheckAvailability={(draft) => openBookingModal(draft)}
        />
        <AboutSection />
        <EditorialStatement />
        <RoomsSection onEnquireRoom={openRoomEnquiry} />
        <AmenitiesSection />
        <GallerySection />
        <LocationSection />
        <ContactSection />
      </main>

      <Footer />

      <MobileStickyBooking
        onOpenBooking={() => openBookingModal()}
        hidden={modalOpen || mobileMenuOpen}
      />

      <BookingModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialDraft={bookingDraft}
      />
    </>
  );
}
