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

export function HomeClient() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<string | undefined>(
    undefined
  );

  const openBookingModal = useCallback((roomName?: string) => {
    setSelectedRoom(roomName);
    setModalOpen(true);
  }, []);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#D9AD56] focus:text-[#211710] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-widest"
      >
        Skip to main content
      </a>

      <Navbar onOpenBooking={() => openBookingModal()} />

      <main id="main-content">
        <Hero onOpenBooking={() => openBookingModal()} />
        <AboutSection />
        <EditorialStatement />
        <RoomsSection onEnquireRoom={(name) => openBookingModal(name)} />
        <AmenitiesSection />
        <GallerySection />
        <LocationSection />
        <ContactSection />
      </main>

      <Footer />

      <BookingModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        defaultRoom={selectedRoom}
      />
    </>
  );
}
