"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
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
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<
    "idle" | "error" | "sent"
  >("idle");

  const currentYear = new Date().getFullYear();

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus("error");
      return;
    }
    setNewsletterStatus("sent");
    setNewsletterEmail("");
  };

  return (
    <footer className="bg-walnut-footer text-ivory-text pb-28 lg:pb-0">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 pt-12 sm:pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 pb-10 sm:pb-12 border-b border-ivory-text/16">
          {/* Column 1: Five Arrowz Logo */}
          <div className="md:col-span-3 flex flex-col justify-start">
            <a href="#home" className="inline-block w-fit">
              <Image
                src="/assets/images/logo.png"
                alt="Five Arrowz Hotel logo"
                width={150}
                height={118}
                className="h-16 w-auto object-contain"
              />
            </a>
          </div>

          {/* Column 2: Quick Links */}
          <div className="md:col-span-2 md:border-l md:border-ivory-text/18 md:pl-7 space-y-3.5">
            <p className="font-sans text-xs font-semibold tracking-[0.04em] text-ivory-text">
              Quick Links
            </p>
            <nav
              aria-label="Footer Navigation"
              className="grid grid-cols-2 sm:flex sm:flex-col gap-y-2.5 gap-x-4 sm:gap-y-2"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-taupe-light transition-colors duration-200 hover:text-ivory-text w-fit"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Column 3: Contact Info & Address */}
          <div className="md:col-span-4 md:border-l md:border-ivory-text/18 md:pl-7 space-y-3.5">
            <p className="font-sans text-xs font-semibold tracking-[0.04em] text-ivory-text">
              Contact
            </p>
            <div className="space-y-2.5 text-sm text-taupe-light">
              <div className="flex items-start gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0 mt-0.5 text-ivory-text"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-0.5">
                  {HOTEL_INFO.phones.map((phone) => (
                    <a
                      key={phone.raw}
                      href={phone.href}
                      data-analytics-placement="footer"
                      className="text-ivory-text/92 hover:text-ivory-text transition-colors w-fit"
                    >
                      {phone.display}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail
                  className="h-4 w-4 shrink-0 mt-0.5 text-ivory-text"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <a
                  href={HOTEL_INFO.emailHref}
                  className="text-ivory-text/92 hover:text-ivory-text transition-colors break-all"
                >
                  {HOTEL_INFO.email}
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin
                  className="h-4 w-4 shrink-0 mt-0.5 text-ivory-text"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <address className="not-italic leading-relaxed text-xs sm:text-[13px]">
                  {HOTEL_INFO.address}
                </address>
              </div>
            </div>
          </div>

          {/* Column 4: Stay Updated */}
          <div className="md:col-span-3 md:border-l md:border-ivory-text/18 md:pl-7 space-y-3.5">
            <p className="font-sans text-xs font-semibold tracking-[0.04em] text-ivory-text">
              Stay Updated
            </p>
            <p className="text-xs text-taupe-light leading-relaxed">
              Get updates on offers and stays.
            </p>
            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="flex items-stretch"
            >
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus !== "idle") setNewsletterStatus("idle");
                }}
                placeholder="Enter your email"
                className="min-w-0 flex-1 bg-walnut-deep/45 border border-ivory-text/28 border-r-0 rounded-l-[4px] px-3.5 py-2.5 text-base sm:text-xs text-ivory-text placeholder:text-taupe-light/65 focus:outline-none focus:border-paper"
              />
              <button
                type="submit"
                aria-label="Request stay updates"
                className="inline-flex h-11 w-11 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-r-[4px] bg-paper text-ink transition-colors duration-200 hover:bg-cream cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </form>
            {newsletterStatus === "error" && (
              <p className="text-[11px] text-ivory-text/90" role="alert">
                Please enter a valid email address.
              </p>
            )}
            {newsletterStatus === "sent" && (
              <p className="text-[11px] text-taupe-light leading-relaxed">
                Thank you. For immediate seasonal tariff enquiries, contact{" "}
                <a
                  href={HOTEL_INFO.emailHref}
                  className="underline underline-offset-2 text-ivory-text"
                >
                  {HOTEL_INFO.email}
                </a>
                .
              </p>
            )}
          </div>
        </div>

        {/* Internal Discovery Guides (SEO / GEO / AEO Crawl Architecture) */}
        <div className="py-4 border-b border-ivory-text/14 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-taupe-light/85">
          <span className="font-semibold uppercase tracking-[0.14em] text-[10.5px] text-ivory-text/75">
            Guides:
          </span>
          <Link href="/rooms" className="hover:text-ivory-text transition-colors">
            Rooms &amp; Tariffs
          </Link>
          <Link href="/location" className="hover:text-ivory-text transition-colors">
            Location &amp; Metro
          </Link>
          <Link href="/faq" className="hover:text-ivory-text transition-colors">
            FAQ
          </Link>
          <Link
            href="/hotel-near-mumbai-airport"
            className="hover:text-ivory-text transition-colors"
          >
            Near Mumbai Airport
          </Link>
          <Link
            href="/hotel-near-bkc"
            className="hover:text-ivory-text transition-colors"
          >
            Near BKC &amp; Juhu Beach
          </Link>
        </div>

        {/* Bottom Copyright & Legal Links */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-taupe-light/85">
          <p className="text-[13px]">
            &copy; {currentYear} Hotel Five Arrowz. All rights reserved. Managed
            by Touchwood Hospitalities.
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setPolicyModal("privacy")}
              className="hover:text-ivory-text transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true" className="text-ivory-text/30">
              |
            </span>
            <button
              type="button"
              onClick={() => setPolicyModal("terms")}
              className="hover:text-ivory-text transition-colors cursor-pointer"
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
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bronze">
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
                direct assistance, contact our 24-hours front desk at{" "}
                <a
                  href={HOTEL_INFO.phones[1].href}
                  className="text-walnut-btn underline underline-offset-4"
                >
                  {HOTEL_INFO.phones[1].display}
                </a>{" "}
                or{" "}
                <a
                  href={HOTEL_INFO.emailHref}
                  className="text-walnut-btn underline underline-offset-4"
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
