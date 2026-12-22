import test from "node:test";
import assert from "node:assert/strict";
import { parseServerEnv } from "../../src/lib/env";
import {
  formatReceiptNumber,
  getIndianFinancialYear,
  getIstDateString,
  getIstYear,
  isExpired,
  toIstIso,
} from "../../src/lib/date";
import {
  safeGoogleMapsUrl,
  safeHttpsUrl,
  safeWhatsAppUrl,
  sanitizePhoneForTel,
} from "../../src/lib/sanitize";
import { ApiError, apiFetch } from "../../src/lib/api-client";

test("env: production requires exact HTTPS APP_ORIGIN", () => {
  assert.throws(() => parseServerEnv({ APP_ENV: "production" }), /APP_ORIGIN is required/);
  assert.throws(
    () => parseServerEnv({ APP_ENV: "production", APP_ORIGIN: "http://example.org" }),
    /HTTPS origin/
  );
  assert.throws(
    () => parseServerEnv({ APP_ENV: "production", APP_ORIGIN: "https://example.org/" }),
    /trailing slash/
  );
  const ok = parseServerEnv({
    APP_ENV: "production",
    APP_ORIGIN: "https://www.example.org",
    RAZORPAY_KEY_ID: "rzp_live_123456",
  });
  assert.equal(ok.APP_ORIGIN, "https://www.example.org");
  assert.equal(ok.RAZORPAY_KEY_ID, "rzp_live_123456");
});

test("env: blocks rzp_live_ outside production", () => {
  assert.throws(
    () => parseServerEnv({ APP_ENV: "preview", RAZORPAY_KEY_ID: "rzp_live_abc" }),
    /Refusing to start with live Razorpay key/
  );
  assert.throws(
    () => parseServerEnv({ APP_ENV: "development", RAZORPAY_KEY_ID: "rzp_live_abc" }),
    /Refusing to start with live Razorpay key/
  );
  const ok = parseServerEnv({ APP_ENV: "preview", RAZORPAY_KEY_ID: "rzp_test_abc" });
  assert.equal(ok.RAZORPAY_KEY_ID, "rzp_test_abc");
});

test("env: build phase skips strict runtime checks so CI builds cleanly", () => {
  const ok = parseServerEnv({
    APP_ENV: "production",
    NEXT_PHASE: "phase-production-build",
  });
  assert.equal(ok.APP_ENV, "production");
});

test("env: validates paired Firebase credentials and PAN key hex length", () => {
  assert.throws(
    () => parseServerEnv({ FIREBASE_CLIENT_EMAIL: "svc@example.iam.gserviceaccount.com" }),
    /must either both be set/
  );
  assert.throws(
    () => parseServerEnv({ PAN_ENCRYPTION_KEY: "too-short" }),
    /64-character hex string/
  );
  const validHex = "a".repeat(64);
  const ok = parseServerEnv({ PAN_ENCRYPTION_KEY: validHex });
  assert.equal(ok.PAN_ENCRYPTION_KEY, validHex);
});

test("date: IST midnight boundary and year calculation", () => {
  // 2026-12-31 20:00 UTC === 2027-01-01 01:30 IST
  const instant = new Date("2026-12-31T20:00:00Z");
  assert.equal(getIstDateString(instant), "2027-01-01");
  assert.equal(getIstYear(instant), 2027);
});

test("date: Indian financial year boundary (March 31 vs April 1 IST)", () => {
  // 2026-03-31 23:59:59 IST === 2026-03-31T18:29:59Z
  assert.equal(getIndianFinancialYear(new Date("2026-03-31T18:29:59Z")), "2025-26");
  // 2026-04-01 00:00:00 IST === 2026-03-31T18:30:00Z
  assert.equal(getIndianFinancialYear(new Date("2026-03-31T18:30:00Z")), "2026-27");
  assert.equal(formatReceiptNumber("2026-27", 1), "SSB-2026-27-0001");
  assert.equal(formatReceiptNumber("2026-27", 12345), "SSB-2026-27-12345");
  assert.throws(() => formatReceiptNumber("2026/27", 1));
  assert.throws(() => formatReceiptNumber("2026-27", 0));
});

test("date: toIstIso enforces explicit +05:30 offset and rejects bad input", () => {
  assert.equal(toIstIso("2026-12-22", "06:30"), "2026-12-22T06:30:00+05:30");
  assert.throws(() => toIstIso("22-12-2026", "06:30"));
  assert.throws(() => toIstIso("2026-12-22", "25:00"));
});

test("date: isExpired checks expiry accurately", () => {
  const now = new Date("2026-12-22T10:00:00Z");
  assert.equal(isExpired(null, now), false);
  assert.equal(isExpired("2026-12-22T09:59:59Z", now), true);
  assert.equal(isExpired("2026-12-22T10:00:01Z", now), false);
  assert.equal(isExpired("not-a-date", now), true);
});

test("sanitize: URL and Google Maps allowlists reject unsafe values", () => {
  assert.equal(safeHttpsUrl("javascript:alert(1)"), null);
  assert.equal(safeHttpsUrl("http://example.org"), null);
  assert.equal(safeHttpsUrl("https://user:pass@example.org"), null);
  assert.equal(safeHttpsUrl("https://example.org/path"), "https://example.org/path");

  assert.ok(safeGoogleMapsUrl("https://www.google.com/maps/place/Temple"));
  assert.ok(safeGoogleMapsUrl("https://maps.app.goo.gl/abc123"));
  assert.ok(safeGoogleMapsUrl("https://google.com/maps?q=12.9,77.6"));
  assert.equal(safeGoogleMapsUrl("https://www.google.com/search?q=temple"), null);
  assert.equal(safeGoogleMapsUrl("https://evil.example/maps"), null);
  assert.equal(safeGoogleMapsUrl("javascript:alert(1)"), null);
});

test("sanitize: phone and WhatsApp helpers", () => {
  assert.equal(sanitizePhoneForTel("+91 98765-43210"), "+919876543210");
  assert.equal(sanitizePhoneForTel("12345"), null);
  assert.equal(safeWhatsAppUrl("98765 43210"), "https://wa.me/919876543210");
  assert.equal(safeWhatsAppUrl("+91-98765-43210"), "https://wa.me/919876543210");
  assert.equal(safeWhatsAppUrl("abc"), null);
});

test("apiFetch: handles JSON success, HTML 502 error, and Zod issues cleanly", async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ status: "ok" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    const ok = await apiFetch<{ status: string }>("/api/health");
    assert.equal(ok.status, "ok");

    globalThis.fetch = async () =>
      new Response("<html><body>502 Bad Gateway</body></html>", {
        status: 502,
        headers: { "content-type": "text/html" },
      });
    await assert.rejects(
      () => apiFetch("/api/test"),
      (err: unknown) =>
        err instanceof ApiError &&
        err.status === 502 &&
        err.message.includes("HTTP 502")
    );

    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          error: "Validation failed",
          issues: [{ path: ["phone"], message: "Invalid phone number" }],
        }),
        { status: 400, headers: { "content-type": "application/json" } }
      );
    await assert.rejects(
      () => apiFetch("/api/test"),
      (err: unknown) =>
        err instanceof ApiError &&
        err.status === 400 &&
        err.issues.length === 1 &&
        err.issues[0]?.message === "Invalid phone number"
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
