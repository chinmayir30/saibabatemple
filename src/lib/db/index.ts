import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { getServerEnv } from "@/lib/env";
import * as schema from "./schema";

/**
 * Single canonical PostgreSQL pool + Drizzle ORM instance.
 * Uses node-postgres Pool (NOT neon-http!) so interactive transactions and
 * row-level locks (SELECT ... FOR UPDATE) work cleanly on Neon pooled URLs.
 */

declare global {
  var __templePgPool: Pool | undefined;
}

export function getPool(): Pool {
  if (globalThis.__templePgPool) {
    return globalThis.__templePgPool;
  }

  const { DATABASE_URL } = getServerEnv();
  if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const isLocal =
    DATABASE_URL.includes("localhost") || DATABASE_URL.includes("127.0.0.1");

  const pool = new Pool({
    connectionString: DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
    // Allow extra headroom for Neon serverless compute wake-up after idle suspend.
    connectionTimeoutMillis: 20_000,
    ssl: isLocal ? false : { rejectUnauthorized: true },
  });

  // Always attach an error listener so idle-client disconnects never crash Node.
  pool.on("error", (err) => {
    console.error("[db] Unexpected idle PostgreSQL client error:", err.name);
  });

  globalThis.__templePgPool = pool;
  return pool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}

export type TempleDb = ReturnType<typeof getDb>;
export { schema };
