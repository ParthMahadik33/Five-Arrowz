"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Phone, Menu, X } from "lucide-react";
import { HOTEL_INFO, NAV_LINKS } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

interface NavbarProps {
  onOpenBooking: () => void;
  onMobileMenuChange?: (open: boolean) => void;
}

export function Navbar({ onOpenBooking, onMobileMenuChange }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("#home");

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 48);
        setPastHero(y > window.innerHeight * 0.72);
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
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    onMobileMenuChange?.(mobileOpen);
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, onMobileMenuChange]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-40 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled
            ? "bg-walnut/96 backdrop-blur-md border-b border-ivory/10 py-3"
            : "bg-transparent py-5 sm:py-6 lg:py-7"
        )}
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14 flex lg:grid lg:grid-cols-[1fr_auto_1fr] items-center justify-between gap-6">
          {/* Left: Five Arrowz Hotel Logo */}
          <a
            href="#home"
            aria-label="Five Arrowz Hotel — Home"
            className="relative z-50 flex items-center shrink-0 justify-self-start py-0.5 pr-2 transition-opacity duration-300 hover:opacity-90"
          >
            <Image
              src="/assets/images/logo.png"
              alt="Five Arrowz Hotel logo"
              width={200}
              height={158}
              priority
              className={cn(
                "w-auto object-contain transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                scrolled
                  ? "h-12 sm:h-14 lg:h-[60px]"
                  : "h-[58px] sm:h-[72px] lg:h-[90px] xl:h-[96px]"
              )}
            />
          </a>

          {/* Center: Navigation Links */}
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
                    "relative py-1.5 text-[14.5px] font-normal transition-colors duration-300",
                    isActive
                      ? "text-brass-light"
                      : "text-ivory/88 hover:text-brass-light"
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "pointer-events-none absolute left-0 right-0 -bottom-0.5 flex flex-col items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isActive ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
                    )}
                    aria-hidden="true"
                  >
                    <span className="h-[4px] w-[4px] border-t border-l border-brass-light rotate-45 -mb-[2.5px]" />
                    <span className="h-[1px] w-full bg-brass-light" />
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Right: Phone Contact + Clear Navigation / Compact Sticky Booking Action */}
          <div className="flex items-center justify-self-end gap-5 xl:gap-7">
            <a
              href={HOTEL_INFO.phones[0].href}
              className="group hidden sm:inline-flex items-center gap-2 text-[14px] text-ivory/88 transition-colors duration-300 hover:text-brass-light whitespace-nowrap"
              aria-label={`Call Five Arrowz Hotel at ${HOTEL_INFO.phones[0].display}`}
            >
              <Phone
                className="h-3.5 w-3.5 text-brass-light transition-transform duration-300 group-hover:scale-105"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span className="relative after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:scale-x-0 after:bg-brass-light/70 after:origin-left after:transition-transform after:duration-300 group-hover:after:scale-x-100">
                {HOTEL_INFO.phones[0].display}
              </span>
            </a>

            {/* Clear Nav Booking Action — transitions into compact sticky button once scrolled past Hero */}
            <button
              type="button"
              onClick={onOpenBooking}
              className={cn(
                "hidden lg:inline-flex items-center justify-center font-sans text-[13.5px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer whitespace-nowrap",
                pastHero
                  ? "bg-ivory text-ink px-4 py-2 rounded-[4px] hover:bg-sand"
                  : "border-b border-brass-light/75 pb-0.5 text-ivory hover:text-brass-light hover:border-brass-light"
              )}
            >
              {pastHero ? "Check Availability" : "Book Stay"}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="relative z-50 lg:hidden inline-flex h-10 w-10 items-center justify-center text-ivory transition-colors duration-300 hover:text-brass-light cursor-pointer"
            >
              <span className="sr-only">
                {mobileOpen ? "Close navigation" : "Open navigation"}
              </span>
              {mobileOpen ? (
                <X className="h-6 w-6" strokeWidth={1.5} />
              ) : (
                <Menu className="h-6 w-6" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-height Animated Mobile Navigation Drawer */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobileOpen}
        className={cn(
          "fixed inset-0 z-30 lg:hidden bg-walnut-deep/97 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between px-8 pt-28 pb-10",
          mobileOpen
            ? "opacity-100 pointer-events-auto translate-y-0"
            : "opacity-0 pointer-events-none -translate-y-4"
        )}
      >
        <nav aria-label="Mobile Navigation" className="flex flex-col space-y-5">
          {NAV_LINKS.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              style={{
                transitionDelay: mobileOpen ? `${idx * 55}ms` : "0ms",
              }}
              className={cn(
                "font-editorial text-4xl font-normal transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                activeSection === item.href
                  ? "text-brass-light"
                  : "text-ivory hover:text-brass-light",
                mobileOpen
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-6"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="border-t border-ivory/12 pt-7 space-y-5">
          <div className="space-y-2 text-sm text-sand/80">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-brass-light">
              24-Hour Front Desk
            </p>
            <div className="flex flex-col gap-1.5">
              {HOTEL_INFO.phones.map((phone) => (
                <a
                  key={phone.raw}
                  href={phone.href}
                  className="inline-flex items-center gap-2.5 text-ivory hover:text-brass-light transition-colors"
                >
                  <Phone
                    className="h-3.5 w-3.5 text-brass-light"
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
            className="w-full bg-ivory text-ink py-3.5 px-5 rounded-[4px] text-sm font-medium transition-colors duration-300 hover:bg-sand cursor-pointer"
          >
            Check Availability
          </button>
        </div>
      </div>
    </>
  );
}
