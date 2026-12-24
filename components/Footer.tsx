"use client";

import { useState } from "react";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { HOTEL_INFO, NAV_LINKS } from "@/lib/hotel-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function Footer() {
  const [policyModal, setPolicyModal] = useState<"privacy" | "terms" | null>(
    null
  );
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-espresso text-ivory pb-16 lg:pb-0">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 pt-14 sm:pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-ivory/12">
          {/* Left: Five Arrowz Logo */}
          <div className="md:col-span-4 space-y-4">
            <a href="#home" className="inline-block">
              <Image
                src="/assets/images/logo.png"
                alt="Five Arrowz Hotel logo"
                width={150}
                height={118}
                className="h-16 w-auto object-contain"
              />
            </a>
            <p className="text-sm text-taupe-light leading-relaxed max-w-xs">
              {HOTEL_INFO.name} &mdash; {HOTEL_INFO.tagline}. Comfortable
              air-conditioned accommodation in Sakinaka, Mumbai.
            </p>
          </div>

          {/* Middle: Quick Links */}
          <div className="md:col-span-3 md:border-l md:border-ivory/12 md:pl-8 space-y-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ivory">
              Quick Links
            </p>
            <nav
              aria-label="Footer Navigation"
              className="flex flex-col space-y-2.5"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-taupe-light transition-colors duration-200 hover:text-gold-pale w-fit"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Right: Verified Contact Information & Address */}
          <div className="md:col-span-5 space-y-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-ivory">
              Contact Us
            </p>
            <div className="space-y-3 text-sm text-taupe-light">
              <div className="flex items-start gap-3">
                <Phone
                  className="h-4 w-4 shrink-0 mt-0.5 text-gold-soft"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {HOTEL_INFO.phones.map((phone, idx) => (
                    <span key={phone.raw} className="inline-flex items-center">
                      {idx > 0 && <span className="mr-3 text-ivory/30">/</span>}
                      <a
                        href={phone.href}
                        className="text-ivory/90 hover:text-gold-pale transition-colors"
                      >
                        {phone.display}
                      </a>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="h-4 w-4 shrink-0 mt-0.5 text-gold-soft"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <a
                  href={HOTEL_INFO.emailHref}
                  className="text-ivory/90 hover:text-gold-pale transition-colors"
                >
                  {HOTEL_INFO.email}
                </a>
              </div>

              <div className="flex items-start gap-3">
                <MapPin
                  className="h-4 w-4 shrink-0 mt-0.5 text-gold-soft"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <address className="not-italic leading-relaxed">
                  {HOTEL_INFO.address}
                </address>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Links */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-taupe-light/85">
          <p>
            &copy; {currentYear} {HOTEL_INFO.name}. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setPolicyModal("privacy")}
              className="hover:text-ivory transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true" className="text-ivory/25">
              |
            </span>
            <button
              type="button"
              onClick={() => setPolicyModal("terms")}
              className="hover:text-ivory transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Privacy Policy / Terms & Conditions Dialog */}
      <Dialog
        open={policyModal !== null}
        onOpenChange={(open) => {
          if (!open) setPolicyModal(null);
        }}
      >
        <DialogContent>
          <DialogHeader className="mb-4 pr-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
              {HOTEL_INFO.name}
            </p>
            <DialogTitle>
              {policyModal === "privacy"
                ? "Privacy Policy"
                : "Terms & Conditions"}
            </DialogTitle>
            <DialogDescription>
              {policyModal === "privacy"
                ? "How guest enquiry details are handled."
                : "Verified tariff board and stay guidelines."}
            </DialogDescription>
          </DialogHeader>

          {policyModal === "privacy" ? (
            <div className="space-y-4 text-sm text-ink/85 leading-relaxed">
              <p>
                Information entered into the booking enquiry form is used solely
                to prepare your direct stay enquiry for {HOTEL_INFO.name}.
              </p>
              <p>
                No payment card numbers are collected on this website. For
                direct assistance, contact our 24-hour front desk at{" "}
                <a
                  href={HOTEL_INFO.phones[0].href}
                  className="text-terracotta underline underline-offset-4"
                >
                  {HOTEL_INFO.phones[0].display}
                </a>{" "}
                or{" "}
                <a
                  href={HOTEL_INFO.emailHref}
                  className="text-terracotta underline underline-offset-4"
                >
                  {HOTEL_INFO.email}
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-ink/85 leading-relaxed">
              <p>
                <strong className="font-semibold text-ink">
                  Check-in &amp; Check-out:
                </strong>{" "}
                Standard check-in is at {HOTEL_INFO.checkIn} and check-out is at{" "}
                {HOTEL_INFO.checkOut}.
              </p>
              <p>
                <strong className="font-semibold text-ink">
                  Tariffs &amp; Taxes:
                </strong>{" "}
                Displayed room tariffs and extra-person charges (
                {HOTEL_INFO.extraPersonTariff}) are subject to applicable taxes.
                Room availability, rate basis, and inclusions are confirmed
                directly by the hotel front desk upon enquiry.
              </p>
              <p>
                <strong className="font-semibold text-ink">Payments:</strong>{" "}
                Major credit cards are accepted at the property.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </footer>
  );
}
