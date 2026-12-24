import { z } from "zod";
import { ROOM_CATEGORIES } from "@/lib/hotel-data";

export const ROOM_PREFERENCE_OPTIONS = [
  ...ROOM_CATEGORIES.map((r) => `${r.name} (${r.tariff})`),
  "Not sure yet — please advise",
] as const;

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
    guests: z.coerce
      .number()
      .int("Guests must be a whole number.")
      .min(1, "At least 1 guest is required.")
      .max(20, "For group enquiries above 20 guests, please note it in the message."),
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
