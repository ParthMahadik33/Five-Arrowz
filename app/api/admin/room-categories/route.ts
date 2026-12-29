import { NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { requireApiStaffSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { listCategoriesWithCounts } from "@/lib/admin/rooms";
import {
  createRoomCategorySchema,
  slugifyCategoryName,
} from "@/lib/admin/room-validations";
import { rupeesToPaise } from "@/lib/money";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function GET() {
  const auth = await requireApiStaffSession("rooms:view_tariffs");
  if (!auth.ok) return auth.response;

  const categories = await listCategoriesWithCounts();
  return NextResponse.json(
    { categories },
    { status: 200, headers: SECURITY_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireApiStaffSession("rooms:manage_categories");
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

  const parsed = createRoomCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category details." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const input = parsed.data;
  const slug = input.slug || slugifyCategoryName(input.name);
  if (!slug) {
    return NextResponse.json(
      { error: "Unable to derive a valid slug from the category name." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const baseTariffPaise = rupeesToPaise(input.baseTariffInr);
  const extraPersonTariffPaise = rupeesToPaise(input.extraPersonTariffInr);

  try {
    const created = await prisma.$transaction(async (tx) => {
      const category = await tx.roomCategory.create({
        data: {
          name: input.name,
          slug,
          description: input.description,
          baseTariffPaise,
          extraPersonTariffPaise,
          maxOccupancy: input.maxOccupancy,
          isActive: input.isActive,
        },
      });

      await tx.auditLog.create({
        data: {
          actorUserId: auth.session.user.id,
          entityType: "RoomCategory",
          entityId: category.id,
          action: "ROOM_CATEGORY_CREATED",
          metadata: {
            after: {
              name: category.name,
              slug: category.slug,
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
      { category: created },
      { status: 201, headers: SECURITY_HEADERS }
    );
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error: `A room category named "${input.name}" (or slug "${slug}") already exists.`,
        },
        { status: 409, headers: SECURITY_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unable to create room category right now. Please try again." },
      { status: 500, headers: SECURITY_HEADERS }
    );
  }
}
