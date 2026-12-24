import { BedDouble, Clock, Plane } from "lucide-react";

const EXPERIENCE_HIGHLIGHTS = [
  {
    title: "Airport Convenience",
    description:
      "Conveniently positioned on Andheri-Kurla Road near Mumbai International Airport.",
    icon: Plane,
  },
  {
    title: "24-Hour Hospitality",
    description:
      "Round-the-clock front desk and room service, always at your service.",
    icon: Clock,
  },
  {
    title: "Comfortable Rooms",
    description:
      "Well-appointed, air-conditioned rooms designed for a restful stay.",
    icon: BedDouble,
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-ivory text-ink pt-20 sm:pt-24 lg:pt-28 pb-16 sm:pb-20 lg:pb-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Experience Label + Display Heading + Terracotta Accent Bar */}
          <div className="lg:col-span-6 space-y-5 lg:pr-8">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-terracotta">
              The Five Arrowz Experience
            </p>

            <h2
              id="about-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[50px] font-normal leading-[1.1] tracking-[-0.015em] text-ink heading-balance"
            >
              Comfort, Convenience, &amp; Warm Hospitality
            </h2>

            <div
              aria-hidden="true"
              className="h-[2px] w-12 bg-terracotta pt-0"
            />
          </div>

          {/* Right: Three Concise Highlights Separated by Subtle Vertical Divider */}
          <div className="lg:col-span-6 lg:border-l lg:border-gold/45 lg:pl-12 xl:pl-14">
            <ul className="space-y-6 sm:space-y-7">
              {EXPERIENCE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex items-start gap-5">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/55 text-gold mt-0.5"
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-sans text-[15px] sm:text-base font-semibold text-ink leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm text-taupe leading-relaxed body-pretty">
                        {item.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
