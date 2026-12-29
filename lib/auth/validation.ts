import { z } from "zod";

export const staffLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Please enter your staff email.")
    .email("Please enter a valid email address.")
    .max(254, "Email address is too long.")
    .transform((val) => val.toLowerCase()),
  password: z
    .string()
    .min(1, "Please enter your password.")
    .max(128, "Password is too long."),
});

export type StaffLoginInput = z.infer<typeof staffLoginSchema>;
