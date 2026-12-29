import { NextResponse } from "next/server";
import { getCurrentStaffSession } from "@/lib/auth/session";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function GET() {
  const session = await getCurrentStaffSession();

  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: SECURITY_HEADERS }
    );
  }

  return NextResponse.json(
    {
      user: session.user,
      expiresAt: session.expiresAt.toISOString(),
    },
    { status: 200, headers: SECURITY_HEADERS }
  );
}
