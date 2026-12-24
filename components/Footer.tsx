"use client";

import { useState } from "react";
import Image from "next/image";
import { HOTEL_INFO, NAV_LINKS } from "@/lib/hotel-data";
import { FiveArrowzMark } from "@/components/FiveArrowzMotif";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function Footer() {
  const [policyModal, setPolicyModal] = useState<"policies" | "privacy" | null>(
    null
  );
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-walnut text-ivory pb-16 lg:pb-0">
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-14 pb-14 border-b border-ivory/12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-5">
            <a href="#home" className="inline-block">
              <Image
                src="/assets/images/logo.png"
                alt="Five Arrowz Hotel logo"
                width={150}
                height={118}
                className="h-16 w-auto object-contain"
              />
            </a>
            <p className="text-sm text-sand/80 leading-[1.8] max-w-sm">
              {HOTEL_INFO.name} &mdash; {HOTEL_INFO.tagline}. Well-appointed
              air-conditioned accommodation in Sakinaka, Mumbai.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-3 space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-brass-light">
              Explore
            </p>
            <nav
              aria-label="Footer Navigation"
              className="flex flex-col space-y-2.5"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-ivory/82 transition-colors duration-300 hover:text-brass-light w-fit"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#location"
                className="text-sm text-ivory/82 transition-colors duration-300 hover:text-brass-light w-fit"
              >
                Location
              </a>
            </nav>
          </div>

          {/* Verified Contact Details */}
          <div className="md:col-span-4 space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-brass-light">
              Address &amp; Contact
            </p>
            <address className="not-italic text-sm text-sand/80 leading-[1.8]">
              {HOTEL_INFO.address}
            </address>
            <div className="space-y-1.5 text-sm">
              {HOTEL_INFO.phones.map((phone) => (
                <div key={phone.raw}>
                  <a
                    href={phone.href}
                    className="text-ivory/90 transition-colors hover:text-brass-light"
                  >
                    {phone.display}
                  </a>
                </div>
              ))}
              <div className="pt-1">
                <a
                  href={HOTEL_INFO.emailHref}
                  className="text-ivory/90 transition-colors hover:text-brass-light"
                >
                  {HOTEL_INFO.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Policies */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-sand/70">
          <div className="flex items-center gap-3.5">
            <FiveArrowzMark size="xs" tone="dark" />
            <p>
              &copy; {currentYear} {HOTEL_INFO.name}, Sakinaka, Mumbai.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setPolicyModal("policies")}
              className="hover:text-ivory transition-colors cursor-pointer"
            >
              Stay &amp; Tariff Notes
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal("privacy")}
              className="hover:text-ivory transition-colors cursor-pointer"
            >
              Enquiry Privacy
            </button>
          </div>
        </div>
      </div>

      {/* Stay Notes / Privacy Dialog (Warm Ivory Surface) */}
      <Dialog
        open={policyModal !== null}
        onOpenChange={(open) => {
          if (!open) setPolicyModal(null);
        }}
      >
        <DialogContent>
          <DialogHeader className="mb-4 pr-8">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-brass">
              {HOTEL_INFO.name}
            </p>
            <DialogTitle>
              {policyModal === "policies"
                ? "Stay & Tariff Information"
                : "Enquiry Privacy Notice"}
            </DialogTitle>
            <DialogDescription>
              {policyModal === "policies"
                ? "Key information as listed on the hotel tariff board."
                : "How your booking enquiry information is handled."}
            </DialogDescription>
          </DialogHeader>

          {policyModal === "policies" ? (
            <div className="space-y-4 text-sm text-ink/85 leading-relaxed">
              <p>
                <strong className="font-medium text-ink">
                  Check-in &amp; Check-out:
                </strong>{" "}
                Standard check-in is at {HOTEL_INFO.checkIn} and check-out is at{" "}
                {HOTEL_INFO.checkOut}.
              </p>
              <p>
                <strong className="font-medium text-ink">
                  Tariffs &amp; Taxes:
                </strong>{" "}
                Displayed room tariffs and extra-person charges (
                {HOTEL_INFO.extraPersonTariff}) are subject to applicable taxes.
                Please confirm rate basis, meal inclusions, and current
                availability directly with our front desk prior to arrival.
              </p>
              <p>
                <strong className="font-medium text-ink">Payments:</strong>{" "}
                Major credit cards are accepted at the property.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-ink/85 leading-relaxed">
              <p>
                Details entered into the booking enquiry form are used solely to
                prepare your room availability and tariff enquiry for{" "}
                {HOTEL_INFO.name}.
              </p>
              <p>
                No payment card numbers are collected on this website. For
                direct assistance, contact our reception at{" "}
                <a
                  href={HOTEL_INFO.phones[0].href}
                  className="text-brass underline underline-offset-4 hover:text-ink"
                >
                  {HOTEL_INFO.phones[0].display}
                </a>{" "}
                or{" "}
                <a
                  href={HOTEL_INFO.emailHref}
                  className="text-brass underline underline-offset-4 hover:text-ink"
                >
                  {HOTEL_INFO.email}
                </a>
                .
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </footer>
  );
}
