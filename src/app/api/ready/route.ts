import { timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getServerEnv } from "@/lib/env";

export const runtime = "nodejs";

function isAuthorized(authHeader: string | null, expectedToken: string): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const provided = authHeader.slice("Bearer ".length).trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expectedToken, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Protected deep readiness check — runs SELECT 1 against Neon PostgreSQL.
 * NEVER point frequent 5-min uptime bots here (it keeps Neon awake and drains CU-hours).
 * Point frequent uptime checks at shallow /api/health instead!
 */
export async function GET(request: Request) {
  const headers = {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  const { READY_CHECK_TOKEN } = getServerEnv();
  if (!READY_CHECK_TOKEN) {
    return NextResponse.json(
      { error: "Readiness check is not configured" },
      { status: 503, headers }
    );
  }

  if (!isAuthorized(request.headers.get("authorization"), READY_CHECK_TOKEN)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers });
  }

  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({ status: "ready", database: "ok" }, { status: 200, headers });
  } catch (err) {
    console.error("[ready] Database readiness check failed:", err instanceof Error ? err.name : "UnknownError");
    return NextResponse.json(
      { status: "unavailable", database: "error" },
      { status: 503, headers }
    );
  }
}
