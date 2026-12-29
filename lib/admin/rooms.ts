import {
  HousekeepingStatus,
  ReservationStatus,
  type StaffRole,
} from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/auth/permissions";
import {
  getAllowedHousekeepingTransitions,
  getTodayUtcDate,
  resolveRoomOperationalStatus,
  type RoomOperationalStatus,
} from "@/lib/admin/room-status";

export interface RoomListItem {
  id: string;
  roomNumber: string;
  floor: string | null;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  /** Redacted to null when staff role lacks `rooms:view_tariffs` (e.g. HOUSEKEEPING). */
  baseTariffPaise: number | null;
  housekeepingStatus: HousekeepingStatus;
  operationalStatus: RoomOperationalStatus;
  isActive: boolean;
  isDemoInventory: boolean;
  isOccupied: boolean;
  isReservedToday: boolean;
  /** Non-PII operational reference only (omitted for HOUSEKEEPING). */
  activeBookingCode: string | null;
  allowedHousekeepingTargets: ReadonlyArray<HousekeepingStatus>;
  updatedAt: string;
}

export interface RoomSummaryCounts {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
  dirty: number;
  cleaning: number;
  inspecting: number;
  outOfOrder: number;
  inactive: number;
}

export interface RoomsListResponse {
  asOfDateIso: string;
  rooms: RoomListItem[];
  totalFiltered: number;
  page: number;
  pageSize: number;
  totalPages: number;
  counts: RoomSummaryCounts;
  categories: Array<{ id: string; name: string; slug: string }>;
}

export interface ListRoomsQueryOptions {
  role: StaffRole;
  search?: string;
  categoryId?: string;
  operationalStatus?: RoomOperationalStatus | "ALL";
  housekeepingStatus?: HousekeepingStatus | "ALL";
  sortBy?: "roomNumber" | "category";
  sortDir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export async function listRoomsWithStatus(
  options: ListRoomsQueryOptions
): Promise<RoomsListResponse> {
  const canViewTariffs = hasPermission(options.role, "rooms:view_tariffs");
  const canViewReservations = hasPermission(options.role, "reservations:view");
  const todayUtc = getTodayUtcDate();
  const asOfDateIso = todayUtc.toISOString().slice(0, 10);

  const [roomsRaw, categoriesRaw, activeStays] = await Promise.all([
    prisma.room.findMany({
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            baseTariffPaise: true,
          },
        },
      },
      orderBy: { roomNumber: "asc" },
    }),
    prisma.roomCategory.findMany({
      orderBy: { baseTariffPaise: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.reservation.findMany({
      where: {
        assignedRoomId: { not: null },
        OR: [
          { status: ReservationStatus.CHECKED_IN },
          {
            status: ReservationStatus.CONFIRMED,
            checkInDate: { lte: todayUtc },
            checkOutDate: { gt: todayUtc },
          },
        ],
      },
      select: {
        assignedRoomId: true,
        status: true,
        bookingCode: true,
      },
    }),
  ]);

  const occupiedMap = new Map<string, string>();
  const reservedTodayMap = new Map<string, string>();

  for (const stay of activeStays) {
    if (!stay.assignedRoomId) continue;
    if (stay.status === ReservationStatus.CHECKED_IN) {
      occupiedMap.set(stay.assignedRoomId, stay.bookingCode);
    } else if (stay.status === ReservationStatus.CONFIRMED) {
      reservedTodayMap.set(stay.assignedRoomId, stay.bookingCode);
    }
  }

  const counts: RoomSummaryCounts = {
    total: roomsRaw.length,
    available: 0,
    occupied: 0,
    reserved: 0,
    dirty: 0,
    cleaning: 0,
    inspecting: 0,
    outOfOrder: 0,
    inactive: 0,
  };

  const enriched: RoomListItem[] = roomsRaw.map((room) => {
    const isOccupied = occupiedMap.has(room.id);
    const isReservedToday = !isOccupied && reservedTodayMap.has(room.id);
    const operationalStatus = resolveRoomOperationalStatus({
      isActive: room.isActive,
      housekeepingStatus: room.housekeepingStatus,
      isOccupied,
      isReservedToday,
    });

    switch (operationalStatus) {
      case "AVAILABLE":
        counts.available++;
        break;
      case "OCCUPIED":
        counts.occupied++;
        break;
      case "RESERVED":
        counts.reserved++;
        break;
      case "DIRTY":
        counts.dirty++;
        break;
      case "CLEANING":
        counts.cleaning++;
        break;
      case "INSPECTING":
        counts.inspecting++;
        break;
      case "OUT_OF_ORDER":
        counts.outOfOrder++;
        break;
      case "INACTIVE":
        counts.inactive++;
        break;
    }

    const bookingRef =
      occupiedMap.get(room.id) ?? reservedTodayMap.get(room.id) ?? null;

    return {
      id: room.id,
      roomNumber: room.roomNumber,
      floor: room.floor,
      categoryId: room.categoryId,
      categoryName: room.category.name,
      categorySlug: room.category.slug,
      baseTariffPaise: canViewTariffs ? room.category.baseTariffPaise : null,
      housekeepingStatus: room.housekeepingStatus,
      operationalStatus,
      isActive: room.isActive,
      isDemoInventory: room.isDemoInventory,
      isOccupied,
      isReservedToday,
      activeBookingCode: canViewReservations ? bookingRef : null,
      allowedHousekeepingTargets:
        room.isActive && !isOccupied
          ? getAllowedHousekeepingTransitions(
              room.housekeepingStatus,
              options.role
            )
          : [],
      updatedAt: room.updatedAt.toISOString(),
    };
  });

  // Apply search & filters
  const normalizedSearch = options.search?.trim().toLowerCase() ?? "";
  let filtered = enriched;

  if (normalizedSearch) {
    filtered = filtered.filter(
      (r) =>
        r.roomNumber.toLowerCase().includes(normalizedSearch) ||
        (r.floor?.toLowerCase().includes(normalizedSearch) ?? false) ||
        r.categoryName.toLowerCase().includes(normalizedSearch)
    );
  }

  if (options.categoryId && options.categoryId !== "ALL") {
    filtered = filtered.filter((r) => r.categoryId === options.categoryId);
  }

  if (options.operationalStatus && options.operationalStatus !== "ALL") {
    filtered = filtered.filter(
      (r) => r.operationalStatus === options.operationalStatus
    );
  }

  if (options.housekeepingStatus && options.housekeepingStatus !== "ALL") {
    filtered = filtered.filter(
      (r) => r.housekeepingStatus === options.housekeepingStatus
    );
  }

  // Sort by roomNumber or category
  const sortBy = options.sortBy ?? "roomNumber";
  const sortDir = options.sortDir ?? "asc";
  const dirMult = sortDir === "desc" ? -1 : 1;

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "category") {
      const catCmp = a.categoryName.localeCompare(b.categoryName);
      if (catCmp !== 0) return catCmp * dirMult;
    }
    return (
      a.roomNumber.localeCompare(b.roomNumber, undefined, {
        numeric: true,
        sensitivity: "base",
      }) * dirMult
    );
  });

  // Pagination (defaults gracefully to 25 per page, clamped 1..100)
  const pageSize = Math.min(100, Math.max(1, options.pageSize ?? 25));
  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const page = Math.min(totalPages, Math.max(1, options.page ?? 1));
  const start = (page - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  return {
    asOfDateIso,
    rooms: paginated,
    totalFiltered,
    page,
    pageSize,
    totalPages,
    counts,
    categories: categoriesRaw,
  };
}

export interface RoomCategoryListItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  baseTariffPaise: number;
  extraPersonTariffPaise: number;
  maxOccupancy: number;
  isActive: boolean;
  roomCount: number;
  activeRoomCount: number;
  reservationCount: number;
  canDelete: boolean;
  updatedAt: string;
}

export async function listCategoriesWithCounts(): Promise<
  RoomCategoryListItem[]
> {
  const categories = await prisma.roomCategory.findMany({
    orderBy: [{ baseTariffPaise: "asc" }, { name: "asc" }],
    include: {
      rooms: { select: { id: true, isActive: true } },
      _count: {
        select: {
          rooms: true,
          reservations: true,
        },
      },
    },
  });

  return categories.map((cat) => {
    const roomCount = cat._count.rooms;
    const reservationCount = cat._count.reservations;
    return {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      baseTariffPaise: cat.baseTariffPaise,
      extraPersonTariffPaise: cat.extraPersonTariffPaise,
      maxOccupancy: cat.maxOccupancy,
      isActive: cat.isActive,
      roomCount,
      activeRoomCount: cat.rooms.filter((r) => r.isActive).length,
      reservationCount,
      canDelete: roomCount === 0 && reservationCount === 0,
      updatedAt: cat.updatedAt.toISOString(),
    };
  });
}
