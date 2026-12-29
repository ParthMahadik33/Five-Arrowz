import {
  HousekeepingStatus,
  PaymentStatus,
  ReservationStatus,
  type StaffRole,
} from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/auth/permissions";
import {
  getTodayUtcDate,
  resolveRoomOperationalStatus,
} from "@/lib/admin/room-status";

export interface DashboardCategoryBreakdown {
  id: string;
  name: string;
  slug: string;
  baseTariffPaise: number;
  extraPersonTariffPaise: number;
  totalRooms: number;
  activeRooms: number;
  cleanRooms: number;
  dirtyRooms: number;
  cleaningRooms: number;
  inspectingRooms: number;
  outOfOrderRooms: number;
}

export interface DashboardRecentReservation {
  id: string;
  bookingCode: string;
  guestName: string;
  categoryName: string;
  assignedRoomNumber: string | null;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  status: ReservationStatus;
  source: string;
  totalPaise: number | null;
}

export interface DashboardMetricsData {
  environment: {
    neonBranch: string;
    isDemoEnvironment: boolean;
    demoRoomCount: number;
    isTaxSettingDemo: boolean;
    isCancellationPolicyDemo: boolean;
    hotelName: string;
  };
  asOfDateIso: string;
  kpis: {
    totalRooms: number;
    activeRooms: number;
    availableRooms: number;
    occupiedRooms: number;
    reservedRooms: number;
    outOfOrderRooms: number;
    todaysCheckIns: number;
    todaysCheckOuts: number;
    activeReservations: number;
    pendingPaymentsCount: number | null;
    pendingPaymentsAmountPaise: number | null;
  };
  housekeepingBreakdown: {
    clean: number;
    dirty: number;
    cleaning: number;
    inspecting: number;
    outOfOrder: number;
  };
  categories: DashboardCategoryBreakdown[];
  recentReservations: DashboardRecentReservation[];
}

/**
 * Fetches live operational dashboard metrics from PostgreSQL (Neon dev).
 * Uses the shared `resolveRoomOperationalStatus` engine so dirty, cleaning,
 * inspecting, out-of-order, inactive, occupied, and today-reserved rooms are
 * NEVER miscounted as available for check-in.
 */
export async function getDashboardMetrics(
  role: StaffRole
): Promise<DashboardMetricsData> {
  const canViewFinancials = hasPermission(role, "dashboard:view_financials");
  const todayUtc = getTodayUtcDate();
  const asOfDateIso = todayUtc.toISOString().slice(0, 10);

  const [
    hotelSetting,
    rooms,
    categories,
    activeRoomStays,
    todaysCheckIns,
    todaysCheckOuts,
    activeReservations,
    pendingPaymentAgg,
    recentReservationsRaw,
  ] = await Promise.all([
    prisma.hotelSetting.findUnique({ where: { id: "default" } }),
    prisma.room.findMany({
      select: {
        id: true,
        categoryId: true,
        housekeepingStatus: true,
        isActive: true,
        isDemoInventory: true,
      },
    }),
    prisma.roomCategory.findMany({
      where: { isActive: true },
      orderBy: { baseTariffPaise: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        baseTariffPaise: true,
        extraPersonTariffPaise: true,
      },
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
      select: { assignedRoomId: true, status: true },
    }),
    prisma.reservation.count({
      where: {
        checkInDate: todayUtc,
        status: {
          in: [
            ReservationStatus.PENDING_PAYMENT,
            ReservationStatus.CONFIRMED,
            ReservationStatus.CHECKED_IN,
          ],
        },
      },
    }),
    prisma.reservation.count({
      where: {
        checkOutDate: todayUtc,
        status: {
          in: [ReservationStatus.CHECKED_IN, ReservationStatus.CHECKED_OUT],
        },
      },
    }),
    prisma.reservation.count({
      where: {
        status: {
          in: [
            ReservationStatus.PENDING_PAYMENT,
            ReservationStatus.CONFIRMED,
            ReservationStatus.CHECKED_IN,
          ],
        },
      },
    }),
    canViewFinancials
      ? prisma.payment.aggregate({
          where: {
            status: {
              in: [PaymentStatus.CREATED, PaymentStatus.AUTHORIZED],
            },
          },
          _count: { _all: true },
          _sum: { amountPaise: true },
        })
      : Promise.resolve(null),
    prisma.reservation.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        bookingCode: true,
        checkInDate: true,
        checkOutDate: true,
        adults: true,
        children: true,
        status: true,
        source: true,
        totalPaise: true,
        guest: { select: { fullName: true } },
        roomCategory: { select: { name: true } },
        assignedRoom: { select: { roomNumber: true } },
      },
    }),
  ]);

  const occupiedRoomIds = new Set<string>();
  const reservedTodayRoomIds = new Set<string>();

  for (const stay of activeRoomStays) {
    if (!stay.assignedRoomId) continue;
    if (stay.status === ReservationStatus.CHECKED_IN) {
      occupiedRoomIds.add(stay.assignedRoomId);
    } else if (stay.status === ReservationStatus.CONFIRMED) {
      reservedTodayRoomIds.add(stay.assignedRoomId);
    }
  }

  const totalRooms = rooms.length;
  const activeRooms = rooms.filter((r) => r.isActive).length;
  const demoRoomCount = rooms.filter((r) => r.isDemoInventory).length;

  let clean = 0;
  let dirty = 0;
  let cleaning = 0;
  let inspecting = 0;
  let outOfOrder = 0;

  let availableRooms = 0;
  let occupiedRooms = 0;
  let reservedRooms = 0;

  for (const r of rooms) {
    if (r.housekeepingStatus === HousekeepingStatus.CLEAN) clean++;
    else if (r.housekeepingStatus === HousekeepingStatus.DIRTY) dirty++;
    else if (r.housekeepingStatus === HousekeepingStatus.CLEANING) cleaning++;
    else if (r.housekeepingStatus === HousekeepingStatus.INSPECTING) inspecting++;
    else if (r.housekeepingStatus === HousekeepingStatus.OUT_OF_ORDER) outOfOrder++;

    const opStatus = resolveRoomOperationalStatus({
      isActive: r.isActive,
      housekeepingStatus: r.housekeepingStatus,
      isOccupied: occupiedRoomIds.has(r.id),
      isReservedToday:
        !occupiedRoomIds.has(r.id) && reservedTodayRoomIds.has(r.id),
    });

    if (opStatus === "AVAILABLE") availableRooms++;
    else if (opStatus === "OCCUPIED") occupiedRooms++;
    else if (opStatus === "RESERVED") reservedRooms++;
  }

  const categoryBreakdown: DashboardCategoryBreakdown[] = categories.map((cat) => {
    const catRooms = rooms.filter((r) => r.categoryId === cat.id);
    return {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      baseTariffPaise: cat.baseTariffPaise,
      extraPersonTariffPaise: cat.extraPersonTariffPaise,
      totalRooms: catRooms.length,
      activeRooms: catRooms.filter((r) => r.isActive).length,
      cleanRooms: catRooms.filter(
        (r) => r.housekeepingStatus === HousekeepingStatus.CLEAN
      ).length,
      dirtyRooms: catRooms.filter(
        (r) => r.housekeepingStatus === HousekeepingStatus.DIRTY
      ).length,
      cleaningRooms: catRooms.filter(
        (r) => r.housekeepingStatus === HousekeepingStatus.CLEANING
      ).length,
      inspectingRooms: catRooms.filter(
        (r) => r.housekeepingStatus === HousekeepingStatus.INSPECTING
      ).length,
      outOfOrderRooms: catRooms.filter(
        (r) => r.housekeepingStatus === HousekeepingStatus.OUT_OF_ORDER
      ).length,
    };
  });

  const recentReservations: DashboardRecentReservation[] =
    recentReservationsRaw.map((r) => ({
      id: r.id,
      bookingCode: r.bookingCode,
      guestName: r.guest.fullName,
      categoryName: r.roomCategory.name,
      assignedRoomNumber: r.assignedRoom?.roomNumber ?? null,
      checkInDate: r.checkInDate.toISOString().slice(0, 10),
      checkOutDate: r.checkOutDate.toISOString().slice(0, 10),
      adults: r.adults,
      children: r.children,
      status: r.status,
      source: r.source,
      totalPaise: canViewFinancials ? r.totalPaise : null,
    }));

  const neonBranch = process.env.NEON_BRANCH || "development";
  const isDemoEnvironment =
    neonBranch !== "production" ||
    demoRoomCount > 0 ||
    (hotelSetting?.isTaxSettingDemo ?? true);

  return {
    environment: {
      neonBranch,
      isDemoEnvironment,
      demoRoomCount,
      isTaxSettingDemo: hotelSetting?.isTaxSettingDemo ?? true,
      isCancellationPolicyDemo: hotelSetting?.isCancellationPolicyDemo ?? true,
      hotelName: hotelSetting?.hotelName ?? "Five Arrowz Hotel",
    },
    asOfDateIso,
    kpis: {
      totalRooms,
      activeRooms,
      availableRooms,
      occupiedRooms,
      reservedRooms,
      outOfOrderRooms: outOfOrder,
      todaysCheckIns,
      todaysCheckOuts,
      activeReservations,
      pendingPaymentsCount: pendingPaymentAgg
        ? pendingPaymentAgg._count._all
        : null,
      pendingPaymentsAmountPaise: pendingPaymentAgg
        ? (pendingPaymentAgg._sum.amountPaise ?? 0)
        : null,
    },
    housekeepingBreakdown: {
      clean,
      dirty,
      cleaning,
      inspecting,
      outOfOrder,
    },
    categories: categoryBreakdown,
    recentReservations,
  };
}
