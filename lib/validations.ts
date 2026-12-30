import { z } from "zod";
import { ROOM_CATEGORIES } from "@/lib/hotel-data";

export const ANY_ROOM_OPTION = "Any Available Category";

export const ROOM_PREFERENCE_OPTIONS = [
  ANY_ROOM_OPTION,
  ...ROOM_CATEGORIES.map((r) => `${r.name} (${r.tariff})`),
] as const;

export interface BookingDraft {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomPreference: string;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoCalendarDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export const bookingEnquirySchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(100, "Name should be under 100 characters."),
    email: z
      .string()
      .trim()
      .min(1, "Please enter your email address.")
      .max(160, "Email address looks too long.")
      .email("Please enter a valid email address."),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid contact phone number.")
      .max(24, "Phone number looks too long.")
      .regex(
        /^[+\d\s()-]{7,24}$/,
        "Please use digits, spaces, or a leading + country code."
      )
      .refine((val) => {
        const digits = val.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 15;
      }, "Please enter a valid phone number with 7 to 15 digits."),
    checkIn: z
      .string()
      .trim()
      .min(1, "Please select a check-in date.")
      .refine(isValidIsoCalendarDate, "Please select a valid check-in date."),
    checkOut: z
      .string()
      .trim()
      .min(1, "Please select a check-out date.")
      .refine(isValidIsoCalendarDate, "Please select a valid check-out date."),
    adults: z.coerce
      .number()
      .int("Adults must be a whole number.")
      .min(1, "At least 1 adult is required.")
      .max(16, "For group enquiries above 16 adults, please note it below."),
    children: z.coerce
      .number()
      .int("Children must be a whole number.")
      .min(0, "Children cannot be negative.")
      .max(12, "For larger family groups, please note it below."),
    roomPreference: z
      .string()
      .trim()
      .min(1, "Please choose a room preference.")
      .refine(
        (val) =>
          (ROOM_PREFERENCE_OPTIONS as readonly string[]).includes(val),
        "Please choose a valid room category."
      ),
    message: z
      .string()
      .trim()
      .max(600, "Additional message should be under 600 characters.")
      .optional()
      .or(z.literal("")),
    /** Hidden anti-spam honeypot field — must remain empty for genuine guests */
    website: z.string().max(200).optional().or(z.literal("")),
    /** Client mount timestamp (ms) used server-side to reject instant bot posts */
    formLoadedAt: z.coerce.number().int().optional(),
  })
  .refine(
    (data) => {
      if (!isValidIsoCalendarDate(data.checkIn) || !isValidIsoCalendarDate(data.checkOut)) {
        return true;
      }
      return new Date(data.checkOut) > new Date(data.checkIn);
    },
    {
      message: "Check-out date must be after check-in date.",
      path: ["checkOut"],
    }
  );

export type BookingEnquiryInput = z.infer<typeof bookingEnquirySchema>;
