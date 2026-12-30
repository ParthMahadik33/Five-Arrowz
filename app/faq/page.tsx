import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { SubpageLayout } from "@/components/SubpageLayout";
import { HOTEL_FAQS } from "@/lib/faq-data";
import { HOTEL_INFO, OG_IMAGE_URL, SITE_URL } from "@/lib/hotel-data";
import { buildQuickWhatsAppUrl } from "@/lib/booking";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo-schema";

const FAQ_TITLE = "Guest FAQs & Stay Info | Five Arrowz Hotel";
const FAQ_DESCRIPTION =
  "Verified answers on room tariffs, check-in timings, airport transfers, parking, Wi-Fi, and Metro access at Five Arrowz Hotel, Sakinaka, Mumbai.";

export const metadata: Metadata = {
  title: FAQ_TITLE,
  description: FAQ_DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/faq` },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/faq`,
    siteName: HOTEL_INFO.name,
    title: FAQ_TITLE,
    description: FAQ_DESCRIPTION,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "Guest rooms and hospitality at Five Arrowz Hotel, Sakinaka, Mumbai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: FAQ_TITLE,
    description: FAQ_DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

export default function FaqPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Frequently Asked Questions", path: "/faq" },
  ]);
  const faqJsonLd = buildFaqJsonLd(HOTEL_FAQS);

  return (
    <SubpageLayout
      activePath="/faq"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Frequently Asked Questions" },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="max-w-4xl space-y-10">
        <header className="space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-bronze">
            Guest Information &amp; Quick Answers
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-ink heading-balance">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed body-pretty">
            Direct, verified answers regarding location, room tariffs, check-in
            timings, airport transfers, and metro connectivity at Five Arrowz
            Hotel, Mumbai.
          </p>
        </header>

        {/* Structured Q&A List (Crawlable, Scannable, Zero JS Dependency) */}
        <section aria-label="Hotel Questions and Answers" className="divide-y divide-ink/14 border-t border-b border-ink/14">
          {HOTEL_FAQS.map((faq) => (
            <article key={faq.id} id={faq.id} className="py-6 space-y-2.5">
              <h2 className="font-editorial text-2xl font-medium text-ink">
                {faq.question}
              </h2>
              <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed body-pretty">
                {faq.answer}
              </p>
            </article>
          ))}
        </section>

        {/* Direct 24-Hours Desk CTA */}
        <section className="rounded-[6px] border border-ink/14 bg-paper p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Need direct confirmation from our 24-hours front desk?
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Speak directly with Five Arrowz Hotel reception for availability,
              airport pickup, or group stay enquiries.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={buildQuickWhatsAppUrl({})}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[5px] bg-walnut-btn px-4 py-2.5 text-xs font-semibold text-cream hover:bg-walnut-btn-hover transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp Desk</span>
            </a>
            <a
              href={HOTEL_INFO.phones[0].href}
              className="inline-flex items-center gap-2 rounded-[5px] border border-ink/25 px-4 py-2.5 text-xs font-semibold text-ink hover:bg-sand/70 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{HOTEL_INFO.phones[0].display}</span>
            </a>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-6 text-sm">
          <Link
            href="/rooms"
            className="inline-flex items-center gap-1.5 font-semibold text-walnut-btn hover:underline"
          >
            <span>Compare Rooms &amp; Tariffs</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/location"
            className="inline-flex items-center gap-1.5 font-semibold text-walnut-btn hover:underline"
          >
            <span>View Location &amp; Metro Guide</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </SubpageLayout>
  );
}
