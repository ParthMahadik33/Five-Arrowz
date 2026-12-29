import type { StaffRole } from "@/lib/generated/prisma/enums";

export type AdminPermission =
  | "dashboard:view"
  | "dashboard:view_financials"
  | "reservations:view"
  | "check_in_out:manage"
  | "rooms:view"
  | "rooms:view_tariffs"
  | "rooms:manage_inventory"
  | "rooms:manage_categories"
  | "rooms:update_housekeeping"
  | "guests:view"
  | "payments:view"
  | "reports:view"
  | "staff:manage"
  | "settings:manage";

export const ROLE_LABELS: Record<StaffRole, string> = {
  SUPER_ADMIN: "Super Admin",
  MANAGER: "Manager",
  RECEPTIONIST: "Receptionist",
  HOUSEKEEPING: "Housekeeping",
};

/**
 * Least-privilege Role Permission Matrix for Five Arrowz Hotel CMS.
 *
 * - SUPER_ADMIN: Full system access including Staff Management & Settings.
 * - MANAGER: Operations, room/category inventory, housekeeping oversight, financials, reports, settings.
 * - RECEPTIONIST: Front desk operations — dashboard, reservations, check-in/out, read-only rooms/availability/tariffs, guests, payments.
 * - HOUSEKEEPING: Operational dashboard (non-financial), room housekeeping status view & permitted cleaning transitions only.
 */
export const ROLE_PERMISSIONS: Record<StaffRole, ReadonlyArray<AdminPermission>> =
  {
    SUPER_ADMIN: [
      "dashboard:view",
      "dashboard:view_financials",
      "reservations:view",
      "check_in_out:manage",
      "rooms:view",
      "rooms:view_tariffs",
      "rooms:manage_inventory",
      "rooms:manage_categories",
      "rooms:update_housekeeping",
      "guests:view",
      "payments:view",
      "reports:view",
      "staff:manage",
      "settings:manage",
    ],
    MANAGER: [
      "dashboard:view",
      "dashboard:view_financials",
      "reservations:view",
      "check_in_out:manage",
      "rooms:view",
      "rooms:view_tariffs",
      "rooms:manage_inventory",
      "rooms:manage_categories",
      "rooms:update_housekeeping",
      "guests:view",
      "payments:view",
      "reports:view",
      "settings:manage",
    ],
    RECEPTIONIST: [
      "dashboard:view",
      "dashboard:view_financials",
      "reservations:view",
      "check_in_out:manage",
      "rooms:view",
      "rooms:view_tariffs",
      "guests:view",
      "payments:view",
    ],
    HOUSEKEEPING: [
      "dashboard:view",
      "rooms:view",
      "rooms:update_housekeeping",
    ],
  };

export function hasPermission(
  role: StaffRole,
  permission: AdminPermission
): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export type AdminNavIcon =
  | "LayoutDashboard"
  | "CalendarCheck"
  | "DoorOpen"
  | "BedDouble"
  | "Users"
  | "CreditCard"
  | "BarChart3"
  | "ShieldCheck"
  | "Settings";

export interface AdminNavItem {
  slug: string;
  label: string;
  href: string;
  icon: AdminNavIcon;
  requiredPermission: AdminPermission;
  implemented: boolean;
  plannedPhase?: string;
  description: string;
}

export const ADMIN_NAV_ITEMS: ReadonlyArray<AdminNavItem> = [
  {
    slug: "dashboard",
    label: "Dashboard",
    href: "/admin",
    icon: "LayoutDashboard",
    requiredPermission: "dashboard:view",
    implemented: true,
    description: "Live property overview and daily front-desk snapshot.",
  },
  {
    slug: "reservations",
    label: "Reservations",
    href: "/admin/reservations",
    icon: "CalendarCheck",
    requiredPermission: "reservations:view",
    implemented: false,
    plannedPhase: "Phase 5",
    description:
      "Search, filter, create walk-in or phone reservations, and manage booking folios.",
  },
  {
    slug: "check-in-out",
    label: "Check-in / Check-out",
    href: "/admin/check-in-out",
    icon: "DoorOpen",
    requiredPermission: "check_in_out:manage",
    implemented: false,
    plannedPhase: "Phase 5",
    description:
      "Daily arrivals, departures, physical room assignment, and guest check-in/out operations.",
  },
  {
    slug: "rooms",
    label: "Rooms",
    href: "/admin/rooms",
    icon: "BedDouble",
    requiredPermission: "rooms:view",
    implemented: true,
    description:
      "Room categories, physical room units, base tariffs, and housekeeping readiness.",
  },
  {
    slug: "guests",
    label: "Guests",
    href: "/admin/guests",
    icon: "Users",
    requiredPermission: "guests:view",
    implemented: false,
    plannedPhase: "Phase 5",
    description: "Guest directory, stay history, and verified front-desk notes.",
  },
  {
    slug: "payments",
    label: "Payments",
    href: "/admin/payments",
    icon: "CreditCard",
    requiredPermission: "payments:view",
    implemented: false,
    plannedPhase: "Phase 6",
    description:
      "Payment ledger across Razorpay, Cash, UPI Desk, and Card POS transactions.",
  },
  {
    slug: "reports",
    label: "Reports",
    href: "/admin/reports",
    icon: "BarChart3",
    requiredPermission: "reports:view",
    implemented: false,
    plannedPhase: "Phase 6",
    description:
      "Occupancy, ADR, RevPAR, category revenue summaries, and CSV exports.",
  },
  {
    slug: "staff",
    label: "Staff Management",
    href: "/admin/staff",
    icon: "ShieldCheck",
    requiredPermission: "staff:manage",
    implemented: false,
    plannedPhase: "Phase 6",
    description:
      "Manage staff accounts, role assignments, account status, and session revocation.",
  },
  {
    slug: "settings",
    label: "Settings",
    href: "/admin/settings",
    icon: "Settings",
    requiredPermission: "settings:manage",
    implemented: false,
    plannedPhase: "Phase 6",
    description:
      "Hotel operational settings, tax rate configuration, hold durations, and policies.",
  },
];

export function findNavItemBySlug(slug: string): AdminNavItem | undefined {
  return ADMIN_NAV_ITEMS.find((item) => item.slug === slug);
}
