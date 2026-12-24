import { HOTEL_INFO } from "@/lib/hotel-data";
import { BookingForm } from "@/components/BookingForm";
import { FiveArrowzCrestDivider } from "@/components/FiveArrowzMotif";

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-ivory text-ink pt-16 sm:pt-20 pb-24 sm:pb-32 lg:pb-36"
    >
      <FiveArrowzCrestDivider
        label="Reservations Desk"
        tone="light"
        className="mb-14 sm:mb-20"
      />

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        {/* Top Editorial Masthead */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-12 sm:pb-14 border-b border-ink/12 mb-12 sm:mb-16">
          <div className="lg:col-span-6">
            <h2
              id="contact-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.06] tracking-[-0.015em] text-ink heading-balance"
            >
              Direct desk enquiry
            </h2>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-taupe mb-1.5">
                24-Hour Front Desk
              </p>
              <div className="flex flex-col gap-0.5">
                {HOTEL_INFO.phones.map((phone) => (
                  <a
                    key={phone.raw}
                    href={phone.href}
                    className="font-editorial text-2xl text-ink transition-colors duration-300 hover:text-brass w-fit"
                  >
                    {phone.display}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-taupe mb-1.5">Email</p>
              <a
                href={HOTEL_INFO.emailHref}
                className="text-sm text-ink/90 transition-colors duration-300 hover:text-brass"
              >
                {HOTEL_INFO.email}
              </a>
            </div>
          </div>
        </div>

        {/* Lower Split: Desk Note Left, Hairline Form Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 space-y-5">
            <p className="text-sm sm:text-[15px] leading-[1.82] text-ink/78 body-pretty">
              Share your dates, preferred room category, and any airport
              transfer requirements. Our reception desk confirms current room
              availability, taxes, and stay inclusions directly.
            </p>
            <p className="text-xs text-taupe leading-relaxed pt-3 border-t border-ink/12">
              Standard check-in is at {HOTEL_INFO.checkIn} and check-out at{" "}
              {HOTEL_INFO.checkOut}. Major credit cards are accepted at the
              hotel.
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <BookingForm idPrefix="section-enquiry" />
          </div>
        </div>
      </div>
    </section>
  );
}
