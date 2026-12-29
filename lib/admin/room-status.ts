import {
  HousekeepingStatus,
  type StaffRole,
} from "@/lib/generated/prisma/enums";

/**
 * Operational room availability & readiness status derived strictly from
 * persisted Room and Reservation states (never fabricated).
 *
 * Precedence order:
 * 1. INACTIVE       — Room.isActive === false (never available)
 * 2. OUT_OF_ORDER   — Room.housekeepingStatus === OUT_OF_ORDER (never available)
 * 3. OCCUPIED       — Active room assigned to a Reservation in CHECKED_IN state
 * 4. DIRTY          — Requires cleaning (NOT available for guest check-in)
 * 5. CLEANING       — Cleaning currently in progress (NOT available for check-in)
 * 6. INSPECTING     — Cleaning complete, awaiting final inspection (NOT yet ready)
 * 7. RESERVED       — Active, CLEAN/inspected room assigned to a CONFIRMED stay covering today
 * 8. AVAILABLE      — Active, CLEAN/inspected room with no occupied or today-reserved stay
 */
export type RoomOperationalStatus =
  | "AVAILABLE"
  | "OCCUPIED"
  | "RESERVED"
  | "DIRTY"
  | "CLEANING"
  | "INSPECTING"
  | "OUT_OF_ORDER"
  | "INACTIVE";

export const OPERATIONAL_STATUS_LABELS: Record<RoomOperationalStatus, string> = {
  AVAILABLE: "Available",
  OCCUPIED: "Occupied",
  RESERVED: "Reserved",
  DIRTY: "Dirty",
  CLEANING: "Cleaning",
  INSPECTING: "Inspecting",
  OUT_OF_ORDER: "Out of Order",
  INACTIVE: "Inactive",
};

export const HOUSEKEEPING_STATUS_LABELS: Record<HousekeepingStatus, string> = {
  CLEAN: "Inspected & Clean",
  DIRTY: "Dirty",
  CLEANING: "Cleaning",
  INSPECTING: "Pending Inspection",
  OUT_OF_ORDER: "Out of Order",
};

export interface RoomStatusInput {
  isActive: boolean;
  housekeepingStatus: HousekeepingStatus;
  isOccupied: boolean;
  isReservedToday: boolean;
}

export function resolveRoomOperationalStatus(
  input: RoomStatusInput
): RoomOperationalStatus {
  if (!input.isActive) return "INACTIVE";
  if (input.housekeepingStatus === HousekeepingStatus.OUT_OF_ORDER) {
    return "OUT_OF_ORDER";
  }
  if (input.isOccupied) return "OCCUPIED";
  if (input.housekeepingStatus === HousekeepingStatus.DIRTY) return "DIRTY";
  if (input.housekeepingStatus === HousekeepingStatus.CLEANING) {
    return "CLEANING";
  }
  if (input.housekeepingStatus === HousekeepingStatus.INSPECTING) {
    return "INSPECTING";
  }
  if (input.isReservedToday) return "RESERVED";
  return "AVAILABLE";
}

export function isRoomReadyForCheckIn(status: RoomOperationalStatus): boolean {
  return status === "AVAILABLE";
}

export function getTodayUtcDate(): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
}

/**
 * Permitted housekeeping workflow transitions.
 *
 * - HOUSEKEEPING staff can only progress cleaning states:
 *   DIRTY -> CLEANING
 *   CLEANING -> INSPECTING (cleaning complete) or DIRTY
 *   INSPECTING -> CLEAN (marked inspected & ready) or DIRTY (re-clean)
 *   CLEAN -> DIRTY (flag for cleaning)
 *   Housekeeping CANNOT set or clear OUT_OF_ORDER (maintenance control belongs to Manager / Super Admin).
 * - SUPER_ADMIN and MANAGER can also move any non-occupied room to OUT_OF_ORDER
 *   or restore an OUT_OF_ORDER room to DIRTY / INSPECTING / CLEAN.
 */
const HOUSEKEEPING_WORKFLOW_TRANSITIONS: Record<
  HousekeepingStatus,
  ReadonlyArray<HousekeepingStatus>
> = {
  DIRTY: [HousekeepingStatus.CLEANING],
  CLEANING: [HousekeepingStatus.INSPECTING, HousekeepingStatus.DIRTY],
  INSPECTING: [HousekeepingStatus.CLEAN, HousekeepingStatus.DIRTY],
  CLEAN: [HousekeepingStatus.DIRTY],
  OUT_OF_ORDER: [],
};

const MANAGEMENT_EXTRA_TARGETS: ReadonlyArray<HousekeepingStatus> = [
  HousekeepingStatus.CLEAN,
  HousekeepingStatus.DIRTY,
  HousekeepingStatus.CLEANING,
  HousekeepingStatus.INSPECTING,
  HousekeepingStatus.OUT_OF_ORDER,
];

export function getAllowedHousekeepingTransitions(
  currentStatus: HousekeepingStatus,
  role: StaffRole
): ReadonlyArray<HousekeepingStatus> {
  if (role === "SUPER_ADMIN" || role === "MANAGER") {
    return MANAGEMENT_EXTRA_TARGETS.filter((s) => s !== currentStatus);
  }
  if (role === "HOUSEKEEPING") {
    return HOUSEKEEPING_WORKFLOW_TRANSITIONS[currentStatus] ?? [];
  }
  return [];
}

export function canRoleTransitionHousekeeping(
  role: StaffRole,
  fromStatus: HousekeepingStatus,
  toStatus: HousekeepingStatus
): boolean {
  if (fromStatus === toStatus) return false;
  return getAllowedHousekeepingTransitions(fromStatus, role).includes(toStatus);
}
