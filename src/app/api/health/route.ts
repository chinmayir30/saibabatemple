import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Shallow liveness check ONLY — makes zero database calls so uptime monitors
 * do not keep Neon PostgreSQL awake and drain free-tier CU-hours.
 * Deep DB readiness lives in /api/ready (Stage 2, Bearer-token protected).
 */
export async function GET() {
  return NextResponse.json(
    { status: "ok" },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );
}
