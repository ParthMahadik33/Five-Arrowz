"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Wind,
  Droplets,
  Wifi,
  Tv,
  Coffee,
  PhoneCall,
  Sparkles,
  Clock,
  Bell,
  Plane,
  CheckCircle2,
  Shirt,
  Briefcase,
  Compass,
  Ticket,
  Stethoscope,
  Utensils,
  Users,
  Car,
  ArrowUpDown,
  ShieldCheck,
  CreditCard,
  type LucideIcon,
} from "lucide-react";
import { AMENITY_GROUPS } from "@/lib/hotel-data";

gsap.registerPlugin(ScrollTrigger);

const AMENITY_ICONS: Record<string, LucideIcon> = {
  Wind,
  Droplets,
  Wifi,
  Tv,
  Coffee,
  PhoneCall,
  Sparkles,
  Clock,
  Bell,
  Plane,
  CheckCircle2,
  Shirt,
  Briefcase,
  Compass,
  Ticket,
  Stethoscope,
  Utensils,
  Users,
  Car,
  ArrowUpDown,
  ShieldCheck,
  CreditCard,
};

export function AmenitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".amenity-column", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="amenities"
      ref={sectionRef}
      aria-labelledby="amenities-heading"
      className="bg-[#1A120C] border-t border-[#F6F0E6]/8 py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        <div className="max-w-2xl space-y-4 mb-16 sm:mb-20">
          <p className="text-xs uppercase tracking-[0.3em] text-[#D9AD56]">
            Amenities &amp; Services
          </p>
          <h2
            id="amenities-heading"
            className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.06] text-[#F6F0E6] heading-balance"
          >
            Considered Care for{" "}
            <span className="italic text-[#E9C77D]">Every Journey</span>
          </h2>
          <p className="text-sm sm:text-[15px] leading-[1.8] text-[#A99A8A] body-pretty">
            From airport transfers and 24-hour reception to conference facilities
            and round-the-clock room service, every essential is close at hand.
          </p>
        </div>

        {/* Three open editorial columns — zero boxes, zero icon fills */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-14 lg:gap-16">
          {AMENITY_GROUPS.map((group) => (
            <div
              key={group.id}
              className="amenity-column border-t border-[#D9AD56]/35 pt-8 space-y-6"
            >
              <div className="space-y-2">
                <h3 className="font-editorial text-3xl font-normal text-[#F6F0E6]">
                  {group.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#A99A8A] leading-relaxed">
                  {group.subtitle}
                </p>
              </div>

              <ul className="space-y-4 pt-1">
                {group.items.map((item) => {
                  const Icon = AMENITY_ICONS[item.icon] ?? Sparkles;
                  return (
                    <li
                      key={item.label}
                      className="group flex items-start gap-3.5 text-sm sm:text-[15px] text-[#F6F0E6]/88 transition-colors duration-300 hover:text-[#F6F0E6]"
                    >
                      <Icon
                        className="h-[18px] w-[18px] shrink-0 mt-0.5 text-[#D9AD56]/90 transition-transform duration-300 group-hover:translate-x-0.5"
                        strokeWidth={1.45}
                        aria-hidden="true"
                      />
                      <span className="leading-snug">{item.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
