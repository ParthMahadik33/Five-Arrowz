import { z } from "zod";
import { HousekeepingStatus } from "@/lib/generated/prisma/enums";

export const housekeepingStatusEnum = z.nativeEnum(HousekeepingStatus);

export const createRoomSchema = z.object({
  roomNumber: z
    .string()
    .trim()
    .min(1, "Room number is required.")
    .max(24, "Room number must be 24 characters or fewer.")
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9\- ]*$/,
      "Room number may contain letters, numbers, spaces, or hyphens."
    ),
  floor: z
    .string()
    .trim()
    .max(40, "Floor label must be 40 characters or fewer.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  categoryId: z.string().trim().min(1, "Please select a room category."),
  housekeepingStatus: housekeepingStatusEnum.default(HousekeepingStatus.CLEAN),
  isActive: z.boolean().default(true),
  isDemoInventory: z.boolean().default(true),
});

export const updateRoomSchema = z
  .object({
    roomNumber: z
      .string()
      .trim()
      .min(1, "Room number is required.")
      .max(24, "Room number must be 24 characters or fewer.")
      .regex(
        /^[A-Za-z0-9][A-Za-z0-9\- ]*$/,
        "Room number may contain letters, numbers, spaces, or hyphens."
      )
      .optional(),
    floor: z
      .string()
      .trim()
      .max(40, "Floor label must be 40 characters or fewer.")
      .nullable()
      .optional()
      .transform((v) =>
        v === undefined ? undefined : v && v.length > 0 ? v : null
      ),
    categoryId: z.string().trim().min(1).optional(),
    housekeepingStatus: housekeepingStatusEnum.optional(),
    isActive: z.boolean().optional(),
    reason: z.string().trim().max(200).optional(),
  })
  .refine(
    (data) =>
      data.roomNumber !== undefined ||
      data.floor !== undefined ||
      data.categoryId !== undefined ||
      data.housekeepingStatus !== undefined ||
      data.isActive !== undefined,
    { message: "At least one field must be provided to update the room." }
  );

export const updateHousekeepingSchema = z.object({
  housekeepingStatus: housekeepingStatusEnum,
  note: z.string().trim().max(200).optional(),
});

export function slugifyCategoryName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export const createRoomCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(80, "Category name must be 80 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens.")
    .optional(),
  description: z
    .string()
    .trim()
    .min(10, "Please provide a clear description (at least 10 characters).")
    .max(600, "Description must be 600 characters or fewer."),
  baseTariffInr: z.coerce
    .number()
    .int("Base tariff must be a whole rupee amount.")
    .min(100, "Base tariff must be at least ₹100.")
    .max(500000, "Base tariff exceeds allowed maximum."),
  extraPersonTariffInr: z.coerce
    .number()
    .int("Extra person tariff must be a whole rupee amount.")
    .min(0, "Extra person tariff cannot be negative.")
    .max(100000, "Extra person tariff exceeds allowed maximum."),
  maxOccupancy: z.coerce
    .number()
    .int("Max occupancy must be a whole number.")
    .min(1, "Max occupancy must be at least 1.")
    .max(12, "Max occupancy cannot exceed 12."),
  isActive: z.boolean().default(true),
});

export const updateRoomCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters.")
      .max(80, "Category name must be 80 characters or fewer.")
      .optional(),
    description: z
      .string()
      .trim()
      .min(10, "Please provide a clear description (at least 10 characters).")
      .max(600, "Description must be 600 characters or fewer.")
      .optional(),
    baseTariffInr: z.coerce
      .number()
      .int("Base tariff must be a whole rupee amount.")
      .min(100, "Base tariff must be at least ₹100.")
      .max(500000, "Base tariff exceeds allowed maximum.")
      .optional(),
    extraPersonTariffInr: z.coerce
      .number()
      .int("Extra person tariff must be a whole rupee amount.")
      .min(0, "Extra person tariff cannot be negative.")
      .max(100000, "Extra person tariff exceeds allowed maximum.")
      .optional(),
    maxOccupancy: z.coerce
      .number()
      .int("Max occupancy must be a whole number.")
      .min(1, "Max occupancy must be at least 1.")
      .max(12, "Max occupancy cannot exceed 12.")
      .optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined ||
      data.baseTariffInr !== undefined ||
      data.extraPersonTariffInr !== undefined ||
      data.maxOccupancy !== undefined ||
      data.isActive !== undefined,
    { message: "At least one field must be provided to update the category." }
  );

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
export type UpdateHousekeepingInput = z.infer<typeof updateHousekeepingSchema>;
export type CreateRoomCategoryInput = z.infer<typeof createRoomCategorySchema>;
export type UpdateRoomCategoryInput = z.infer<typeof updateRoomCategorySchema>;
