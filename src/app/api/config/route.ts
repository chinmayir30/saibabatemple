import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";

export const runtime = "nodejs";

/**
 * Serves PUBLIC Firebase web client configuration at runtime so preview/prod
 * builds stay clean and referrer-restricted API keys can be updated without
 * rebuilding the bundle. Never returns server secrets!
 */
export async function GET() {
  const headers = {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  const env = getServerEnv();
  if (
    !env.FIREBASE_WEB_API_KEY ||
    !env.FIREBASE_WEB_AUTH_DOMAIN ||
    !env.FIREBASE_PROJECT_ID ||
    !env.FIREBASE_WEB_APP_ID
  ) {
    return NextResponse.json(
      { error: "Firebase web client configuration is not complete." },
      { status: 503, headers }
    );
  }

  return NextResponse.json(
    {
      apiKey: env.FIREBASE_WEB_API_KEY,
      authDomain: env.FIREBASE_WEB_AUTH_DOMAIN,
      projectId: env.FIREBASE_PROJECT_ID,
      storageBucket: env.FIREBASE_STORAGE_BUCKET ?? "",
      appId: env.FIREBASE_WEB_APP_ID,
    },
    { status: 200, headers }
  );
}
