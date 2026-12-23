import { getServerEnv } from "@/lib/env";
import { AuthError } from "./types";

/**
 * Verifies the browser Origin header against the exact configured APP_ORIGIN.
 * NEVER skip this on browser-authenticated routes.
 * The ONLY intentional exception in this project is POST /api/webhooks/razorpay
 * (server-to-server), which uses raw-body HMAC signature verification instead.
 */
export function isAllowedOrigin(
  originHeader: string | null,
  expectedOrigin: string
): boolean {
  if (!originHeader) return false;
  const trimmedOrigin = originHeader.trim();
  const trimmedExpected = expectedOrigin.trim().replace(/\/+$/, "");

  try {
    const actual = new URL(trimmedOrigin);
    const expected = new URL(trimmedExpected);
    if (actual.origin === "null") return false;
    return actual.origin === expected.origin;
  } catch {
    return false;
  }
}

export function requireSameOrigin(request: Request): void {
  const { APP_ORIGIN } = getServerEnv();
  const originHeader = request.headers.get("origin");
  if (!isAllowedOrigin(originHeader, APP_ORIGIN)) {
    throw new AuthError(403, "Forbidden: invalid or missing request origin.");
  }
}
