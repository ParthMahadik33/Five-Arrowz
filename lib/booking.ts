import { HOTEL_INFO } from "@/lib/hotel-data";
import {
  ANY_ROOM_OPTION,
  ROOM_PREFERENCE_OPTIONS,
  type BookingDraft,
  type BookingEnquiryInput,
} from "@/lib/validations";

const WHATSAPP_NUMBER = "918779222831";

export function buildWhatsAppHrefForPhone(
  rawPhone: string,
  message = `Hello ${HOTEL_INFO.name}, I would like to enquire about room availability and tariffs.`
): string {
  const digits = rawPhone.replace(/\D/g, "") || WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface PreparedEnquiryResult {
  mode: "server-email";
  serverMessage: string;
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
    email: string;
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
    `Email Address: ${data.email}`,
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
 * Submits a stay enquiry to the server-side `/api/enquiries` endpoint, which
 * validates inputs, checks spam/rate limits, and dispatches the enquiry email
 * to reservations@hotelfivearrowz.com.
 *
 * Throws an error if the server or email provider does not accept the message.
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
  const mailtoUrl = `mailto:mahadikparth.studyjams25@gmail.com?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(summaryText)}`;

  const response = await fetch("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    message?: string;
    error?: string;
  };

  if (!response.ok || !payload.ok) {
    throw new Error(
      payload.error ||
        "We could not submit your enquiry right now. Please try again or contact our reservations desk directly by phone or WhatsApp."
    );
  }

  return {
    mode: "server-email",
    serverMessage:
      payload.message ||
      "Your enquiry has been submitted successfully. Our reservations team will contact you shortly to assist with your booking.",
    summaryText,
    whatsappUrl,
    mailtoUrl,
    primaryPhoneHref: HOTEL_INFO.phones[0].href,
    primaryPhoneDisplay: HOTEL_INFO.phones[0].display,
    secondaryPhoneHref: HOTEL_INFO.phones[1].href,
    secondaryPhoneDisplay: HOTEL_INFO.phones[1].display,
    email: "mahadikparth.studyjams25@gmail.com",
    nights,
    referenceSummary: {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      adults: data.adults,
      children: data.children,
      roomPreference: data.roomPreference,
      message: data.message || undefined,
    },
  };
}
