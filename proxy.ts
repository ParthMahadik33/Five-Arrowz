import { NextResponse, type NextRequest } from "next/server";

const ADMIN_SESSION_COOKIE_NAME = "fah_admin_session";

/**
 * Next.js 16 Proxy (replaces deprecated middleware.ts).
 *
 * Scoped strictly to `/admin/*` and `/api/admin/*`:
 * - Adds `X-Robots-Tag: noindex, nofollow` to prevent search indexing.
 * - Redirects unauthenticated `/admin` page requests (without session cookie)
 *   to `/admin/login`.
 * - Rejects unauthenticated `/api/admin/*` requests early with 401 JSON.
 *
 * IMPORTANT: Proxy performs cookie-presence gating only. Full database session
 * verification, revocation checks, and role-based authorization are enforced
 * server-side inside every protected Server Component and API route handler.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const sessionCookie = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  const hasCookieFormat =
    typeof sessionCookie === "string" &&
    sessionCookie.length >= 32 &&
    sessionCookie.length <= 128;

  // API admin endpoints: reject missing cookie with 401 immediately
  if (pathname.startsWith("/api/admin")) {
    if (!hasCookieFormat) {
      return NextResponse.json(
        { error: "Authentication required." },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
          },
        }
      );
    }
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  // Allow /admin/login to render (the login page checks DB session before redirecting)
  if (pathname === "/admin/login") {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  // Protected /admin routes: redirect to /admin/login when cookie is missing
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!hasCookieFormat) {
      const loginUrl = new URL("/admin/login", request.url);
      if (pathname !== "/admin" || search) {
        loginUrl.searchParams.set("next", `${pathname}${search}`);
      }
      const redirectResponse = NextResponse.redirect(loginUrl);
      redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
      return redirectResponse;
    }

    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
