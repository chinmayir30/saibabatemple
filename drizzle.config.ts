import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Load .env.local for local CLI migrations; CI/prod injects env directly.
config({ path: ".env.local" });
config({ path: ".env" });

// Always prefer the DIRECT (unpooled) connection string for migrations!
const migrationUrl =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!migrationUrl) {
  throw new Error(
    "Missing DATABASE_URL_UNPOOLED (or DATABASE_URL) for Drizzle Kit."
  );
}

export default defineConfig({
  out: "./drizzle",
  schema: "./src/lib/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: migrationUrl,
  },
  strict: true,
  verbose: true,
});
