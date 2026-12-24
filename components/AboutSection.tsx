"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HOTEL_INFO } from "@/lib/hotel-data";

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".about-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="bg-[#211710] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
          {/* Editorial Copy */}
          <div className="lg:col-span-5 space-y-7">
            <p className="about-reveal text-xs uppercase tracking-[0.3em] text-[#D9AD56]">
              Sakinaka &middot; Mumbai
            </p>

            <h2
              id="about-heading"
              className="about-reveal font-editorial text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.06] text-[#F6F0E6] heading-balance"
            >
              Stay Close.{" "}
              <span className="italic text-[#E9C77D]">Stay Comfortable.</span>
            </h2>

            <p className="about-reveal text-[15px] sm:text-base leading-[1.85] text-[#F6F0E6]/82 body-pretty">
              Welcome to Five Arrowz Hotel. Situated on Andheri-Kurla Road in
              Sakinaka, Mumbai, the hotel offers well-appointed air-conditioned
              rooms designed for restful business trips, family visits, and
              convenient airport stopovers.
            </p>

            <p className="about-reveal text-[15px] sm:text-base leading-[1.85] text-[#A99A8A] body-pretty">
              Guests enjoy attentive everyday conveniences including a 24-hour
              front desk, round-the-clock room service, complimentary Wi-Fi,
              laundry services, travel assistance, and airport transfer support.
            </p>

            {/* Quiet unboxed hairline details */}
            <div className="about-reveal pt-6 border-t border-[#F6F0E6]/12 flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#A99A8A]">
                  Check-in
                </p>
                <p className="font-editorial text-2xl text-[#F6F0E6] mt-1">
                  {HOTEL_INFO.checkIn}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#A99A8A]">
                  Check-out
                </p>
                <p className="font-editorial text-2xl text-[#F6F0E6] mt-1">
                  {HOTEL_INFO.checkOut}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#A99A8A]">
                  Reception
                </p>
                <p className="font-editorial text-2xl text-[#E9C77D] mt-1">
                  24 Hours
                </p>
              </div>
            </div>
          </div>

          {/* Unboxed Architectural Photograph */}
          <div className="lg:col-span-7 lg:pl-6 about-reveal">
            <figure className="space-y-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#17100B]">
                <Image
                  src="/assets/images/room-bed-wide.jpg"
                  alt="Well-appointed air-conditioned guest room with walnut wood panelling, soft headboard, and bedside lighting at Five Arrowz Hotel Sakinaka"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                />
              </div>
              <figcaption className="flex items-center justify-between gap-4 text-xs text-[#A99A8A] tracking-[0.08em]">
                <span>Warm walnut panelling, concealed cove light &amp; crisp linens</span>
                <span className="hidden sm:inline uppercase tracking-[0.2em] text-[#D9AD56]/80">
                  Andheri-Kurla Road
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
