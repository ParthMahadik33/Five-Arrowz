import { HOTEL_INFO } from "@/lib/hotel-data";
import type { BookingEnquiryInput } from "@/lib/validations";

export interface PreparedEnquiryResult {
  mode: "direct-contact" | "api";
  summaryText: string;
  mailtoUrl: string;
  primaryPhoneHref: string;
  primaryPhoneDisplay: string;
  secondaryPhoneHref: string;
  secondaryPhoneDisplay: string;
  email: string;
  referenceSummary: {
    fullName: string;
    phone: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    roomPreference: string;
    message?: string;
  };
}

/**
 * Formats a clean, plain-text enquiry summary for email or direct desk communication.
 */
export function formatEnquiryMessage(data: BookingEnquiryInput): string {
  const lines = [
    `Room Availability & Tariff Enquiry — ${HOTEL_INFO.name}`,
    "",
    `Guest Name: ${data.fullName}`,
    `Phone Number: ${data.phone}`,
    `Check-in Date: ${data.checkIn} (Standard check-in: ${HOTEL_INFO.checkIn})`,
    `Check-out Date: ${data.checkOut} (Standard check-out: ${HOTEL_INFO.checkOut})`,
    `Number of Guests: ${data.guests}`,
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
 * Otherwise, it transparently prepares a direct enquiry for the hotel's verified email & front desk
 * without fabricating availability checks or fake booking confirmations.
 */
export async function submitBookingEnquiry(
  data: BookingEnquiryInput
): Promise<PreparedEnquiryResult> {
  const summaryText = formatEnquiryMessage(data);
  const subject = `Room Enquiry: ${data.roomPreference} (${data.checkIn} to ${data.checkOut}) — ${data.fullName}`;
  const mailtoUrl = `mailto:${HOTEL_INFO.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(summaryText)}`;

  const endpoint = process.env.NEXT_PUBLIC_BOOKING_ENDPOINT;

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

    return {
      mode: "api",
      summaryText,
      mailtoUrl,
      primaryPhoneHref: HOTEL_INFO.phones[0].href,
      primaryPhoneDisplay: HOTEL_INFO.phones[0].display,
      secondaryPhoneHref: HOTEL_INFO.phones[1].href,
      secondaryPhoneDisplay: HOTEL_INFO.phones[1].display,
      email: HOTEL_INFO.email,
      referenceSummary: {
        fullName: data.fullName,
        phone: data.phone,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        guests: data.guests,
        roomPreference: data.roomPreference,
        message: data.message || undefined,
      },
    };
  }

  return {
    mode: "direct-contact",
    summaryText,
    mailtoUrl,
    primaryPhoneHref: HOTEL_INFO.phones[0].href,
    primaryPhoneDisplay: HOTEL_INFO.phones[0].display,
    secondaryPhoneHref: HOTEL_INFO.phones[1].href,
    secondaryPhoneDisplay: HOTEL_INFO.phones[1].display,
    email: HOTEL_INFO.email,
    referenceSummary: {
      fullName: data.fullName,
      phone: data.phone,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      guests: data.guests,
      roomPreference: data.roomPreference,
      message: data.message || undefined,
    },
  };
}
