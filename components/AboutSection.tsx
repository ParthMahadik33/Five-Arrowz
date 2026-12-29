import { BedDouble, Plane, Wifi } from "lucide-react";

function Icon24Hours({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M21 12a9 9 0 1 1-2.64-6.36"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path
        d="M21 4.5V8.5H17"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="11.5"
        y="15"
        textAnchor="middle"
        fill="currentColor"
        fontSize="8.2"
        fontWeight="700"
        fontFamily="var(--font-dm-sans), sans-serif"
      >
        24
      </text>
    </svg>
  );
}

const TOP_STRIP_ITEMS = [
  { label: "Airport Convenience", icon: Plane },
  { label: "24-Hours Hospitality", icon: Icon24Hours },
  { label: "Comfortable Rooms", icon: BedDouble },
  { label: "Free Wi-Fi", icon: Wifi },
] as const;

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-cream text-ink pt-8 sm:pt-12 lg:pt-24 pb-14 sm:pb-18 lg:pb-22"
    >
      <div className="mx-auto max-w-[1220px] px-4 sm:px-8 lg:px-12">
        {/* 4-Item Compact Highlight Row Directly Below Booking Bar */}
        <ul
          aria-label="Key Hotel Highlights"
          className="grid grid-cols-2 lg:grid-cols-4 pb-8 sm:pb-12 mb-8 sm:mb-12 border-b border-ink/12"
        >
          {TOP_STRIP_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <li
                key={item.label}
                className={`flex items-center justify-start sm:justify-center gap-2.5 sm:gap-3 px-2.5 sm:px-4 py-3.5 lg:py-1 border-ink/15 ${
                  idx % 2 === 1 ? "border-l" : ""
                } ${idx >= 2 ? "border-t lg:border-t-0" : ""} ${
                  idx > 0 ? "lg:border-l" : ""
                }`}
              >
                <Icon
                  className="h-5 w-5 sm:h-[22px] sm:w-[22px] shrink-0 text-ink"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <span className="font-sans text-[12.5px] sm:text-[14px] font-semibold text-ink leading-snug">
                  {item.label}
                </span>
              </li>
            );
          })}
        </ul>

        {/* Editorial Two-Column Experience Statement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
          {/* Left: Label with Horizontal Hairline + Display Heading */}
          <div className="lg:col-span-6 space-y-3 sm:space-y-3.5 lg:pr-6">
            <div className="flex items-center gap-3">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">
                The Five Arrowz Experience
              </p>
              <span
                aria-hidden="true"
                className="h-[1.5px] w-9 bg-bronze shrink-0"
              />
            </div>

            <h2
              id="about-heading"
              className="font-editorial text-[34px] sm:text-[44px] lg:text-[48px] font-medium leading-[1.1] tracking-[-0.015em] text-ink heading-balance"
            >
              Comfort, Convenience
              <br />
              &amp; Warm Hospitality.
            </h2>
          </div>

          {/* Right: Clean Vertical Hairline Divider + Grounded Factual Copy */}
          <div className="lg:col-span-6 lg:border-l lg:border-ink/28 lg:pl-12 xl:pl-14">
            <p className="font-sans text-[15px] sm:text-base font-medium leading-[1.7] text-ink max-w-md body-pretty">
              Well-appointed rooms, thoughtful amenities, and a prime location
              on Andheri-Kurla Road, Mumbai — close to the International
              Airport, BKC Consulates, Juhu Beach, and Metro connectivity.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
