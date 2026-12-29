import { NextResponse } from "next/server";
import { requireApiStaffSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

/**
 * SUPER_ADMIN-only read-only endpoint verifying least-privilege RBAC on staff data.
 * Never selects or returns password hashes or session tokens.
 */
export async function GET() {
  const auth = await requireApiStaffSession("staff:manage");
  if (!auth.ok) return auth.response;

  const staff = await prisma.staffUser.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json(
    {
      moduleStatus: "upcoming",
      plannedPhase: "Phase 6",
      staffCount: staff.length,
      staff,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}
