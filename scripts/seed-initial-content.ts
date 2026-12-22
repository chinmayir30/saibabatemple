/**
 * Opt-in, idempotent initial database bootstrap script.
 * Usage: npm run db:seed -- --confirm
 *
 * Strictly does NOT invent fake temple phone numbers, addresses, GPS coords,
 * 80G numbers, or bank details. Singleton rows are created with isPublished=false
 * so nothing pretends to be approved live data until trustees update /admin.
 */
import { config } from "dotenv";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { getIndianFinancialYear } from "../src/lib/date";
import * as schema from "../src/lib/db/schema";

config({ path: ".env.local" });
config({ path: ".env" });

if (!process.argv.includes("--confirm")) {
  console.error("Refusing to seed without explicit confirmation.");
  console.error("Usage: npm run db:seed -- --confirm");
  process.exit(1);
}

const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Missing DATABASE_URL_UNPOOLED (or DATABASE_URL).");
  process.exit(1);
}

async function main() {
  const isLocal =
    connectionString!.includes("localhost") ||
    connectionString!.includes("127.0.0.1");

  const pool = new Pool({
    connectionString,
    max: 1,
    ssl: isLocal ? false : { rejectUnauthorized: true },
  });

  try {
    const db = drizzle(pool, { schema });
    const currentFy = getIndianFinancialYear();

    await db
      .insert(schema.siteSettings)
      .values({
        id: 1,
        isPublished: false,
        templeName: "Shiva Sai Baba Temple",
        donationMode: "bank_upi",
        donationPurposesJson: ["General donation", "Annadan seva", "Temple maintenance"],
        is80gEligible: false,
        fcraApproved: false,
      })
      .onConflictDoNothing({ target: schema.siteSettings.id });

    await db
      .insert(schema.timings)
      .values({
        id: 1,
        opensAt: "06:00",
        closesAt: "21:00",
        regularJson: [
          {
            id: "tbd-opening",
            name: "Daily Darshan (<TBD — confirm in Admin>)",
            time: "06:00 AM",
            note: "Initial setup placeholder — replace before publishing.",
          },
        ],
        specialOverridesJson: [],
      })
      .onConflictDoNothing({ target: schema.timings.id });

    await db
      .insert(schema.receiptCounters)
      .values({
        financialYear: currentFy,
        lastNumber: 0,
      })
      .onConflictDoNothing({ target: schema.receiptCounters.financialYear });

    process.stdout.write(
      `Seed complete (idempotent). Receipt counter initialized for FY ${currentFy}.\n`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
