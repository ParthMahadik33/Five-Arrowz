import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { WhatsAppNavIcon } from "@/components/WhatsAppNavIcon";
import { HOTEL_INFO } from "@/lib/hotel-data";
import {
  buildQuickWhatsAppUrl,
  buildWhatsAppHrefForPhone,
} from "@/lib/booking";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface SubpageLayoutProps {
  breadcrumbs: ReadonlyArray<BreadcrumbItem>;
  activePath: string;
  children: React.ReactNode;
}

const SUBPAGE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Rooms & Tariffs", href: "/rooms" },
  { label: "Location & Metro", href: "/location" },
  { label: "FAQ", href: "/faq" },
] as const;

export function SubpageLayout({
  breadcrumbs,
  activePath,
  children,
}: SubpageLayoutProps) {
  const whatsappHref = buildQuickWhatsAppUrl({});

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      {/* Clean Editorial Header Matching Five Arrowz Visual Identity */}
      <header className="sticky top-0 z-40 bg-cream/96 backdrop-blur-md border-b border-ink/12">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8 lg:px-10 py-3 flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Five Arrowz Hotel — Home"
            className="flex items-center shrink-0 transition-opacity hover:opacity-85"
          >
            <Image
              src="/assets/images/logo-dark.png"
              alt="Five Arrowz Hotel logo"
              width={165}
              height={130}
              priority
              className="h-11 sm:h-13 w-auto object-contain"
            />
          </Link>

          <nav
            aria-label="Site Navigation"
            className="hidden md:flex items-center gap-7"
          >
            {SUBPAGE_LINKS.map((item) => {
              const isActive = activePath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm transition-colors ${
                    isActive
                      ? "font-semibold text-ink underline underline-offset-8 decoration-2 decoration-walnut-btn"
                      : "font-medium text-ink/80 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <a
              href={buildWhatsAppHrefForPhone(HOTEL_INFO.phones[1].raw)}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-placement="subpage_header"
              aria-label="Chat with Five Arrowz Hotel on WhatsApp"
              title="Chat with Five Arrowz Hotel on WhatsApp"
              className="group hidden sm:inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink hover:text-walnut-btn transition-colors whitespace-nowrap cursor-pointer"
            >
              <WhatsAppNavIcon className="h-[20px] w-[20px] shrink-0 transition-transform duration-250 group-hover:scale-105" />
              <span>{HOTEL_INFO.phones[1].display}</span>
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[5px] bg-header-btn px-3.5 sm:px-4 py-2 text-xs sm:text-[13px] font-medium text-cream transition-colors hover:bg-walnut-btn-hover whitespace-nowrap"
            >
              <span>Enquire Now</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Mobile Quick Subnav */}
        <nav
          aria-label="Mobile Page Navigation"
          className="md:hidden border-t border-ink/10 px-4 py-2 flex items-center gap-4 overflow-x-auto no-scrollbar text-xs"
        >
          {SUBPAGE_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap py-0.5 ${
                activePath === item.href
                  ? "font-semibold text-walnut-btn"
                  : "font-medium text-ink-muted"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Breadcrumbs */}
      <div className="mx-auto w-full max-w-[1260px] px-4 sm:px-8 lg:px-10 pt-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted"
        >
          {breadcrumbs.map((crumb, idx) => (
            <span key={crumb.label} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              )}
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="hover:text-ink transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-medium text-ink">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-[1260px] px-4 sm:px-8 lg:px-10 py-8 sm:py-12">
        {children}
      </main>

      <Footer />
    </div>
  );
}
