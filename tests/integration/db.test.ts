import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import { and, eq, gt, or, sql } from "drizzle-orm";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../../src/lib/db/schema";

config({ path: ".env.local" });
config({ path: ".env" });

const pooledUrl = process.env.DATABASE_URL;
if (!pooledUrl) {
  throw new Error("DATABASE_URL is required to run integration DB tests.");
}

const isLocal = pooledUrl.includes("localhost") || pooledUrl.includes("127.0.0.1");

// Use pooled URL with max 4 connections so concurrent SELECT ... FOR UPDATE really races!
const pool = new Pool({
  connectionString: pooledUrl,
  max: 4,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 15_000,
  ssl: isLocal ? false : { rejectUnauthorized: true },
});
const db = drizzle(pool, { schema });

after(async () => {
  await pool.end();
});

const EXPECTED_TABLES = [
  "administrators",
  "announcements",
  "audit_logs",
  "content_revisions",
  "donations",
  "donors",
  "enquiries",
  "events",
  "facilities",
  "gallery",
  "media",
  "payment_orders",
  "payment_webhook_events",
  "projects",
  "rate_limits",
  "receipt_counters",
  "receipts",
  "refunds",
  "seva_bookings",
  "seva_slots",
  "sevas",
  "site_settings",
  "timings",
];

test("db: pooled connection succeeds and all 23 tables exist", async () => {
  const res = await db.execute<{ table_name: string }>(sql`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `);
  const found = res.rows.map((r) => r.table_name).sort();
  assert.deepEqual(found, EXPECTED_TABLES);
  assert.equal(found.length, 23);
});

test("db: negative CHECK constraints block bad data at PostgreSQL level", async () => {
  await assert.rejects(() =>
    db.insert(schema.siteSettings).values({ id: 2, templeName: "Bad singleton" })
  );

  await assert.rejects(() =>
    db.execute(sql`
      INSERT INTO timings (id, opens_at, closes_at, regular_json)
      VALUES (1, '06:00', '21:00', '[]'::jsonb)
      ON CONFLICT (id) DO UPDATE SET regular_json = '[]'::jsonb
    `)
  );

  await assert.rejects(() =>
    db.insert(schema.enquiries).values({
      name: "Test",
      email: "test@example.com",
      message: "Hello temple",
      consentAccepted: false,
      expireAt: new Date(Date.now() + 86_400_000),
    })
  );

  await assert.rejects(() =>
    db.insert(schema.enquiries).values({
      name: "Test",
      message: "No email or phone",
      consentAccepted: true,
      expireAt: new Date(Date.now() + 86_400_000),
    })
  );

  await assert.rejects(() =>
    db.insert(schema.sevas).values({
      slug: `bad-price-${randomUUID()}`,
      name: "Zero price seva",
      description: "Invalid",
      pricePaise: 0,
      dailyCapacity: 5,
    })
  );

  await assert.rejects(() =>
    db.insert(schema.media).values({
      folder: "gallery",
      fullUrl: "https://example.com/bad.svg",
      thumbUrl: "https://example.com/bad-thumb.svg",
      fullPath: `published/gallery/${randomUUID()}.svg`,
      thumbPath: `published/gallery/${randomUUID()}-t.svg`,
      mimeType: "image/svg+xml",
      sizeBytes: 1024,
    })
  );

  await assert.rejects(() =>
    db.insert(schema.receiptCounters).values({
      financialYear: "2026/27",
      lastNumber: 0,
    })
  );

  await assert.rejects(() =>
    db.insert(schema.paymentOrders).values({
      orderType: "donation",
      amountPaise: -100,
      currency: "INR",
      idempotencyKey: `neg-${randomUUID()}`,
      expiresAt: new Date(Date.now() + 60_000),
    })
  );
});

test("db: UNIQUE idempotency, ON DELETE RESTRICT, and concurrent SELECT ... FOR UPDATE prevent overselling", async () => {
  const tag = randomUUID().slice(0, 8);
  const slotDate = "2099-01-01";
  let sevaId: string | undefined;
  let slotId: string | undefined;
  const orderIds: string[] = [];
  const donorIds: string[] = [];
  const bookingIds: string[] = [];

  try {
    const [seva] = await db
      .insert(schema.sevas)
      .values({
        slug: `test-lock-seva-${tag}`,
        name: `Test Lock Seva ${tag}`,
        description: "Temporary test row — deleted immediately after test.",
        pricePaise: 50100,
        dailyCapacity: 1,
        bookingEnabled: true,
      })
      .returning();
    assert.ok(seva);
    sevaId = seva.id;

    const [slot] = await db
      .insert(schema.sevaSlots)
      .values({
        sevaId: seva.id,
        slotDate,
        slotLabel: "08:00 AM",
        capacity: 1,
      })
      .returning();
    assert.ok(slot);
    slotId = slot.id;

    // Duplicate slot rejected by UNIQUE(seva_id, slot_date, slot_label)
    await assert.rejects(() =>
      db.insert(schema.sevaSlots).values({
        sevaId: seva.id,
        slotDate,
        slotLabel: "08:00 AM",
        capacity: 1,
      })
    );

    // ON DELETE RESTRICT prevents deleting a seva with dependent slots
    await assert.rejects(() =>
      db.delete(schema.sevas).where(eq(schema.sevas.id, seva.id))
    );

    // Create 2 donors + 2 payment orders (also verify idempotency_key uniqueness)
    const dupKey = `idem-${tag}-1`;
    const [donor1] = await db
      .insert(schema.donors)
      .values({ fullName: "Test Devotee A", email: "a@example.test", phone: "9000000001" })
      .returning();
    const [donor2] = await db
      .insert(schema.donors)
      .values({ fullName: "Test Devotee B", email: "b@example.test", phone: "9000000002" })
      .returning();
    assert.ok(donor1 && donor2);
    donorIds.push(donor1.id, donor2.id);

    const [order1] = await db
      .insert(schema.paymentOrders)
      .values({
        orderType: "seva_booking",
        amountPaise: 50100,
        currency: "INR",
        idempotencyKey: dupKey,
        expiresAt: new Date(Date.now() + 15 * 60_000),
      })
      .returning();
    await assert.rejects(() =>
      db.insert(schema.paymentOrders).values({
        orderType: "seva_booking",
        amountPaise: 50100,
        currency: "INR",
        idempotencyKey: dupKey,
        expiresAt: new Date(Date.now() + 15 * 60_000),
      })
    );
    const [order2] = await db
      .insert(schema.paymentOrders)
      .values({
        orderType: "seva_booking",
        amountPaise: 50100,
        currency: "INR",
        idempotencyKey: `idem-${tag}-2`,
        expiresAt: new Date(Date.now() + 15 * 60_000),
      })
      .returning();
    assert.ok(order1 && order2);
    orderIds.push(order1.id, order2.id);

    // Race two concurrent bookings for the SINGLE remaining slot (capacity = 1).
    async function tryBook(orderId: string, donorId: string, name: string): Promise<boolean> {
      return db.transaction(async (tx) => {
        const [lockedSlot] = await tx
          .select()
          .from(schema.sevaSlots)
          .where(eq(schema.sevaSlots.id, slotId!))
          .for("update");
        if (!lockedSlot || lockedSlot.isBlocked) return false;

        const [countRow] = await tx
          .select({
            committed: sql<number>`coalesce(sum(${schema.sevaBookings.quantity}), 0)::int`,
          })
          .from(schema.sevaBookings)
          .where(
            and(
              eq(schema.sevaBookings.slotId, slotId!),
              or(
                eq(schema.sevaBookings.status, "confirmed"),
                and(
                  eq(schema.sevaBookings.status, "pending_payment"),
                  gt(schema.sevaBookings.holdExpiresAt, sql`now()`)
                )
              )
            )
          );

        if ((countRow?.committed ?? 0) + 1 > lockedSlot.capacity) {
          return false;
        }

        const [booking] = await tx
          .insert(schema.sevaBookings)
          .values({
            paymentOrderId: orderId,
            sevaId: sevaId!,
            slotId: slotId!,
            donorId,
            devoteeName: name,
            quantity: 1,
            amountPaise: 50100,
            status: "pending_payment",
            holdExpiresAt: new Date(Date.now() + 15 * 60_000),
          })
          .returning();
        if (booking) bookingIds.push(booking.id);
        return true;
      });
    }

    const [r1, r2] = await Promise.all([
      tryBook(order1.id, donor1.id, "Test Devotee A"),
      tryBook(order2.id, donor2.id, "Test Devotee B"),
    ]);

    assert.equal(
      Number(r1) + Number(r2),
      1,
      `Expected exactly 1 concurrent booking to win, got [${r1}, ${r2}]`
    );
  } finally {
    // Clean up all temporary test rows cleanly (respecting ON DELETE RESTRICT order).
    for (const id of bookingIds) {
      await db.delete(schema.sevaBookings).where(eq(schema.sevaBookings.id, id));
    }
    for (const id of orderIds) {
      await db.delete(schema.paymentOrders).where(eq(schema.paymentOrders.id, id));
    }
    for (const id of donorIds) {
      await db.delete(schema.donors).where(eq(schema.donors.id, id));
    }
    if (slotId) {
      await db.delete(schema.sevaSlots).where(eq(schema.sevaSlots.id, slotId));
    }
    if (sevaId) {
      await db.delete(schema.sevas).where(eq(schema.sevas.id, sevaId));
    }
  }
});
