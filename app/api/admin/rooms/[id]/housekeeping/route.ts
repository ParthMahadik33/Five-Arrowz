import { NextResponse, type NextRequest } from "next/server";
import {
  HousekeepingStatus,
  ReservationStatus,
} from "@/lib/generated/prisma/client";
import { requireApiStaffSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { updateHousekeepingSchema } from "@/lib/admin/room-validations";
import { canRoleTransitionHousekeeping } from "@/lib/admin/room-status";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * Dedicated housekeeping status transition endpoint.
 * Enforces role-specific transition rules server-side:
 * - HOUSEKEEPING: DIRTY -> CLEANING -> INSPECTING -> CLEAN (and revert to DIRTY).
 *   Cannot set or clear OUT_OF_ORDER.
 * - MANAGER / SUPER_ADMIN: Full housekeeping & OUT_OF_ORDER/restore control.
 * - RECEPTIONIST: Forbidden (403) — read-only on rooms/availability.
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireApiStaffSession("rooms:update_housekeeping");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json(
      { error: "Invalid room identifier." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const parsed = updateHousekeepingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please provide a valid housekeeping status.",
      },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const nextStatus = parsed.data.housekeepingStatus;
  const role = auth.session.user.role;

  const existing = await prisma.room.findUnique({
    where: { id },
    select: {
      id: true,
      roomNumber: true,
      housekeepingStatus: true,
      isActive: true,
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Room not found." },
      { status: 404, headers: SECURITY_HEADERS }
    );
  }

  if (!existing.isActive) {
    return NextResponse.json(
      { error: "Cannot change housekeeping status of an inactive room." },
      { status: 409, headers: SECURITY_HEADERS }
    );
  }

  if (existing.housekeepingStatus === nextStatus) {
    return NextResponse.json(
      { room: existing, unchanged: true },
      { status: 200, headers: SECURITY_HEADERS }
    );
  }

  if (!canRoleTransitionHousekeeping(role, existing.housekeepingStatus, nextStatus)) {
    return NextResponse.json(
      {
        error:
          role === "HOUSEKEEPING" &&
          (existing.housekeepingStatus === HousekeepingStatus.OUT_OF_ORDER ||
            nextStatus === HousekeepingStatus.OUT_OF_ORDER)
            ? "Forbidden: only Management can mark a room Out of Order or restore it."
            : `Status transition from ${existing.housekeepingStatus} to ${nextStatus} is not permitted for your role.`,
      },
      { status: 403, headers: SECURITY_HEADERS }
    );
  }

  // Prevent marking an occupied room Out of Order or cleaning-in-progress while checked in
  const occupiedCount = await prisma.reservation.count({
    where: {
      assignedRoomId: id,
      status: ReservationStatus.CHECKED_IN,
    },
  });

  if (occupiedCount > 0) {
    return NextResponse.json(
      {
        error:
          "This room is currently occupied by a checked-in guest. Housekeeping turnover transitions are locked until check-out.",
      },
      { status: 409, headers: SECURITY_HEADERS }
    );
  }

  const action =
    nextStatus === HousekeepingStatus.OUT_OF_ORDER
      ? "ROOM_MARKED_OUT_OF_ORDER"
      : existing.housekeepingStatus === HousekeepingStatus.OUT_OF_ORDER
        ? "ROOM_RESTORED"
        : "HOUSEKEEPING_STATUS_CHANGED";

  const updated = await prisma.$transaction(async (tx) => {
    const room = await tx.room.update({
      where: { id },
      data: { housekeepingStatus: nextStatus },
      select: {
        id: true,
        roomNumber: true,
        housekeepingStatus: true,
        isActive: true,
        updatedAt: true,
      },
    });

    await tx.auditLog.create({
      data: {
        actorUserId: auth.session.user.id,
        entityType: "Room",
        entityId: room.id,
        action,
        metadata: {
          roomNumber: room.roomNumber,
          before: { housekeepingStatus: existing.housekeepingStatus },
          after: { housekeepingStatus: room.housekeepingStatus },
          ...(parsed.data.note ? { note: parsed.data.note } : {}),
        },
      },
    });

    return room;
  });

  return NextResponse.json(
    { room: updated },
    { status: 200, headers: SECURITY_HEADERS }
  );
}
