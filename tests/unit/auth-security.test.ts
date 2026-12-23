import test from "node:test";
import assert from "node:assert/strict";
import { isAllowedOrigin } from "../../src/lib/auth/origin";
import {
  buildClearSessionCookieOptions,
  buildSessionCookieOptions,
  isAuthTimeFresh,
  SESSION_COOKIE_NAME,
} from "../../src/lib/auth/session";
import { hasRequiredRole } from "../../src/lib/auth/types";
import {
  buildCspHeader,
  buildSecurityHeaders,
} from "../../src/lib/security/headers";

test("origin: strict APP_ORIGIN allowlist rejects missing, null, spoofed, and wrong-port origins", () => {
  assert.equal(
    isAllowedOrigin("https://temple.example.org", "https://temple.example.org"),
    true
  );
  assert.equal(
    isAllowedOrigin("http://localhost:3000", "http://localhost:3000/"),
    true
  );
  assert.equal(isAllowedOrigin(null, "https://temple.example.org"), false);
  assert.equal(isAllowedOrigin("null", "https://temple.example.org"), false);
  assert.equal(
    isAllowedOrigin(
      "https://temple.example.org.evil.com",
      "https://temple.example.org"
    ),
    false
  );
  assert.equal(
    isAllowedOrigin("http://localhost:3001", "http://localhost:3000"),
    false
  );
  assert.equal(
    isAllowedOrigin("http://temple.example.org", "https://temple.example.org"),
    false
  );
  assert.equal(isAllowedOrigin("not-a-url", "https://temple.example.org"), false);
});

test("session: cookie name is strictly __session with safe flags", () => {
  assert.equal(SESSION_COOKIE_NAME, "__session");

  const prodOpts = buildSessionCookieOptions(true);
  assert.equal(prodOpts.httpOnly, true);
  assert.equal(prodOpts.secure, true);
  assert.equal(prodOpts.sameSite, "lax");
  assert.equal(prodOpts.path, "/");
  assert.equal(prodOpts.maxAge, 8 * 60 * 60);

  const clearOpts = buildClearSessionCookieOptions(true);
  assert.equal(clearOpts.maxAge, 0);
  assert.equal(clearOpts.secure, true);
});

test("session: auth_time freshness enforces <= 300s window", () => {
  const now = 1_700_000_000_000;
  const nowSec = Math.floor(now / 1000);
  assert.equal(isAuthTimeFresh(nowSec, now), true);
  assert.equal(isAuthTimeFresh(nowSec - 300, now), true);
  assert.equal(isAuthTimeFresh(nowSec - 301, now), false);
  assert.equal(isAuthTimeFresh(0, now), false);
  assert.equal(isAuthTimeFresh(nowSec + 60, now), false);
});

test("rbac: role hierarchy enforces super_admin > content_editor", () => {
  assert.equal(hasRequiredRole("super_admin", "super_admin"), true);
  assert.equal(hasRequiredRole("super_admin", "content_editor"), true);
  assert.equal(hasRequiredRole("super_admin"), true);
  assert.equal(hasRequiredRole("content_editor", "content_editor"), true);
  assert.equal(hasRequiredRole("content_editor", "super_admin"), false);
});

test("security headers: CSP blocks plugins/framing and allows Firebase, blob:, and Razorpay", () => {
  const prodCsp = buildCspHeader(false);
  assert.match(prodCsp, /object-src 'none'/);
  assert.match(prodCsp, /frame-ancestors 'none'/);
  assert.match(prodCsp, /base-uri 'self'/);
  assert.match(prodCsp, /blob:/);
  assert.match(prodCsp, /https:\/\/checkout\.razorpay\.com/);
  assert.match(prodCsp, /https:\/\/api\.razorpay\.com/);
  assert.match(prodCsp, /https:\/\/identitytoolkit\.googleapis\.com/);
  assert.match(prodCsp, /https:\/\/firebasestorage\.googleapis\.com/);
  assert.doesNotMatch(prodCsp, /'unsafe-eval'/);
  assert.match(prodCsp, /upgrade-insecure-requests/);

  const devCsp = buildCspHeader(true);
  assert.match(devCsp, /'unsafe-eval'/);
  assert.doesNotMatch(devCsp, /upgrade-insecure-requests/);

  const previewHeaders = buildSecurityHeaders({
    isDev: false,
    isProductionEnv: false,
  });
  assert.ok(
    previewHeaders.some(
      (h) => h.key === "X-Robots-Tag" && h.value === "noindex, nofollow"
    )
  );
  assert.ok(previewHeaders.some((h) => h.key === "Strict-Transport-Security"));
  assert.ok(previewHeaders.some((h) => h.key === "Permissions-Policy"));

  const prodHeaders = buildSecurityHeaders({
    isDev: false,
    isProductionEnv: true,
  });
  assert.ok(!prodHeaders.some((h) => h.key === "X-Robots-Tag"));
});
