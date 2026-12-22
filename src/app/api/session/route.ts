import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSameOrigin } from "@/lib/auth/origin";
import {
  buildClearSessionCookieOptions,
  buildSessionCookieOptions,
  exchangeIdTokenForSession,
  isSecureSessionCookie,
  revokeAdminTokens,
  SESSION_COOKIE_NAME,
  verifySessionCookieValue,
} from "@/lib/auth/session";
import { AuthError } from "@/lib/auth/types";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

const createSessionSchema = z.object({
  idToken: z.string().trim().min(20, "Invalid sign-in token."),
});

export async function GET() {
  try {
    const cookieStore = await cookies();
    const cookieValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!cookieValue) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const admin = await verifySessionCookieValue(cookieValue);
    if (!admin) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { authenticated: true, admin },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status, headers: NO_STORE_HEADERS }
      );
    }
    console.error(
      "[session:GET] Unexpected error:",
      err instanceof Error ? err.name : "UnknownError"
    );
    return NextResponse.json(
      { error: "Unable to verify session." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid input.",
          issues: parsed.error.issues,
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { cookieValue, admin } = await exchangeIdTokenForSession(
      parsed.data.idToken
    );

    const response = NextResponse.json(
      { authenticated: true, admin },
      { status: 200, headers: NO_STORE_HEADERS }
    );
    response.cookies.set(
      SESSION_COOKIE_NAME,
      cookieValue,
      buildSessionCookieOptions(isSecureSessionCookie())
    );
    return response;
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status, headers: NO_STORE_HEADERS }
      );
    }
    console.error(
      "[session:POST] Unexpected error:",
      err instanceof Error ? err.name : "UnknownError"
    );
    return NextResponse.json(
      { error: "Unable to establish session." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    requireSameOrigin(request);

    const cookieStore = await cookies();
    const cookieValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (cookieValue) {
      const admin = await verifySessionCookieValue(cookieValue);
      if (admin) {
        await revokeAdminTokens(admin.uid);
      }
    }

    const response = NextResponse.json(
      { authenticated: false },
      { status: 200, headers: NO_STORE_HEADERS }
    );
    response.cookies.set(
      SESSION_COOKIE_NAME,
      "",
      buildClearSessionCookieOptions(isSecureSessionCookie())
    );
    return response;
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status, headers: NO_STORE_HEADERS }
      );
    }
    console.error(
      "[session:DELETE] Unexpected error:",
      err instanceof Error ? err.name : "UnknownError"
    );
    return NextResponse.json(
      { error: "Unable to complete sign out." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
