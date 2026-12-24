"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Phone, Menu, X } from "lucide-react";
import { HOTEL_INFO, NAV_LINKS } from "@/lib/hotel-data";
import { cn } from "@/lib/utils";

interface NavbarProps {
  onOpenBooking: () => void;
}

export function Navbar({ onOpenBooking }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("#home");

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 48);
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
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-40 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled
            ? "bg-[#19110B]/94 backdrop-blur-md border-b border-[#F6F0E6]/10 py-3"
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
                  ? "h-12 sm:h-14 lg:h-[62px]"
                  : "h-[58px] sm:h-[72px] lg:h-[92px] xl:h-[98px]"
              )}
            />
          </a>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-self-center gap-9 xl:gap-11"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative py-1.5 text-[14px] font-normal tracking-[0.04em] transition-colors duration-300",
                    isActive
                      ? "text-[#E9C77D]"
                      : "text-[#F6F0E6]/88 hover:text-[#E9C77D]"
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#D9AD56] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left",
                      isActive ? "scale-x-100" : "scale-x-0"
                    )}
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </nav>

          {/* Right: Subtle Phone Contact Link + Mobile Drawer Trigger */}
          <div className="flex items-center justify-self-end gap-5">
            <a
              href={HOTEL_INFO.phones[0].href}
              className="group hidden sm:inline-flex items-center gap-2.5 text-[14px] lg:text-[15px] tracking-[0.03em] text-[#F6F0E6]/92 transition-colors duration-300 hover:text-[#E9C77D]"
              aria-label={`Call Five Arrowz Hotel at ${HOTEL_INFO.phones[0].display}`}
            >
              <Phone
                className="h-4 w-4 text-[#D9AD56] transition-transform duration-300 group-hover:scale-105"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span className="relative after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:scale-x-0 after:bg-[#D9AD56]/70 after:origin-left after:transition-transform after:duration-300 group-hover:after:scale-x-100">
                {HOTEL_INFO.phones[0].display}
              </span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="relative z-50 lg:hidden inline-flex h-10 w-10 items-center justify-center text-[#F6F0E6] transition-colors duration-300 hover:text-[#D9AD56] cursor-pointer"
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
          "fixed inset-0 z-30 lg:hidden bg-[#17100B]/96 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between px-8 pt-28 pb-10",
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
                "font-editorial text-4xl font-normal tracking-wide transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                activeSection === item.href
                  ? "text-[#D9AD56]"
                  : "text-[#F6F0E6] hover:text-[#E9C77D]",
                mobileOpen
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-6"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="border-t border-[#F6F0E6]/12 pt-7 space-y-5">
          <div className="space-y-2 text-sm text-[#A99A8A]">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#D9AD56]">
              24-Hour Front Desk
            </p>
            <div className="flex flex-col gap-1.5">
              {HOTEL_INFO.phones.map((phone) => (
                <a
                  key={phone.raw}
                  href={phone.href}
                  className="inline-flex items-center gap-2.5 text-[#F6F0E6] hover:text-[#D9AD56] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#D9AD56]" aria-hidden="true" />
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
            className="w-full bg-[#D9AD56] text-[#211710] py-3.5 px-5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-300 hover:bg-[#E9C77D] cursor-pointer"
          >
            Book Now / Check Availability
          </button>
        </div>
      </div>
    </>
  );
}
