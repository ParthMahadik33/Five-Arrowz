import { NextResponse, type NextRequest } from "next/server";
import {
  HousekeepingStatus,
  Prisma,
  ReservationStatus,
} from "@/lib/generated/prisma/client";
import { requireApiStaffSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { updateRoomSchema } from "@/lib/admin/room-validations";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireApiStaffSession("rooms:manage_inventory");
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

  const parsed = updateRoomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const input = parsed.data;

  const existing = await prisma.room.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true } },
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Room not found." },
      { status: 404, headers: SECURITY_HEADERS }
    );
  }

  // Check if room is currently occupied by a CHECKED_IN guest
  const activeOccupiedCount = await prisma.reservation.count({
    where: {
      assignedRoomId: id,
      status: ReservationStatus.CHECKED_IN,
    },
  });

  if (activeOccupiedCount > 0) {
    if (input.isActive === false) {
      return NextResponse.json(
        { error: "Cannot deactivate a room while a guest is currently checked in." },
        { status: 409, headers: SECURITY_HEADERS }
      );
    }
    if (input.housekeepingStatus === HousekeepingStatus.OUT_OF_ORDER) {
      return NextResponse.json(
        { error: "Cannot mark an occupied room Out of Order until the guest checks out." },
        { status: 409, headers: SECURITY_HEADERS }
      );
    }
    if (input.categoryId && input.categoryId !== existing.categoryId) {
      return NextResponse.json(
        { error: "Cannot change room category while a guest is currently checked in." },
        { status: 409, headers: SECURITY_HEADERS }
      );
    }
  }

  let nextCategoryName = existing.category.name;
  if (input.categoryId && input.categoryId !== existing.categoryId) {
    const nextCategory = await prisma.roomCategory.findUnique({
      where: { id: input.categoryId },
      select: { id: true, name: true },
    });
    if (!nextCategory) {
      return NextResponse.json(
        { error: "Selected room category does not exist." },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }
    nextCategoryName = nextCategory.name;
  }

  // Determine the most specific audit action(s) to record
  const actions: string[] = [];
  if (
    input.isActive !== undefined &&
    input.isActive !== existing.isActive
  ) {
    actions.push(input.isActive ? "ROOM_ACTIVATED" : "ROOM_DEACTIVATED");
  }
  if (
    input.housekeepingStatus !== undefined &&
    input.housekeepingStatus !== existing.housekeepingStatus
  ) {
    if (input.housekeepingStatus === HousekeepingStatus.OUT_OF_ORDER) {
      actions.push("ROOM_MARKED_OUT_OF_ORDER");
    } else if (existing.housekeepingStatus === HousekeepingStatus.OUT_OF_ORDER) {
      actions.push("ROOM_RESTORED");
    } else {
      actions.push("HOUSEKEEPING_STATUS_CHANGED");
    }
  }
  if (
    (input.roomNumber !== undefined && input.roomNumber !== existing.roomNumber) ||
    (input.floor !== undefined && input.floor !== existing.floor) ||
    (input.categoryId !== undefined && input.categoryId !== existing.categoryId) ||
    actions.length === 0
  ) {
    actions.push("ROOM_UPDATED");
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const room = await tx.room.update({
        where: { id },
        data: {
          ...(input.roomNumber !== undefined
            ? { roomNumber: input.roomNumber }
            : {}),
          ...(input.floor !== undefined ? { floor: input.floor } : {}),
          ...(input.categoryId !== undefined
            ? { categoryId: input.categoryId }
            : {}),
          ...(input.housekeepingStatus !== undefined
            ? { housekeepingStatus: input.housekeepingStatus }
            : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      });

      const beforeSnapshot = {
        roomNumber: existing.roomNumber,
        floor: existing.floor,
        categoryId: existing.categoryId,
        categoryName: existing.category.name,
        housekeepingStatus: existing.housekeepingStatus,
        isActive: existing.isActive,
      };
      const afterSnapshot = {
        roomNumber: room.roomNumber,
        floor: room.floor,
        categoryId: room.categoryId,
        categoryName: nextCategoryName,
        housekeepingStatus: room.housekeepingStatus,
        isActive: room.isActive,
      };

      for (const action of actions) {
        await tx.auditLog.create({
          data: {
            actorUserId: auth.session.user.id,
            entityType: "Room",
            entityId: room.id,
            action,
            metadata: {
              before: beforeSnapshot,
              after: afterSnapshot,
              ...(input.reason ? { reason: input.reason } : {}),
            },
          },
        });
      }

      return room;
    });

    return NextResponse.json(
      { room: updated },
      { status: 200, headers: SECURITY_HEADERS }
    );
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error: `Room number "${input.roomNumber}" is already assigned to another room.`,
        },
        { status: 409, headers: SECURITY_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unable to update room right now. Please try again." },
      { status: 500, headers: SECURITY_HEADERS }
    );
  }
}
