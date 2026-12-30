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

const WHY_CHOOSE_ITEMS = [
  {
    index: "01",
    title: "Airport, BKC & Metro Connectivity",
    description:
      "Located on Andheri-Kurla Road, close to Mumbai International Airport, BKC, Juhu Beach, and Marol Metro, Aqua Line (Airport Metro) & Sakinaka Metro Line.",
  },
  {
    index: "02",
    title: "24-Hours Front Desk & Room Service",
    description:
      "Round-the-clock reception, room service, airport pickup & drop assistance, travel desk, and luggage storage for every arrival window.",
  },
  {
    index: "03",
    title: "Five Air-Conditioned Room Categories",
    description:
      "Well-appointed rooms from Arrowz Classic (₹3,999/-) to Arrowz Royal Suite (₹7,499/-) with free Wi-Fi, hot & cold water, and daily housekeeping.",
  },
  {
    index: "04",
    title: "Parking, Security & Business Ready",
    description:
      "Spacious free car parking, conference & banquet facilities, elevator access, CCTV security, and major credit cards accepted.",
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-cream text-ink pt-8 sm:pt-12 lg:pt-24 pb-14 sm:pb-18 lg:pb-22 overflow-x-clip"
    >
      <div className="w-full px-5 md:px-[4vw] lg:px-[5.5vw]">
        {/* 4-Item Compact Highlight Row Directly Below Booking Bar */}
        <ul
          aria-label="Key Hotel Highlights"
          className="w-full grid grid-cols-2 lg:grid-cols-4 pb-8 sm:pb-12 mb-8 sm:mb-12 border-b border-ink/12"
        >
          {TOP_STRIP_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <li
                key={item.label}
                className={`flex items-center justify-start sm:justify-center gap-2.5 sm:gap-3 px-2.5 sm:px-5 lg:px-6 py-3.5 lg:py-1 border-ink/15 ${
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
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 xl:gap-16 items-center">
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
          <div className="lg:col-span-6 lg:border-l lg:border-ink/28 lg:pl-12 xl:pl-16">
            <p className="font-sans text-[15px] sm:text-base font-medium leading-[1.7] text-ink max-w-[54ch] body-pretty">
              Well-appointed rooms, thoughtful amenities, and a prime location
              on Andheri-Kurla Road, Mumbai — close to the International
              Airport, BKC, Juhu Beach, and Metro connectivity.
            </p>
          </div>
        </div>

        {/* Why Choose Us — Full-Width Editorial 4-Pillar Strip */}
        <div
          id="why-choose-us"
          className="w-full mt-12 sm:mt-14 pt-10 sm:pt-12 border-t border-ink/14"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">
                  Why Choose Us
                </p>
                <span
                  aria-hidden="true"
                  className="h-[1.5px] w-9 bg-bronze shrink-0"
                />
              </div>
              <h3 className="font-editorial text-[28px] sm:text-[34px] font-medium leading-[1.12] tracking-[-0.015em] text-ink">
                Thoughtful Comfort, Built Around Your Journey.
              </h3>
            </div>
            <p className="font-sans text-xs sm:text-[13px] text-ink-muted max-w-sm sm:text-right leading-relaxed">
              Practical hospitality on Andheri-Kurla Road for transit, business,
              and family stays in Mumbai.
            </p>
          </div>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-ink/14">
            {WHY_CHOOSE_ITEMS.map((item, idx) => (
              <div
                key={item.index}
                className={`py-6 sm:py-7 lg:py-8 space-y-2.5 border-ink/14 ${
                  idx > 0 ? "border-t sm:border-t-0" : ""
                } ${
                  idx % 2 === 1
                    ? "sm:border-l sm:pl-7 lg:pl-8 xl:pl-10"
                    : "sm:pr-7 lg:pr-8 xl:pr-10"
                } ${idx >= 2 ? "sm:border-t lg:border-t-0" : ""} ${
                  idx > 0
                    ? "lg:border-l lg:pl-8 xl:pl-10"
                    : "lg:pl-0 xl:pl-0"
                } ${
                  idx < WHY_CHOOSE_ITEMS.length - 1
                    ? "lg:pr-8 xl:pr-10"
                    : "lg:pr-0 xl:pr-0"
                }`}
              >
                <p className="font-sans text-[11px] font-semibold tracking-[0.16em] text-bronze">
                  {item.index}
                </p>
                <h4 className="font-editorial text-[21px] sm:text-[22px] font-medium leading-[1.2] text-ink">
                  {item.title}
                </h4>
                <p className="font-sans text-[13px] leading-[1.65] text-ink-muted max-w-[38ch] body-pretty">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
