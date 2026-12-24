import { HOTEL_INFO } from "@/lib/hotel-data";
import {
  ANY_ROOM_OPTION,
  ROOM_PREFERENCE_OPTIONS,
  type BookingDraft,
  type BookingEnquiryInput,
} from "@/lib/validations";

const WHATSAPP_NUMBER = "918779222831";

export interface PreparedEnquiryResult {
  mode: "direct-contact" | "api";
  summaryText: string;
  whatsappUrl: string;
  mailtoUrl: string;
  primaryPhoneHref: string;
  primaryPhoneDisplay: string;
  secondaryPhoneHref: string;
  secondaryPhoneDisplay: string;
  email: string;
  nights: number;
  referenceSummary: {
    fullName: string;
    phone: string;
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
    roomPreference: string;
    message?: string;
  };
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() + days);
  return toIsoDate(dt);
}

export function getDefaultBookingDates(): { checkIn: string; checkOut: string } {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  return {
    checkIn: toIsoDate(today),
    checkOut: toIsoDate(tomorrow),
  };
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.round((end.getTime() - start.getTime()) / 86400000);
  return Number.isFinite(diff) && diff > 0 ? diff : 0;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "Select date";
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatGuestSummary(adults: number, children: number): string {
  const a = `${adults} ${adults === 1 ? "Adult" : "Adults"}`;
  if (!children) return a;
  const c = `${children} ${children === 1 ? "Child" : "Children"}`;
  return `${a}, ${c}`;
}

export function resolveRoomOption(roomName?: string): string {
  if (!roomName) return ANY_ROOM_OPTION;
  const match = ROOM_PREFERENCE_OPTIONS.find((opt) =>
    opt.toLowerCase().startsWith(roomName.toLowerCase())
  );
  return match ?? ANY_ROOM_OPTION;
}

/**
 * Builds a WhatsApp prefilled enquiry link from a partial BookingDraft
 * (e.g. direct from Hero Booking Bar summary).
 */
export function buildQuickWhatsAppUrl(draft: Partial<BookingDraft>): string {
  const nights =
    draft.checkIn && draft.checkOut
      ? calculateNights(draft.checkIn, draft.checkOut)
      : 0;
  const lines = [
    `Hello ${HOTEL_INFO.name}, I would like to enquire about room availability:`,
    "",
  ];
  if (draft.checkIn) {
    lines.push(`Check-in: ${formatDisplayDate(draft.checkIn)}`);
  }
  if (draft.checkOut) {
    lines.push(
      `Check-out: ${formatDisplayDate(draft.checkOut)}${
        nights > 0 ? ` (${nights} ${nights === 1 ? "night" : "nights"})` : ""
      }`
    );
  }
  if (typeof draft.adults === "number") {
    lines.push(`Guests: ${formatGuestSummary(draft.adults, draft.children ?? 0)}`);
  }
  if (draft.roomPreference) {
    lines.push(`Room Category: ${draft.roomPreference}`);
  }
  lines.push(
    "",
    "Please share current availability, applicable taxes, and booking confirmation details."
  );

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}

/**
 * Formats a clean, plain-text enquiry summary for WhatsApp, email, or direct desk communication.
 */
export function formatEnquiryMessage(data: BookingEnquiryInput): string {
  const nights = calculateNights(data.checkIn, data.checkOut);
  const lines = [
    `Stay Availability & Tariff Enquiry — ${HOTEL_INFO.name}`,
    "",
    `Guest Name: ${data.fullName}`,
    `Phone Number: ${data.phone}`,
    `Check-in: ${formatDisplayDate(data.checkIn)} (Standard check-in: ${HOTEL_INFO.checkIn})`,
    `Check-out: ${formatDisplayDate(data.checkOut)} (Standard check-out: ${HOTEL_INFO.checkOut})${
      nights > 0 ? ` — ${nights} ${nights === 1 ? "night" : "nights"}` : ""
    }`,
    `Guests: ${formatGuestSummary(data.adults, data.children)}`,
    `Room Preference: ${data.roomPreference}`,
  ];

  if (data.message && data.message.trim().length > 0) {
    lines.push(`Additional Notes: ${data.message.trim()}`);
  }

  lines.push(
    "",
    "Please confirm current room availability, applicable taxes, and rate inclusions."
  );

  return lines.join("\n");
}

/**
 * Configurable booking enquiry submission handler.
 * If NEXT_PUBLIC_BOOKING_ENDPOINT is configured in the future, it posts to that endpoint.
 * Otherwise, it prepares an honest direct-desk enquiry via WhatsApp (+91 87792 22831),
 * Email (hotelfivearrowz@gmail.com), Copy, or Telephone — without fabricating live availability.
 */
export async function submitBookingEnquiry(
  data: BookingEnquiryInput
): Promise<PreparedEnquiryResult> {
  const nights = calculateNights(data.checkIn, data.checkOut);
  const summaryText = formatEnquiryMessage(data);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    summaryText
  )}`;
  const subject = `Room Enquiry: ${data.roomPreference} (${data.checkIn} to ${data.checkOut}) — ${data.fullName}`;
  const mailtoUrl = `mailto:${HOTEL_INFO.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(summaryText)}`;

  const endpoint = process.env.NEXT_PUBLIC_BOOKING_ENDPOINT;

  const baseResult: Omit<PreparedEnquiryResult, "mode"> = {
    summaryText,
    whatsappUrl,
    mailtoUrl,
    primaryPhoneHref: HOTEL_INFO.phones[0].href,
    primaryPhoneDisplay: HOTEL_INFO.phones[0].display,
    secondaryPhoneHref: HOTEL_INFO.phones[1].href,
    secondaryPhoneDisplay: HOTEL_INFO.phones[1].display,
    email: HOTEL_INFO.email,
    nights,
    referenceSummary: {
      fullName: data.fullName,
      phone: data.phone,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      adults: data.adults,
      children: data.children,
      roomPreference: data.roomPreference,
      message: data.message || undefined,
    },
  };

  if (endpoint) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(
        "Unable to reach the reservation enquiry service. Please contact the hotel desk directly."
      );
    }

    return { mode: "api", ...baseResult };
  }

  return { mode: "direct-contact", ...baseResult };
}
