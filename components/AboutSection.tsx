import Image from "next/image";
import { HOTEL_INFO } from "@/lib/hotel-data";
import { FiveArrowzCrestDivider } from "@/components/FiveArrowzMotif";
import { EditorialImageReveal } from "@/components/EditorialImageReveal";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-ivory text-ink pt-16 sm:pt-20 pb-20 sm:pb-28 lg:pb-32"
    >
      <FiveArrowzCrestDivider
        label="Sakinaka, Mumbai"
        tone="light"
        className="mb-14 sm:mb-20"
      />

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Vertical Architectural Room Photograph */}
          <div className="lg:col-span-5">
            <figure className="space-y-3.5">
              <EditorialImageReveal className="relative aspect-[4/5] w-full bg-sand">
                <Image
                  src="/assets/images/room-bed-wide.jpg"
                  alt="Air-conditioned guest room at Five Arrowz Hotel Sakinaka featuring walnut panelling, upholstered headboard, and warm bedside sconces"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />
              </EditorialImageReveal>
              <figcaption className="flex items-center justify-between gap-4 text-xs text-taupe">
                <span>Safed Pool, Andheri-Kurla Road</span>
                <span className="text-ink/75">Guest Room</span>
              </figcaption>
            </figure>
          </div>

          {/* Right: Editorial Dossier on Warm Ivory */}
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-8 space-y-8">
            <h2
              id="about-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.08] tracking-[-0.015em] text-ink heading-balance"
            >
              A quiet address on Andheri-Kurla Road
            </h2>

            <div className="space-y-5 text-[15px] sm:text-base leading-[1.82] text-ink/85 max-w-xl body-pretty">
              <p>
                Five Arrowz Hotel sits at Ahuja Center in Sakinaka, positioned
                for business travellers, visiting families, and guests arriving
                through Mumbai&apos;s International Airport.
              </p>
              <p className="text-taupe">
                Inside, natural walnut panelling and calm air-conditioned rooms
                meet practical round-the-clock hospitality — a 24-hour front
                desk, room service, free Wi-Fi, laundry care, travel assistance,
                and airport pickup support.
              </p>
            </div>

            {/* Minimal Architectural Key-Facts Baseline */}
            <dl className="pt-8 border-t border-ink/14 grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <dt className="text-xs font-medium text-taupe">Check-in</dt>
                <dd className="font-editorial text-2xl sm:text-[28px] text-ink mt-1.5">
                  {HOTEL_INFO.checkIn}
                </dd>
              </div>
              <div className="border-l border-ink/12 pl-6">
                <dt className="text-xs font-medium text-taupe">Check-out</dt>
                <dd className="font-editorial text-2xl sm:text-[28px] text-ink mt-1.5">
                  {HOTEL_INFO.checkOut}
                </dd>
              </div>
              <div className="border-l border-ink/12 pl-6">
                <dt className="text-xs font-medium text-taupe">Categories</dt>
                <dd className="font-editorial text-2xl sm:text-[28px] text-brass mt-1.5">
                  Five Tiers
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
