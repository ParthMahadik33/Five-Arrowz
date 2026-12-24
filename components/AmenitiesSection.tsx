import { AMENITY_GROUPS } from "@/lib/hotel-data";
import { FiveArrowzMark } from "@/components/FiveArrowzMotif";

export function AmenitiesSection() {
  return (
    <section
      id="amenities"
      aria-labelledby="amenities-heading"
      className="bg-walnut text-ivory py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left Sticky Editorial Index Header */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <FiveArrowzMark size="md" tone="dark" />
            <h2
              id="amenities-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[52px] font-normal leading-[1.08] tracking-[-0.015em] text-ivory heading-balance"
            >
              House services &amp; facilities
            </h2>
            <p className="text-sm sm:text-[15px] leading-[1.85] text-sand/80 max-w-sm body-pretty">
              Practical comforts maintained across the property — from
              round-the-clock room service and airport transfers to conference
              and banquet spaces on Andheri-Kurla Road.
            </p>
          </div>

          {/* Right: Pure Typographic Hospitality Directory on Deep Walnut */}
          <div className="lg:col-span-7 lg:col-start-6 divide-y divide-ivory/12 border-t border-b border-ivory/12">
            {AMENITY_GROUPS.map((group, groupIndex) => (
              <div
                key={group.id}
                className="py-10 sm:py-12 first:pt-8 lg:first:pt-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-7">
                  <div className="flex items-baseline gap-4">
                    <span className="font-sans text-xs font-medium tracking-[0.14em] text-brass-light">
                      0{groupIndex + 1}
                    </span>
                    <h3 className="font-editorial text-3xl sm:text-[34px] font-normal text-ivory">
                      {group.title}
                    </h3>
                  </div>
                  <p className="text-xs text-sand/75 sm:text-right max-w-xs">
                    {group.subtitle}
                  </p>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3.5 pl-0 sm:pl-9">
                  {group.items.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-baseline gap-3 text-sm sm:text-[15px] text-ivory/88 leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="h-[3px] w-[3px] shrink-0 translate-y-[-3px] rotate-45 bg-brass-light/85"
                      />
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
