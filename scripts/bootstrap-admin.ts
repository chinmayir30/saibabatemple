/**
 * Opt-in CLI bootstrap script to promote an existing Firebase Auth user
 * to `super_admin` in Postgres FIRST, then sync Firebase Custom Claims.
 *
 * Usage:
 *   npm run admin:bootstrap -- --email trustee@example.org --confirm
 */
import { config } from "dotenv";
import { getAdminAuth } from "../src/lib/auth/firebase-admin";
import { getPool } from "../src/lib/db";
import { upsertAdminWithLastAdminGuard } from "../src/lib/repositories/admins";

config({ path: ".env.local" });
config({ path: ".env" });

function readFlagValue(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1]?.trim();
}

const confirm = process.argv.includes("--confirm");
const email = readFlagValue("--email");

if (!confirm || !email) {
  console.error(
    "Refusing to bootstrap admin without --email and --confirm."
  );
  console.error(
    "Usage: npm run admin:bootstrap -- --email trustee@example.org --confirm"
  );
  process.exit(1);
}

async function main() {
  const adminAuth = getAdminAuth();
  const user = await adminAuth.getUserByEmail(email!);

  // Step 1: Commit Postgres FIRST (source of truth + audit_logs).
  const record = await upsertAdminWithLastAdminGuard({
    uid: user.uid,
    email: user.email ?? email!,
    displayName: user.displayName ?? "",
    role: "super_admin",
    active: true,
    actorUid: "cli-bootstrap",
    actorEmail: "cli-bootstrap",
    action: "bootstrap_super_admin",
    summary: `Bootstrapped super_admin via CLI for ${user.email ?? email!}`,
  });

  // Step 2: Sync Firebase Custom Claims (used by Storage rules in Stage 4).
  await adminAuth.setCustomUserClaims(user.uid, {
    role: record.role,
    active: record.active,
  });

  process.stdout.write(
    `Bootstrap complete: ${record.email} (uid=${record.uid}) -> role=${record.role}, active=${record.active}\n`
  );
}

main()
  .catch((err) => {
    console.error(
      "Bootstrap failed:",
      err instanceof Error ? err.message : err
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await getPool().end();
    } catch {
      // Pool may never have been initialized if Firebase lookup failed first.
    }
  });
