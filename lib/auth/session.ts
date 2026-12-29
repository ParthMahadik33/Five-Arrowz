import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { StaffRole } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hasPermission, type AdminPermission } from "@/lib/auth/permissions";

export const ADMIN_SESSION_COOKIE_NAME = "fah_admin_session";
export const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Valid pre-computed bcrypt hash used strictly for constant-time comparison
// when an email does not match any StaffUser row (prevents account enumeration).
const DUMMY_BCRYPT_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8uE0O8jH1p.e2qM2K/l4K8cP7X6n9S";

export interface AuthenticatedStaff {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
}

export interface StaffSessionContext {
  sessionId: string;
  expiresAt: Date;
  user: AuthenticatedStaff;
}

function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function generateOpaqueSessionToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export async function getRequestClientMetadata(): Promise<{
  ipAddress: string;
  userAgent: string;
}> {
  const hdrs = await headers();
  const forwardedFor = hdrs.get("x-forwarded-for");
  const realIp = hdrs.get("x-real-ip");
  const ipAddress =
    forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "127.0.0.1";
  const userAgent = (hdrs.get("user-agent") || "unknown").slice(0, 300);
  return { ipAddress, userAgent };
}

/**
 * Verifies staff email & password using constant-time bcrypt comparison.
 * Returns null on ANY failure (unknown email, wrong password, inactive user)
 * so callers always return a generic authentication error.
 */
export async function verifyStaffCredentials(
  normalizedEmail: string,
  plainPassword: string
): Promise<AuthenticatedStaff | null> {
  const staff = await prisma.staffUser.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      passwordHash: true,
    },
  });

  if (!staff) {
    // Burn comparable CPU time so response timing doesn't leak account existence
    await bcrypt.compare(plainPassword, DUMMY_BCRYPT_HASH);
    return null;
  }

  const passwordValid = await bcrypt.compare(plainPassword, staff.passwordHash);

  if (!passwordValid || !staff.isActive) {
    return null;
  }

  return {
    id: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role,
  };
}

/**
 * Creates a server-side StaffSession row (storing only SHA-256 tokenHash),
 * updates lastLoginAt, writes an AuditLog entry, and sets the HTTP-only cookie.
 */
export async function createStaffSession(
  user: AuthenticatedStaff,
  meta: { ipAddress: string; userAgent: string }
): Promise<{ sessionId: string; expiresAt: Date }> {
  const rawToken = generateOpaqueSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ADMIN_SESSION_TTL_MS);

  const [session] = await prisma.$transaction([
    prisma.staffSession.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        lastSeenAt: now,
      },
      select: { id: true, expiresAt: true },
    }),
    prisma.staffUser.update({
      where: { id: user.id },
      data: { lastLoginAt: now },
      select: { id: true },
    }),
    prisma.auditLog.create({
      data: {
        actorUserId: user.id,
        entityType: "StaffSession",
        entityId: user.id,
        action: "STAFF_LOGIN",
        metadata: {
          role: user.role,
          ipAddress: meta.ipAddress,
        },
      },
      select: { id: true },
    }),
  ]);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { sessionId: session.id, expiresAt: session.expiresAt };
}

/**
 * Reads the HTTP-only cookie and validates it against PostgreSQL StaffSession
 * and StaffUser. Returns null if missing, revoked, expired, or deactivated.
 */
export async function getCurrentStaffSession(): Promise<StaffSessionContext | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;

  if (!rawToken || rawToken.length < 32 || rawToken.length > 128) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();

  const record = await prisma.staffSession.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (
    !record ||
    record.revokedAt !== null ||
    record.expiresAt <= now ||
    !record.user.isActive
  ) {
    return null;
  }

  return {
    sessionId: record.id,
    expiresAt: record.expiresAt,
    user: {
      id: record.user.id,
      name: record.user.name,
      email: record.user.email,
      role: record.user.role,
    },
  };
}

/**
 * Revokes the current session in PostgreSQL (if present) and clears the cookie.
 */
export async function revokeCurrentStaffSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;

  if (rawToken && rawToken.length >= 32 && rawToken.length <= 128) {
    const tokenHash = hashSessionToken(rawToken);
    const existing = await prisma.staffSession.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, revokedAt: true },
    });

    if (existing && existing.revokedAt === null) {
      await prisma.$transaction([
        prisma.staffSession.update({
          where: { id: existing.id },
          data: { revokedAt: new Date() },
          select: { id: true },
        }),
        prisma.auditLog.create({
          data: {
            actorUserId: existing.userId,
            entityType: "StaffSession",
            entityId: existing.id,
            action: "STAFF_LOGOUT",
            metadata: {},
          },
          select: { id: true },
        }),
      ]);
    }
  }

  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}

/**
 * Server Component guard: ensures an active authenticated session exists,
 * redirecting unauthenticated requests to /admin/login.
 */
export async function requireStaffSession(
  redirectPath?: string
): Promise<StaffSessionContext> {
  const session = await getCurrentStaffSession();
  if (!session) {
    const target = redirectPath
      ? `/admin/login?next=${encodeURIComponent(redirectPath)}`
      : "/admin/login";
    redirect(target);
  }
  return session;
}

/**
 * API Route guard: validates DB session AND optional RBAC permission.
 * Always returns `Cache-Control: no-store` on failure responses.
 */
export async function requireApiStaffSession(
  requiredPermission?: AdminPermission
): Promise<
  | { ok: true; session: StaffSessionContext }
  | { ok: false; response: NextResponse }
> {
  const session = await getCurrentStaffSession();

  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
          },
        }
      ),
    };
  }

  if (
    requiredPermission &&
    !hasPermission(session.user.role, requiredPermission)
  ) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden: insufficient role permissions." },
        {
          status: 403,
          headers: {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
          },
        }
      ),
    };
  }

  return { ok: true, session };
}
