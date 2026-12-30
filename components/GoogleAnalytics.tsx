"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import {
  GA_MEASUREMENT_ID,
  GTM_FALLBACK_ID,
  isAdminPath,
  trackPageView,
  trackPhoneClick,
  trackWhatsAppClick,
} from "@/lib/analytics";
import { HOTEL_INFO } from "@/lib/hotel-data";

function inferPlacement(anchor: HTMLAnchorElement): string {
  const explicit = anchor.dataset.analyticsPlacement;
  if (explicit) return explicit;
  if (anchor.closest('[role="dialog"]')) return "booking_modal";
  if (anchor.closest("header")) return "header";
  if (anchor.closest("footer")) return "footer";
  if (anchor.closest("#contact, #location")) return "location_section";
  if (anchor.closest("#rooms")) return "rooms_section";
  return "page_content";
}

function AnalyticsRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPathRef = useRef<string | null>(null);

  // Track initial + client-side App Router page views without duplicates
  useEffect(() => {
    if (!pathname || isAdminPath(pathname)) return;
    if (!GA_MEASUREMENT_ID && !GTM_FALLBACK_ID) return;

    const query = searchParams?.toString();
    const fullPath = query ? `${pathname}?${query}` : pathname;

    if (lastTrackedPathRef.current === fullPath) return;
    lastTrackedPathRef.current = fullPath;

    trackPageView(fullPath, document.title);
  }, [pathname, searchParams]);

  // Delegated click listener for `phone_click` and `whatsapp_click` across all public pages
  useEffect(() => {
    if (!pathname || isAdminPath(pathname)) return;
    if (!GA_MEASUREMENT_ID && !GTM_FALLBACK_ID) return;

    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href") ?? "";
      const placement = inferPlacement(anchor);

      if (href.startsWith("tel:")) {
        const deskLine =
          href === HOTEL_INFO.phones[1].href ? "secondary" : "primary";
        trackPhoneClick({
          placement,
          pagePath: pathname,
          deskLine,
        });
        return;
      }

      if (href.startsWith("https://wa.me/") || href.startsWith("http://wa.me/")) {
        trackWhatsAppClick({
          placement,
          pagePath: pathname,
          roomCategory: anchor.dataset.analyticsRoom,
        });
      }
    };

    document.addEventListener("click", onDocumentClick, { capture: true });
    return () => {
      document.removeEventListener("click", onDocumentClick, { capture: true });
    };
  }, [pathname]);

  return null;
}

/**
 * Installs the Google tag strictly ONCE on public routes:
 * - Primary mode (`NEXT_PUBLIC_GA_MEASUREMENT_ID`): GA4 via `gtag/js` with
 *   `send_page_view: false` so App Router route tracking never double-counts.
 * - Fallback mode (when GA4 ID is unset): existing GTM container (`GTM-WSVQ3M9G`).
 * - Excluded from `/admin/*` so staff operations never pollute public analytics.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();
  if (isAdminPath(pathname)) return null;
  if (!GA_MEASUREMENT_ID && !GTM_FALLBACK_ID) return null;

  return (
    <>
      {GA_MEASUREMENT_ID ? (
        <>
          <Script
            id="ga4-gtag-js"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-gtag-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}', {
  send_page_view: false,
  anonymize_ip: true
});`}
          </Script>
        </>
      ) : GTM_FALLBACK_ID ? (
        <>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_FALLBACK_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
          <Script id="gtm-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());`}
          </Script>
          <Script
            id="gtm-script"
            src={`https://www.googletagmanager.com/gtm.js?id=${GTM_FALLBACK_ID}`}
            strategy="afterInteractive"
          />
        </>
      ) : null}

      <Suspense fallback={null}>
        <AnalyticsRouteTracker />
      </Suspense>
    </>
  );
}
