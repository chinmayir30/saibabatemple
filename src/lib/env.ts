import { z } from "zod";

const appEnvSchema = z.enum(["development", "preview", "production"]);

export type AppEnv = z.infer<typeof appEnvSchema>;

export interface ServerEnv {
  APP_ENV: AppEnv;
  APP_ORIGIN: string;
  DATABASE_URL: string | undefined;
  READY_CHECK_TOKEN: string | undefined;
  FIREBASE_PROJECT_ID: string | undefined;
  FIREBASE_STORAGE_BUCKET: string | undefined;
  FIREBASE_CLIENT_EMAIL: string | undefined;
  FIREBASE_PRIVATE_KEY: string | undefined;
  FIREBASE_WEB_API_KEY: string | undefined;
  FIREBASE_WEB_AUTH_DOMAIN: string | undefined;
  FIREBASE_WEB_APP_ID: string | undefined;
  RAZORPAY_KEY_ID: string | undefined;
  RAZORPAY_KEY_SECRET: string | undefined;
  RAZORPAY_WEBHOOK_SECRET: string | undefined;
  PAN_ENCRYPTION_KEY: string | undefined;
  RESEND_API_KEY: string | undefined;
  EMAIL_FROM: string | undefined;
}

const optionalNonEmpty = z
  .string()
  .optional()
  .transform((val) => {
    const trimmed = val?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  });

const rawEnvSchema = z.object({
  APP_ENV: appEnvSchema.optional().default("development"),
  APP_ORIGIN: optionalNonEmpty,
  DATABASE_URL: optionalNonEmpty,
  READY_CHECK_TOKEN: optionalNonEmpty,
  FIREBASE_PROJECT_ID: optionalNonEmpty,
  FIREBASE_STORAGE_BUCKET: optionalNonEmpty,
  FIREBASE_CLIENT_EMAIL: optionalNonEmpty,
  FIREBASE_PRIVATE_KEY: optionalNonEmpty,
  FIREBASE_WEB_API_KEY: optionalNonEmpty,
  FIREBASE_WEB_AUTH_DOMAIN: optionalNonEmpty,
  FIREBASE_WEB_APP_ID: optionalNonEmpty,
  RAZORPAY_KEY_ID: optionalNonEmpty,
  RAZORPAY_KEY_SECRET: optionalNonEmpty,
  RAZORPAY_WEBHOOK_SECRET: optionalNonEmpty,
  PAN_ENCRYPTION_KEY: optionalNonEmpty,
  RESEND_API_KEY: optionalNonEmpty,
  EMAIL_FROM: optionalNonEmpty,
  NEXT_PHASE: optionalNonEmpty,
});

function isValidOrigin(raw: string, requireHttps: boolean): boolean {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return false;
  }
  if (requireHttps && parsed.protocol !== "https:") return false;
  if (!requireHttps && parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return false;
  }
  if (parsed.username || parsed.password) return false;
  if (raw.endsWith("/")) return false;
  if (parsed.pathname !== "/" || parsed.search || parsed.hash) return false;
  return true;
}

/**
 * Pure, testable environment validator.
 * - Skips strict production runtime checks during Next.js build phase so CI builds
 *   do not crash without runtime secrets.
 * - Hard-fails in production if APP_ORIGIN is missing or not exact HTTPS origin.
 * - Hard-fails outside production if RAZORPAY_KEY_ID starts with rzp_live_.
 */
export function parseServerEnv(raw: Record<string, string | undefined>): ServerEnv {
  const parsed = rawEnvSchema.parse(raw);
  const isBuildPhase = parsed.NEXT_PHASE === "phase-production-build";

  if (!isBuildPhase) {
    if (parsed.APP_ENV === "production") {
      if (!parsed.APP_ORIGIN) {
        throw new Error(
          "APP_ORIGIN is required when APP_ENV=production (exact HTTPS origin, no trailing slash)."
        );
      }
      if (!isValidOrigin(parsed.APP_ORIGIN, true)) {
        throw new Error(
          `APP_ORIGIN must be an exact HTTPS origin without path or trailing slash. Received: ${parsed.APP_ORIGIN}`
        );
      }
    } else {
      if (parsed.APP_ORIGIN && !isValidOrigin(parsed.APP_ORIGIN, false)) {
        throw new Error(
          `APP_ORIGIN must be a valid origin without path or trailing slash. Received: ${parsed.APP_ORIGIN}`
        );
      }
      if (parsed.RAZORPAY_KEY_ID?.startsWith("rzp_live_")) {
        throw new Error(
          `Refusing to start with live Razorpay key (rzp_live_*) when APP_ENV=${parsed.APP_ENV}. Use rzp_test_* outside production.`
        );
      }
    }

    if (Boolean(parsed.FIREBASE_CLIENT_EMAIL) !== Boolean(parsed.FIREBASE_PRIVATE_KEY)) {
      throw new Error(
        "FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY must either both be set or both be omitted (to use Google ADC)."
      );
    }

    if (parsed.PAN_ENCRYPTION_KEY && !/^[0-9a-fA-F]{64}$/.test(parsed.PAN_ENCRYPTION_KEY)) {
      throw new Error(
        "PAN_ENCRYPTION_KEY must be a 64-character hex string (32 bytes for AES-256-GCM)."
      );
    }
  }

  return {
    APP_ENV: parsed.APP_ENV,
    APP_ORIGIN: parsed.APP_ORIGIN ?? "http://localhost:3000",
    DATABASE_URL: parsed.DATABASE_URL,
    READY_CHECK_TOKEN: parsed.READY_CHECK_TOKEN,
    FIREBASE_PROJECT_ID: parsed.FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET: parsed.FIREBASE_STORAGE_BUCKET,
    FIREBASE_CLIENT_EMAIL: parsed.FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY: parsed.FIREBASE_PRIVATE_KEY,
    FIREBASE_WEB_API_KEY: parsed.FIREBASE_WEB_API_KEY,
    FIREBASE_WEB_AUTH_DOMAIN: parsed.FIREBASE_WEB_AUTH_DOMAIN,
    FIREBASE_WEB_APP_ID: parsed.FIREBASE_WEB_APP_ID,
    RAZORPAY_KEY_ID: parsed.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: parsed.RAZORPAY_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: parsed.RAZORPAY_WEBHOOK_SECRET,
    PAN_ENCRYPTION_KEY: parsed.PAN_ENCRYPTION_KEY,
    RESEND_API_KEY: parsed.RESEND_API_KEY,
    EMAIL_FROM: parsed.EMAIL_FROM,
  };
}

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (!cachedEnv) {
    cachedEnv = parseServerEnv(process.env);
  }
  return cachedEnv;
}
