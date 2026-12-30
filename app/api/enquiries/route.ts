import { NextResponse, type NextRequest } from "next/server";
import { bookingEnquirySchema } from "@/lib/validations";
import { checkEnquiryRateLimit } from "@/lib/enquiry-rate-limit";
import { EnquiryEmailError, sendEnquiryEmail } from "@/lib/enquiry-email";

const MIN_HUMAN_FILL_MS = 1200;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
} as const;

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function getTodayIsoInIndia(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export async function POST(request: NextRequest) {
  // 1. Sliding-window rate limit per IP
  const ip = getClientIp(request);
  const rate = checkEnquiryRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Too many enquiry requests from this connection. Please wait a few minutes or call our 24-hours front desk directly.",
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  // 2. Parse JSON body safely
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid enquiry request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { ok: false, error: "Invalid enquiry request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 3. Validate fields via Zod
  const parsed = bookingEnquirySchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        ok: false,
        error:
          parsed.error.issues[0]?.message ??
          "Please check the highlighted enquiry details and try again.",
        fieldErrors,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const data = parsed.data;

  // 4. Anti-spam checks: honeypot + minimum human completion window
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json(
      { ok: false, error: "Unable to process enquiry submission." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (typeof data.formLoadedAt === "number") {
    const elapsed = Date.now() - data.formLoadedAt;
    if (elapsed < MIN_HUMAN_FILL_MS || elapsed > MAX_FORM_AGE_MS) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Please take a moment to review your enquiry details and submit again.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
  }

  // 5. Reject past check-in dates (relative to IST hotel local date)
  const todayIst = getTodayIsoInIndia();
  if (data.checkIn < todayIst) {
    return NextResponse.json(
      {
        ok: false,
        error: "Check-in date cannot be in the past.",
        fieldErrors: { checkIn: "Check-in date cannot be in the past." },
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 6. Send enquiry email to hotelfivearrowz@gmail.com via server-side transactional provider
  try {
    await sendEnquiryEmail(data);
    return NextResponse.json(
      {
        ok: true,
        message:
          "Your enquiry has been submitted successfully. Our reservations team will contact you shortly to assist with your booking.",
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof EnquiryEmailError) {
      const status = err.code === "NOT_CONFIGURED" ? 503 : 502;
      return NextResponse.json(
        {
          ok: false,
          error:
            "We could not send your enquiry email right now. Please try again shortly or reach our 24-hours reservations desk directly by phone or WhatsApp.",
        },
        { status, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          "An unexpected error occurred while sending your enquiry. Please call or WhatsApp our 24-hours reservations desk.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
