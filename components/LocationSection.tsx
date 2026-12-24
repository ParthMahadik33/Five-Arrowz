import { HOTEL_INFO } from "@/lib/hotel-data";
import {
  DirectionalCue,
  FiveArrowzCrestDivider,
} from "@/components/FiveArrowzMotif";

export function LocationSection() {
  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="bg-sand text-ink pt-16 sm:pt-20 pb-24 sm:pb-32 lg:pb-36"
    >
      <FiveArrowzCrestDivider
        label="Safed Pool · Andheri-Kurla Road"
        tone="light"
        className="mb-14 sm:mb-20"
      />

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Warm-Toned Natural Map Embed */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-ivory border border-ink/12">
              <iframe
                title="Five Arrowz Hotel Sakinaka Mumbai Map Location"
                src={HOTEL_INFO.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0 sepia-[0.22] saturate-[0.72] contrast-[0.96] transition-all duration-700 hover:sepia-[0.05] hover:saturate-100"
              />
            </div>
            <p className="mt-3.5 text-xs text-taupe leading-relaxed">
              Map indicates Safed Pool along Andheri-Kurla Road in Sakinaka,
              Mumbai. Call reception ahead of arrival for directions or airport
              pickup coordination.
            </p>
          </div>

          {/* Right: Editorial Coordinates & Verified Address Dossier */}
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-8 lg:pt-2">
            <div className="space-y-4">
              <h2
                id="location-heading"
                className="font-editorial text-4xl sm:text-5xl lg:text-[50px] font-normal leading-[1.08] tracking-[-0.015em] text-ink heading-balance"
              >
                Sakinaka, close to the International Airport
              </h2>
              <p className="text-sm sm:text-[15px] leading-[1.82] text-ink/78 body-pretty">
                Positioned at Ahuja Center opposite Dattani Plaza near MTNL, the
                hotel connects guests directly with Andheri-Kurla Road and
                Mumbai&apos;s international air corridor.
              </p>
            </div>

            <dl className="space-y-6 border-t border-ink/14 pt-7">
              <div>
                <dt className="text-xs font-medium text-taupe mb-1.5">
                  Address
                </dt>
                <dd>
                  <address className="not-italic text-sm sm:text-[15px] text-ink leading-[1.75]">
                    {HOTEL_INFO.address}
                  </address>
                </dd>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
                <div>
                  <dt className="text-xs font-medium text-taupe mb-1.5">
                    Telephone
                  </dt>
                  <dd className="flex flex-col gap-1 text-sm sm:text-[15px]">
                    {HOTEL_INFO.phones.map((phone) => (
                      <a
                        key={phone.raw}
                        href={phone.href}
                        className="text-ink hover:text-brass transition-colors w-fit"
                      >
                        {phone.display}
                      </a>
                    ))}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-taupe mb-1.5">
                    Email
                  </dt>
                  <dd className="text-sm sm:text-[15px]">
                    <a
                      href={HOTEL_INFO.emailHref}
                      className="text-ink hover:text-brass transition-colors break-all"
                    >
                      {HOTEL_INFO.email}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="pt-2">
              <a
                href={HOTEL_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3.5 text-sm font-medium text-ink transition-colors duration-300 hover:text-brass"
              >
                <span>Directions on Google Maps</span>
                <DirectionalCue className="text-brass group-hover:translate-x-1.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
