import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import { eq, inArray } from "drizzle-orm";
import { getAdminAuth } from "../../src/lib/auth/firebase-admin";
import { verifySessionCookieValue } from "../../src/lib/auth/session";
import { AuthError } from "../../src/lib/auth/types";
import { getDb, getPool, schema } from "../../src/lib/db";
import { upsertAdminWithLastAdminGuard } from "../../src/lib/repositories/admins";

config({ path: ".env.local" });
config({ path: ".env" });

after(async () => {
  await getPool().end();
});

test("auth: Firebase Admin SDK connects to saibabatemple-dev and rejects bogus session cookie", async () => {
  const adminAuth = getAdminAuth();
  const listResult = await adminAuth.listUsers(1);
  assert.ok(Array.isArray(listResult.users));

  const verified = await verifySessionCookieValue("not-a-valid-firebase-cookie");
  assert.equal(verified, null);
});

test("auth: concurrent last-admin demotion is blocked by SELECT ... FOR UPDATE", async () => {
  const tag = randomUUID().slice(0, 8);
  const uid1 = `test-admin-a-${tag}`;
  const uid2 = `test-admin-b-${tag}`;
  const email1 = `test-admin-a-${tag}@example.test`;
  const email2 = `test-admin-b-${tag}@example.test`;
  const db = getDb();

  try {
    // Seed 2 temporary active super_admins.
    await upsertAdminWithLastAdminGuard({
      uid: uid1,
      email: email1,
      role: "super_admin",
      active: true,
      actorUid: "test",
      actorEmail: "test@example.test",
      action: "test_seed_admin",
      summary: `Temporary test admin ${email1}`,
    });
    await upsertAdminWithLastAdminGuard({
      uid: uid2,
      email: email2,
      role: "super_admin",
      active: true,
      actorUid: "test",
      actorEmail: "test@example.test",
      action: "test_seed_admin",
      summary: `Temporary test admin ${email2}`,
    });

    // Race two concurrent demotions — PostgreSQL FOR UPDATE lock must allow
    // EXACTLY ONE to succeed and block the second with AuthError(403)!
    const results = await Promise.allSettled([
      upsertAdminWithLastAdminGuard({
        uid: uid1,
        email: email1,
        role: "content_editor",
        active: true,
        actorUid: uid2,
        actorEmail: email2,
        action: "test_demote",
        summary: `Concurrent demote ${email1}`,
      }),
      upsertAdminWithLastAdminGuard({
        uid: uid2,
        email: email2,
        role: "content_editor",
        active: true,
        actorUid: uid1,
        actorEmail: email1,
        action: "test_demote",
        summary: `Concurrent demote ${email2}`,
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    assert.equal(fulfilled.length, 1, "Expected exactly 1 demotion to succeed");
    assert.equal(rejected.length, 1, "Expected exactly 1 demotion to be blocked");
    assert.ok(rejected[0]?.reason instanceof AuthError);
    assert.equal((rejected[0]?.reason as AuthError).status, 403);
  } finally {
    await db
      .delete(schema.auditLogs)
      .where(inArray(schema.auditLogs.target, [email1, email2]));
    await db
      .delete(schema.administrators)
      .where(eq(schema.administrators.uid, uid1));
    await db
      .delete(schema.administrators)
      .where(eq(schema.administrators.uid, uid2));
  }
});
