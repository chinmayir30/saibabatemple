// Single canonical date/timezone helper — ALWAYS uses Asia/Kolkata (IST).
// Never call bare toLocaleString() or new Date().getFullYear() across SSR/CSR.

export const TEMPLE_TIMEZONE = "Asia/Kolkata";
const IST_OFFSET = "+05:30";

const datePartFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TEMPLE_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const displayDateFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: TEMPLE_TIMEZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const displayDateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: TEMPLE_TIMEZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/**
 * Returns the IST calendar date string in YYYY-MM-DD format.
 */
export function getIstDateString(date: Date = new Date()): string {
  return datePartFormatter.format(date);
}

/**
 * Returns the IST calendar year (avoids Dec 31 / Jan 1 UTC vs IST hydration mismatch).
 */
export function getIstYear(date: Date = new Date()): number {
  const year = getIstDateString(date).slice(0, 4);
  return Number(year);
}

/**
 * Formats a Date into human-readable IST date (e.g., "22 Dec 2026").
 */
export function formatIstDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid date passed to formatIstDate");
  }
  return displayDateFormatter.format(d);
}

/**
 * Formats a Date into human-readable IST date and time (e.g., "22 Dec 2026, 2:53 pm").
 */
export function formatIstDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid date passed to formatIstDateTime");
  }
  return `${displayDateTimeFormatter.format(d)} IST`;
}

/**
 * Builds an explicit ISO-8601 timestamp with +05:30 IST offset for JSON-LD and comparisons.
 * Example: toIstIso("2026-12-22", "06:30") => "2026-12-22T06:30:00+05:30"
 */
export function toIstIso(dateYmd: string, timeHm: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateYmd)) {
    throw new Error(`Invalid IST date format (expected YYYY-MM-DD): ${dateYmd}`);
  }
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(timeHm)) {
    throw new Error(`Invalid IST time format (expected HH:mm): ${timeHm}`);
  }
  return `${dateYmd}T${timeHm}:00${IST_OFFSET}`;
}

/**
 * Returns true if the given expiry instant is strictly in the past relative to `now`.
 */
export function isExpired(expiresAt: Date | string | null | undefined, now: Date = new Date()): boolean {
  if (!expiresAt) return false;
  const target = typeof expiresAt === "string" ? new Date(expiresAt) : expiresAt;
  if (Number.isNaN(target.getTime())) return true;
  return target.getTime() <= now.getTime();
}

/**
 * Returns the Indian Financial Year label (April 1 -> March 31 in IST).
 * Example: 2026-03-31 (IST) => "2025-26"; 2026-04-01 (IST) => "2026-27"
 */
export function getIndianFinancialYear(date: Date = new Date()): string {
  const istDate = getIstDateString(date);
  const year = Number(istDate.slice(0, 4));
  const month = Number(istDate.slice(5, 7));
  const startYear = month >= 4 ? year : year - 1;
  const endYearShort = String((startYear + 1) % 100).padStart(2, "0");
  return `${startYear}-${endYearShort}`;
}

/**
 * Formats a sequential receipt number safely for URLs, filenames, PDF, and CSV.
 * Example: formatReceiptNumber("2026-27", 1) => "SSB-2026-27-0001"
 */
export function formatReceiptNumber(financialYear: string, sequence: number): string {
  if (!/^\d{4}-\d{2}$/.test(financialYear)) {
    throw new Error(`Invalid financial year format: ${financialYear}`);
  }
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error(`Invalid receipt sequence number: ${sequence}`);
  }
  return `SSB-${financialYear}-${String(sequence).padStart(4, "0")}`;
}
