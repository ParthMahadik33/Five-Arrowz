import { NextResponse } from "next/server";
import { requireApiStaffSession } from "@/lib/auth/session";
import { getDashboardMetrics } from "@/lib/admin/dashboard";

export async function GET() {
  const auth = await requireApiStaffSession("dashboard:view");
  if (!auth.ok) return auth.response;

  const data = await getDashboardMetrics(auth.session.user.role);

  return NextResponse.json(data, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
