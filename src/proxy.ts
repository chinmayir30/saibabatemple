import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "__session";

/**
 * Next.js 16 lightweight redirect hint ONLY — NOT the security boundary!
 * Real authentication & authorization always execute inside Server Components,
 * Server Actions, and API Route Handlers (verifying __session signature,
 * revocation, and Postgres administrators.active === true).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const hasCookie = Boolean(
    request.cookies.get(SESSION_COOKIE_NAME)?.value?.trim()
  );

  if (!hasCookie) {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
