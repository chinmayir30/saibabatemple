import { cookies } from "next/headers";
import { getAdminByUid } from "@/lib/repositories/admins";
import { getAdminAuth } from "./firebase-admin";
import {
  AuthError,
  hasRequiredRole,
  type AdminRole,
  type AuthenticatedAdmin,
} from "./types";

/**
 * Firebase App Hosting strips EVERY cookie except "__session".
 * NEVER rename this cookie.
 */
export const SESSION_COOKIE_NAME = "__session";
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60; // 8 hours
export const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;
export const MAX_AUTH_TIME_AGE_SECONDS = 300; // 5 minutes fresh sign-in window

export function isAuthTimeFresh(
  authTimeSeconds: number,
  nowMs: number = Date.now(),
  maxAgeSeconds: number = MAX_AUTH_TIME_AGE_SECONDS
): boolean {
  const nowSeconds = Math.floor(nowMs / 1000);
  if (!Number.isFinite(authTimeSeconds) || authTimeSeconds <= 0) return false;
  // Allow tiny clock skew up to 30s ahead.
  if (authTimeSeconds > nowSeconds + 30) return false;
  return nowSeconds - authTimeSeconds <= maxAgeSeconds;
}

export function buildSessionCookieOptions(isProd: boolean) {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function buildClearSessionCookieOptions(isProd: boolean) {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}

export async function exchangeIdTokenForSession(idToken: string): Promise<{
  cookieValue: string;
  admin: AuthenticatedAdmin;
}> {
  if (!idToken || idToken.trim().length < 20) {
    throw new AuthError(401, "Missing or invalid sign-in token.");
  }

  const adminAuth = getAdminAuth();
  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(idToken, true);
  } catch (err) {
    if (err instanceof AuthError) throw err;
    throw new AuthError(401, "Invalid or revoked sign-in token.");
  }

  if (!isAuthTimeFresh(decoded.auth_time)) {
    throw new AuthError(
      401,
      "Sign-in session is too old. Please sign in again."
    );
  }

  const adminRecord = await getAdminByUid(decoded.uid);
  if (!adminRecord || !adminRecord.active) {
    throw new AuthError(
      403,
      "This account is not authorized for temple administration."
    );
  }

  const cookieValue = await adminAuth.createSessionCookie(idToken, {
    expiresIn: SESSION_MAX_AGE_MS,
  });

  return {
    cookieValue,
    admin: {
      uid: adminRecord.uid,
      email: adminRecord.email,
      displayName: adminRecord.displayName,
      role: adminRecord.role,
    },
  };
}

export async function verifySessionCookieValue(
  cookieValue: string | undefined
): Promise<AuthenticatedAdmin | null> {
  if (!cookieValue || cookieValue.trim().length === 0) return null;

  const adminAuth = getAdminAuth();
  let decoded;
  try {
    decoded = await adminAuth.verifySessionCookie(cookieValue, true);
  } catch {
    return null;
  }

  // Always re-check Postgres as the single source of truth so disabling
  // an admin in Postgres takes effect instantaneously.
  const adminRecord = await getAdminByUid(decoded.uid);
  if (!adminRecord || !adminRecord.active) return null;

  return {
    uid: adminRecord.uid,
    email: adminRecord.email,
    displayName: adminRecord.displayName,
    role: adminRecord.role,
  };
}

import { getServerEnv } from "@/lib/env";

export function isSecureSessionCookie(): boolean {
  const { APP_ENV } = getServerEnv();
  return APP_ENV === "production" || APP_ENV === "preview";
}

export async function getServerSession(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!cookieValue) return null;
  try {
    return await verifySessionCookieValue(cookieValue);
  } catch (err) {
    console.error(
      "[auth] Failed to verify server session:",
      err instanceof Error ? err.name : "UnknownError"
    );
    throw err;
  }
}

export async function requireAdmin(
  requiredRole?: AdminRole
): Promise<AuthenticatedAdmin> {
  const session = await getServerSession();
  if (!session) {
    throw new AuthError(401, "Authentication required.");
  }
  if (!hasRequiredRole(session.role, requiredRole)) {
    throw new AuthError(403, "Insufficient permissions for this action.");
  }
  return session;
}

export function assertRole(
  session: AuthenticatedAdmin | null,
  requiredRole?: AdminRole
): AuthenticatedAdmin {
  if (!session) {
    throw new AuthError(401, "Authentication required.");
  }
  if (!hasRequiredRole(session.role, requiredRole)) {
    throw new AuthError(403, "Insufficient permissions for this action.");
  }
  return session;
}

export async function revokeAdminTokens(uid: string): Promise<void> {
  await getAdminAuth().revokeRefreshTokens(uid);
}
