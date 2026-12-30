/**
 * Five Arrowz Hotel — Privacy-Safe Enquiry-Only Google Analytics 4 (GA4) Helper
 *
 * Business & Privacy Rules:
 * - Enquiry-only hotel website: tracks ONLY `page_view`, `view_room`,
 *   `enquiry_start`, `enquiry_submit`, `phone_click`, and `whatsapp_click`.
 * - Intentionally DOES NOT implement purchase, payment, checkout, or
 *   booking-confirmation events. An enquiry is never tracked as a purchase.
 * - Reads Measurement ID strictly from `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
 * - Never sends guest names, email addresses, phone numbers, free-text
 *   messages, or any other personal information to Google Analytics.
 */

const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;

export const GA_MEASUREMENT_ID: string | null = (() => {
  const raw = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  if (!raw || !GA_MEASUREMENT_ID_PATTERN.test(raw)) return null;
  return raw.toUpperCase();
})();

/**
 * Fallback GTM container used ONLY when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is not set,
 * ensuring the Google tag is always installed strictly once (zero duplicate page views).
 */
export const GTM_FALLBACK_ID: string | null = (() => {
  if (GA_MEASUREMENT_ID) return null;
  const raw = (process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-WSVQ3M9G").trim();
  if (!raw || !GTM_CONTAINER_ID_PATTERN.test(raw)) return null;
  return raw.toUpperCase();
})();

export type TrackedEventName =
  | "view_room"
  | "enquiry_start"
  | "enquiry_submit"
  | "phone_click"
  | "whatsapp_click";

type AnalyticsPrimitive = string | number | boolean;
type SafeEventParams = Record<string, AnalyticsPrimitive | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const EMAIL_LIKE_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const LONG_DIGIT_RUN_RE = /\d{7,}/;

/**
 * Strips undefined values and rejects any string resembling an email or phone number
 * as a defense-in-depth safeguard against accidental PII leakage.
 */
function sanitizeParams(
  params: SafeEventParams
): Record<string, AnalyticsPrimitive> {
  const clean: Record<string, AnalyticsPrimitive> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (typeof value === "string") {
      const trimmed = value.trim().slice(0, 100);
      if (
        !trimmed ||
        EMAIL_LIKE_RE.test(trimmed) ||
        LONG_DIGIT_RUN_RE.test(trimmed)
      ) {
        continue;
      }
      clean[key] = trimmed;
    } else if (typeof value === "number") {
      if (Number.isFinite(value)) clean[key] = value;
    } else if (typeof value === "boolean") {
      clean[key] = value;
    }
  }
  return clean;
}

export function isAdminPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function parseTariffInr(tariff: string): number {
  const digits = tariff.replace(/[^\d]/g, "");
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sendToAnalytics(
  eventName: "page_view" | TrackedEventName,
  params: Record<string, AnalyticsPrimitive>
): void {
  if (typeof window === "undefined") return;
  if (isAdminPath(window.location.pathname)) return;

  if (GA_MEASUREMENT_ID && typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
    return;
  }

  if (GTM_FALLBACK_ID) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      ...params,
    });
  }
}

export function trackPageView(pagePath: string, pageTitle?: string): void {
  if (typeof window === "undefined") return;
  if (isAdminPath(pagePath)) return;

  const cleanParams = sanitizeParams({
    page_path: pagePath,
    page_title: pageTitle || document.title,
    page_location: `${window.location.origin}${pagePath}`,
  });

  sendToAnalytics("page_view", cleanParams);
}

export function trackViewRoom(input: {
  roomId: string;
  roomName: string;
  tariffInr: number;
  source: "homepage_rooms" | "room_selector" | "rooms_page";
}): void {
  sendToAnalytics(
    "view_room",
    sanitizeParams({
      room_id: input.roomId,
      room_name: input.roomName,
      tariff_inr: input.tariffInr,
      currency: "INR",
      source: input.source,
    })
  );
}

export function trackEnquiryStart(input: {
  source:
    | "navbar"
    | "hero_booking_bar"
    | "room_selector"
    | "mobile_sticky_bar";
  roomCategory?: string;
  nights?: number;
  adults?: number;
  children?: number;
}): void {
  sendToAnalytics(
    "enquiry_start",
    sanitizeParams({
      source: input.source,
      room_category: input.roomCategory,
      nights: input.nights,
      adults: input.adults,
      children: input.children,
    })
  );
}

/**
 * Fires ONLY after `/api/enquiries` confirms the email provider accepted the enquiry.
 * Contains strictly non-personal stay parameters (no name, email, phone, or notes).
 */
export function trackEnquirySubmit(input: {
  roomCategory: string;
  nights: number;
  adults: number;
  children: number;
}): void {
  sendToAnalytics(
    "enquiry_submit",
    sanitizeParams({
      room_category: input.roomCategory,
      nights: input.nights,
      adults: input.adults,
      children: input.children,
    })
  );
}

export function trackPhoneClick(input: {
  placement: string;
  pagePath: string;
  deskLine: "primary" | "secondary";
}): void {
  sendToAnalytics(
    "phone_click",
    sanitizeParams({
      placement: input.placement,
      page_path: input.pagePath,
      desk_line: input.deskLine,
    })
  );
}

export function trackWhatsAppClick(input: {
  placement: string;
  pagePath: string;
  roomCategory?: string;
}): void {
  sendToAnalytics(
    "whatsapp_click",
    sanitizeParams({
      placement: input.placement,
      page_path: input.pagePath,
      room_category: input.roomCategory,
    })
  );
}
