"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import { WhatsAppNavIcon } from "@/components/WhatsAppNavIcon";
import { buildWhatsAppHrefForPhone } from "@/lib/booking";
import { HOTEL_INFO, NAV_LINKS } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

interface NavbarProps {
  onOpenBooking: () => void;
  onMobileMenuChange?: (open: boolean) => void;
  revealed?: boolean;
}

export function Navbar({
  onOpenBooking,
  onMobileMenuChange,
  revealed = true,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("#home");

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      {
        rootMargin: "-22% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    onMobileMenuChange?.(mobileOpen);
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, onMobileMenuChange]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-40 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled
            ? "bg-cream/96 backdrop-blur-md border-b border-ink/12 py-2.5 sm:py-3"
            : "bg-transparent py-3.5 sm:py-5 lg:py-5",
          revealed
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none"
        )}
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 flex lg:grid lg:grid-cols-[1fr_auto_1fr] items-center justify-between gap-3 sm:gap-4">
          {/* Left: Original Five Arrowz Logo (dark ink for light header) */}
          <a
            href="#home"
            aria-label="Five Arrowz Hotel — Home"
            className="relative z-50 flex items-center shrink-0 justify-self-start transition-opacity duration-300 hover:opacity-85"
          >
            <Image
              src="/assets/images/logo-dark.png"
              alt="Five Arrowz Hotel logo"
              width={185}
              height={146}
              priority
              className={cn(
                "w-auto object-contain transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                scrolled
                  ? "h-11 sm:h-13 lg:h-14"
                  : "h-12 sm:h-16 lg:h-[74px]"
              )}
            />
          </a>

          {/* Center: Bold, Crisp Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-self-center gap-8 xl:gap-10"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative py-1.5 text-[14.5px] transition-colors duration-300",
                    isActive
                      ? "font-semibold text-ink"
                      : "font-medium text-ink/85 hover:text-ink"
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-0 right-0 -bottom-0.5 h-[2px] bg-ink transition-transform duration-300 origin-left",
                      isActive ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </a>
              );
            })}
          </nav>

          {/* Right: WhatsApp Contact + Deep Espresso "Book Your Stay" CTA */}
          <div className="flex items-center justify-self-end gap-2 sm:gap-4 xl:gap-6">
            <a
              href={buildWhatsAppHrefForPhone(HOTEL_INFO.phones[1].raw)}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-placement="header"
              aria-label="Chat with Five Arrowz Hotel on WhatsApp"
              title="Chat with Five Arrowz Hotel on WhatsApp"
              className="group hidden md:inline-flex items-center gap-2 text-[14px] font-semibold text-ink transition-colors duration-300 hover:text-walnut-btn whitespace-nowrap cursor-pointer"
            >
              <WhatsAppNavIcon className="h-[21px] w-[21px] shrink-0 transition-transform duration-250 group-hover:scale-105" />
              <span>{HOTEL_INFO.phones[1].display}</span>
            </a>

            {/* Compact one-tap transparent WhatsApp icon for mobile navbar */}
            <a
              href={buildWhatsAppHrefForPhone(HOTEL_INFO.phones[1].raw)}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-placement="header_mobile"
              aria-label="Chat with Five Arrowz Hotel on WhatsApp"
              title="Chat with Five Arrowz Hotel on WhatsApp"
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <WhatsAppNavIcon className="h-[24px] w-[24px]" />
            </a>

            <button
              type="button"
              onClick={onOpenBooking}
              className="group hidden sm:inline-flex items-center gap-2 bg-header-btn text-cream px-4 py-2.5 rounded-[5px] text-[13.5px] font-medium transition-colors duration-300 hover:bg-walnut-btn-hover cursor-pointer whitespace-nowrap"
            >
              <span>Book Your Stay</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="relative z-50 lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-[5px] text-ink transition-colors duration-300 hover:text-walnut-btn cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-6 w-6" strokeWidth={2} />
              ) : (
                <Menu className="h-6 w-6" strokeWidth={2} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        id="mobile-nav-drawer"
        data-lenis-prevent
        aria-hidden={!mobileOpen}
        className={cn(
          "fixed inset-0 z-30 lg:hidden bg-cream/98 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between overflow-y-auto px-6 sm:px-8 pt-24 sm:pt-28 pb-[max(2rem,env(safe-area-inset-bottom))]",
          mobileOpen
            ? "opacity-100 pointer-events-auto translate-y-0"
            : "opacity-0 pointer-events-none -translate-y-4"
        )}
      >
        <nav aria-label="Mobile Navigation" className="flex flex-col space-y-4 sm:space-y-5">
          {NAV_LINKS.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              style={{
                transitionDelay: mobileOpen ? `${idx * 45}ms` : "0ms",
              }}
              className={cn(
                "font-editorial text-3xl sm:text-4xl font-medium py-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                activeSection === item.href
                  ? "text-walnut-btn"
                  : "text-ink hover:text-walnut-btn",
                mobileOpen
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-5"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="border-t border-ink/14 mt-8 pt-6 space-y-5">
          <div className="space-y-2 text-sm text-ink-muted">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              24-Hours Front Desk
            </p>
            <div className="flex flex-col gap-2">
              {HOTEL_INFO.phones.map((phone) => (
                <a
                  key={phone.raw}
                  href={phone.href}
                  data-analytics-placement="mobile_drawer"
                  className="inline-flex items-center gap-2.5 py-0.5 font-medium text-ink hover:text-walnut-btn transition-colors"
                >
                  <Phone
                    className="h-4 w-4 text-ink"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  {phone.display}
                </a>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenBooking();
            }}
            className="w-full inline-flex items-center justify-center gap-2 bg-walnut-btn text-cream py-3.5 px-5 rounded-[5px] text-sm font-medium transition-colors duration-300 hover:bg-walnut-btn-hover cursor-pointer"
          >
            <span>Book Your Stay</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
