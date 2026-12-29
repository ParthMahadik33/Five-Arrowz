import { NextResponse } from "next/server";
import { staffLoginSchema } from "@/lib/auth/validation";
import {
  checkLoginRateLimit,
  clearAccountRateLimit,
  recordFailedLoginAttempt,
} from "@/lib/auth/rate-limit";
import {
  createStaffSession,
  getRequestClientMetadata,
  verifyStaffCredentials,
} from "@/lib/auth/session";

const GENERIC_AUTH_ERROR = "Invalid email or password.";
const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const parsed = staffLoginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please provide valid credentials." },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const { email, password } = parsed.data;
  const meta = await getRequestClientMetadata();

  // Check sliding-window rate limit before running bcrypt
  const rateLimit = checkLoginRateLimit(meta.ipAddress, email);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many sign-in attempts. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          ...SECURITY_HEADERS,
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const staff = await verifyStaffCredentials(email, password);
  if (!staff) {
    recordFailedLoginAttempt(meta.ipAddress, email);
    return NextResponse.json(
      { error: GENERIC_AUTH_ERROR },
      { status: 401, headers: SECURITY_HEADERS }
    );
  }

  clearAccountRateLimit(meta.ipAddress, email);
  await createStaffSession(staff, meta);

  return NextResponse.json(
    {
      user: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
      },
    },
    { status: 200, headers: SECURITY_HEADERS }
  );
}
