import { getServerEnv } from "@/lib/env";

/**
 * Runs once on Node server startup to fail fast on dangerous/missing env config
 * (skipped automatically during `next build` via NEXT_PHASE check inside env.ts).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    getServerEnv();
  }
}
