import { NextResponse } from "next/server";
import { revokeCurrentStaffSession } from "@/lib/auth/session";

export async function POST() {
  await revokeCurrentStaffSession();

  return NextResponse.json(
    { ok: true },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}
