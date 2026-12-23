import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import type { AdminRecord, AdminRole } from "@/lib/auth/types";
import { AuthError } from "@/lib/auth/types";

function toAdminRecord(
  row: typeof schema.administrators.$inferSelect
): AdminRecord {
  const role: AdminRole =
    row.role === "super_admin" ? "super_admin" : "content_editor";
  return {
    uid: row.uid,
    email: row.email,
    displayName: row.displayName,
    role,
    active: row.active,
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
  };
}

export async function getAdminByUid(uid: string): Promise<AdminRecord | null> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.administrators)
    .where(eq(schema.administrators.uid, uid))
    .limit(1);
  return row ? toAdminRecord(row) : null;
}

/**
 * Atomic upsert/update of an administrator with a transactional last-admin lock.
 * Prevents concurrent demotion/disabling of the final active super_admin using
 * SELECT ... FOR UPDATE on active super_admin rows.
 *
 * Source of truth order (Cross-Flow #8):
 *   1. Commit Postgres FIRST inside this transaction (+ audit_logs).
 *   2. Caller then syncs Firebase Custom Claims & calls revokeRefreshTokens() on demote/disable.
 */
export async function upsertAdminWithLastAdminGuard(input: {
  uid: string;
  email: string;
  displayName?: string;
  role: AdminRole;
  active: boolean;
  actorUid: string | null;
  actorEmail: string | null;
  action: string;
  summary: string;
}): Promise<AdminRecord> {
  const db = getDb();
  const normalizedEmail = input.email.trim().toLowerCase();

  return db.transaction(async (tx) => {
    // Lock all active super_admin rows so two concurrent updates cannot both
    // remove the last super_admin.
    const lockedSuperAdmins = await tx
      .select({ uid: schema.administrators.uid })
      .from(schema.administrators)
      .where(
        sql`${schema.administrators.role} = 'super_admin' AND ${schema.administrators.active} = true`
      )
      .for("update");

    const targetIsCurrentlyActiveSuper = lockedSuperAdmins.some(
      (a) => a.uid === input.uid
    );
    const targetStaysActiveSuper =
      input.role === "super_admin" && input.active === true;

    if (
      targetIsCurrentlyActiveSuper &&
      !targetStaysActiveSuper &&
      lockedSuperAdmins.length <= 1
    ) {
      throw new AuthError(
        403,
        "Cannot disable or demote the last active super_admin account."
      );
    }

    const [saved] = await tx
      .insert(schema.administrators)
      .values({
        uid: input.uid,
        email: normalizedEmail,
        displayName: input.displayName?.trim() ?? "",
        role: input.role,
        active: input.active,
        updatedAt: new Date(),
        updatedBy: input.actorUid,
      })
      .onConflictDoUpdate({
        target: schema.administrators.uid,
        set: {
          email: normalizedEmail,
          displayName: input.displayName?.trim() ?? "",
          role: input.role,
          active: input.active,
          updatedAt: new Date(),
          updatedBy: input.actorUid,
        },
      })
      .returning();

    if (!saved) {
      throw new Error("Failed to persist administrator record.");
    }

    await tx.insert(schema.auditLogs).values({
      action: input.action,
      section: "administrators",
      actorUid: input.actorUid,
      actorEmail: input.actorEmail,
      target: normalizedEmail,
      summary: input.summary,
    });

    return toAdminRecord(saved);
  });
}
