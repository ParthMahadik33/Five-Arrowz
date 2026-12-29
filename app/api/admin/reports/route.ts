import { NextResponse } from "next/server";
import { requireApiStaffSession } from "@/lib/auth/session";

/**
 * SUPER_ADMIN + MANAGER-only endpoint placeholder for Phase 6 Reports module.
 * Enforces server-side RBAC without fabricating fake report outputs.
 */
export async function GET() {
  const auth = await requireApiStaffSession("reports:view");
  if (!auth.ok) return auth.response;

  return NextResponse.json(
    {
      moduleStatus: "upcoming",
      plannedPhase: "Phase 6",
      message:
        "Reports & analytics exports are scheduled for Phase 6. Access verified for your role.",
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
