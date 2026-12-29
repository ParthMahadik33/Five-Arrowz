import { NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { requireApiStaffSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { updateRoomCategorySchema } from "@/lib/admin/room-validations";
import { rupeesToPaise } from "@/lib/money";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireApiStaffSession("rooms:manage_categories");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json(
      { error: "Invalid category identifier." },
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

  const parsed = updateRoomCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category update." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const input = parsed.data;
  const existing = await prisma.roomCategory.findUnique({ where: { id } });

  if (!existing) {
    return NextResponse.json(
      { error: "Room category not found." },
      { status: 404, headers: SECURITY_HEADERS }
    );
  }

  const nextBaseTariffPaise =
    input.baseTariffInr !== undefined
      ? rupeesToPaise(input.baseTariffInr)
      : undefined;
  const nextExtraPersonTariffPaise =
    input.extraPersonTariffInr !== undefined
      ? rupeesToPaise(input.extraPersonTariffInr)
      : undefined;

  const tariffChanged =
    (nextBaseTariffPaise !== undefined &&
      nextBaseTariffPaise !== existing.baseTariffPaise) ||
    (nextExtraPersonTariffPaise !== undefined &&
      nextExtraPersonTariffPaise !== existing.extraPersonTariffPaise);

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const category = await tx.roomCategory.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(nextBaseTariffPaise !== undefined
            ? { baseTariffPaise: nextBaseTariffPaise }
            : {}),
          ...(nextExtraPersonTariffPaise !== undefined
            ? { extraPersonTariffPaise: nextExtraPersonTariffPaise }
            : {}),
          ...(input.maxOccupancy !== undefined
            ? { maxOccupancy: input.maxOccupancy }
            : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: auth.session.user.id,
          entityType: "RoomCategory",
          entityId: category.id,
          action: tariffChanged
            ? "ROOM_CATEGORY_TARIFF_UPDATED"
            : "ROOM_CATEGORY_UPDATED",
          metadata: {
            before: {
              name: existing.name,
              description: existing.description,
              baseTariffPaise: existing.baseTariffPaise,
              extraPersonTariffPaise: existing.extraPersonTariffPaise,
              maxOccupancy: existing.maxOccupancy,
              isActive: existing.isActive,
            },
            after: {
              name: category.name,
              description: category.description,
              baseTariffPaise: category.baseTariffPaise,
              extraPersonTariffPaise: category.extraPersonTariffPaise,
              maxOccupancy: category.maxOccupancy,
              isActive: category.isActive,
            },
          },
        },
      });

      return category;
    });

    return NextResponse.json(
      { category: updated },
      { status: 200, headers: SECURITY_HEADERS }
    );
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error: `A room category named "${input.name}" already exists.`,
        },
        { status: 409, headers: SECURITY_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unable to update room category right now. Please try again." },
      { status: 500, headers: SECURITY_HEADERS }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireApiStaffSession("rooms:manage_categories");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json(
      { error: "Invalid category identifier." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const existing = await prisma.roomCategory.findUnique({
    where: { id },
    include: {
      _count: {
        select: { rooms: true, reservations: true },
      },
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Room category not found." },
      { status: 404, headers: SECURITY_HEADERS }
    );
  }

  if (existing._count.rooms > 0 || existing._count.reservations > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete "${existing.name}" because it is linked to ${existing._count.rooms} room(s) and ${existing._count.reservations} reservation(s).`,
      },
      { status: 409, headers: SECURITY_HEADERS }
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.roomCategory.delete({ where: { id } });
    await tx.auditLog.create({
      data: {
        actorUserId: auth.session.user.id,
        entityType: "RoomCategory",
        entityId: id,
        action: "ROOM_CATEGORY_DELETED",
        metadata: {
          before: {
            name: existing.name,
            slug: existing.slug,
            baseTariffPaise: existing.baseTariffPaise,
          },
        },
      },
    });
  });

  return NextResponse.json(
    { deleted: true, id },
    { status: 200, headers: SECURITY_HEADERS }
  );
}
