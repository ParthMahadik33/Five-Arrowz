import { NextResponse, type NextRequest } from "next/server";
import { HousekeepingStatus, Prisma } from "@/lib/generated/prisma/client";
import { requireApiStaffSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { listRoomsWithStatus } from "@/lib/admin/rooms";
import { createRoomSchema } from "@/lib/admin/room-validations";
import type { RoomOperationalStatus } from "@/lib/admin/room-status";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

const VALID_OPERATIONAL_STATUSES = new Set<string>([
  "ALL",
  "AVAILABLE",
  "OCCUPIED",
  "RESERVED",
  "DIRTY",
  "CLEANING",
  "INSPECTING",
  "OUT_OF_ORDER",
  "INACTIVE",
]);

const VALID_HOUSEKEEPING_STATUSES = new Set<string>([
  "ALL",
  ...Object.values(HousekeepingStatus),
]);

export async function GET(request: NextRequest) {
  const auth = await requireApiStaffSession("rooms:view");
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search") ?? undefined;
  const categoryId = searchParams.get("categoryId") ?? "ALL";
  const rawStatus = searchParams.get("status") ?? "ALL";
  const rawHk = searchParams.get("housekeepingStatus") ?? "ALL";
  const sortBy =
    searchParams.get("sortBy") === "category" ? "category" : "roomNumber";
  const sortDir = searchParams.get("sortDir") === "desc" ? "desc" : "asc";
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10) || 1;
  const pageSize =
    Number.parseInt(searchParams.get("pageSize") ?? "25", 10) || 25;

  const operationalStatus = (
    VALID_OPERATIONAL_STATUSES.has(rawStatus) ? rawStatus : "ALL"
  ) as RoomOperationalStatus | "ALL";

  const housekeepingStatus = (
    VALID_HOUSEKEEPING_STATUSES.has(rawHk) ? rawHk : "ALL"
  ) as HousekeepingStatus | "ALL";

  const data = await listRoomsWithStatus({
    role: auth.session.user.role,
    search,
    categoryId,
    operationalStatus,
    housekeepingStatus,
    sortBy,
    sortDir,
    page,
    pageSize,
  });

  return NextResponse.json(data, { status: 200, headers: SECURITY_HEADERS });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiStaffSession("rooms:manage_inventory");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const parsed = createRoomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid room details." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const input = parsed.data;

  // Verify category exists before creating room
  const category = await prisma.roomCategory.findUnique({
    where: { id: input.categoryId },
    select: { id: true, name: true },
  });
  if (!category) {
    return NextResponse.json(
      { error: "Selected room category does not exist." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const room = await tx.room.create({
        data: {
          roomNumber: input.roomNumber,
          floor: input.floor,
          categoryId: input.categoryId,
          housekeepingStatus: input.housekeepingStatus,
          isActive: input.isActive,
          isDemoInventory: input.isDemoInventory,
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: auth.session.user.id,
          entityType: "Room",
          entityId: room.id,
          action: "ROOM_CREATED",
          metadata: {
            after: {
              roomNumber: room.roomNumber,
              floor: room.floor,
              categoryId: room.categoryId,
              categoryName: room.category.name,
              housekeepingStatus: room.housekeepingStatus,
              isActive: room.isActive,
              isDemoInventory: room.isDemoInventory,
            },
          },
        },
      });

      return room;
    });

    return NextResponse.json(
      { room: created },
      { status: 201, headers: SECURITY_HEADERS }
    );
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error: `Room number "${input.roomNumber}" already exists. Please use a unique room number.`,
        },
        { status: 409, headers: SECURITY_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unable to create room right now. Please try again." },
      { status: 500, headers: SECURITY_HEADERS }
    );
  }
}
