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

export const bookingEnquirySchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name.")
      .max(100, "Name should be under 100 characters."),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid contact phone number.")
      .max(24, "Phone number looks too long.")
      .regex(
        /^[+\d\s()-]{7,24}$/,
        "Please use digits, spaces, or a leading + country code."
      ),
    checkIn: z.string().min(1, "Please select a check-in date."),
    checkOut: z.string().min(1, "Please select a check-out date."),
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
    roomPreference: z.string().min(1, "Please choose a room preference."),
    message: z
      .string()
      .trim()
      .max(600, "Additional message should be under 600 characters.")
      .optional()
      .or(z.literal("")),
  })
  .refine(
    (data) => {
      if (!data.checkIn || !data.checkOut) return true;
      return new Date(data.checkOut) > new Date(data.checkIn);
    },
    {
      message: "Check-out date must be after check-in date.",
      path: ["checkOut"],
    }
  );

export type BookingEnquiryInput = z.infer<typeof bookingEnquirySchema>;
