// Single canonical input/URL/phone sanitization helpers.

const ALLOWED_MAPS_HOSTS = new Set([
  "maps.google.com",
  "www.google.com",
  "google.com",
  "maps.app.goo.gl",
]);

/**
 * Validates and returns a safe HTTPS URL (blocks javascript:, data:, http:, and embedded credentials).
 * Returns null if invalid.
 */
export function safeHttpsUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password) return null;
  return parsed.href;
}

/**
 * Validates an official Google Maps URL against an explicit hostname + path allowlist.
 * Returns normalized HTTPS href or null if rejected.
 */
export function safeGoogleMapsUrl(raw: string): string | null {
  const normalized = safeHttpsUrl(raw);
  if (!normalized) return null;
  const parsed = new URL(normalized);
  if (!ALLOWED_MAPS_HOSTS.has(parsed.hostname)) return null;
  if (
    (parsed.hostname === "www.google.com" || parsed.hostname === "google.com") &&
    parsed.pathname !== "/maps" &&
    !parsed.pathname.startsWith("/maps/")
  ) {
    return null;
  }
  return normalized;
}

/**
 * Strips non-digit characters (preserving a leading '+' if present) for safe tel: hrefs.
 * Returns null if fewer than 7 digits remain.
 */
export function sanitizePhoneForTel(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  return `${hasPlus ? "+" : ""}${digits}`;
}

/**
 * Builds a safe WhatsApp click-to-chat URL (digits only, no '+').
 * Defaults 10-digit Indian numbers to country code 91.
 */
export function safeWhatsAppUrl(raw: string): string | null {
  const sanitized = sanitizePhoneForTel(raw);
  if (!sanitized) return null;
  let digits = sanitized.replace(/\D/g, "");
  if (digits.length === 10) {
    digits = `91${digits}`;
  }
  if (digits.length < 11 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}
