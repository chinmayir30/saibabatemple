import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type {
  BankDetailsJson,
  ImageAssetJson,
  ProjectUpdateItem,
  RegularTimingItem,
  SocialLinkItem,
  SpecialTimingOverride,
  VisitorNotesJson,
} from "./types";

// =============================================================================
// GROUP A — Website Content & Admin Tables (13 tables)
// =============================================================================

export const siteSettings = pgTable(
  "site_settings",
  {
    id: integer("id").primaryKey().default(1),
    version: integer("version").notNull().default(1),
    isPublished: boolean("is_published").notNull().default(false),
    templeName: text("temple_name").notNull().default(""),
    alternateName: text("alternate_name").notNull().default(""),
    city: text("city").notNull().default(""),
    locality: text("locality").notNull().default(""),
    state: text("state").notNull().default(""),
    pinCode: text("pin_code").notNull().default(""),
    landmark: text("landmark").notNull().default(""),
    geoLat: doublePrecision("geo_lat"),
    geoLng: doublePrecision("geo_lng"),
    trustRegNo: text("trust_reg_no").notNull().default(""),
    address: text("address").notNull().default(""),
    phone: text("phone").notNull().default(""),
    whatsapp: text("whatsapp").notNull().default(""),
    email: text("email").notNull().default(""),
    mapUrl: text("map_url").notNull().default(""),
    liveDarshanUrl: text("live_darshan_url").notNull().default(""),
    socialLinksJson: jsonb("social_links_json")
      .$type<SocialLinkItem[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    heroImageJson: jsonb("hero_image_json").$type<ImageAssetJson | null>(),
    about: text("about").notNull().default(""),
    history: text("history").notNull().default(""),
    visitorNotesJson: jsonb("visitor_notes_json")
      .$type<VisitorNotesJson>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    donationMode: text("donation_mode").notNull().default("bank_upi"),
    donationDescription: text("donation_description").notNull().default(""),
    donationPurposesJson: jsonb("donation_purposes_json")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    bankDetailsJson: jsonb("bank_details_json").$type<BankDetailsJson | null>(),
    upiQrUrl: text("upi_qr_url").notNull().default(""),
    is80gEligible: boolean("is_80g_eligible").notNull().default(false),
    eightyGNote: text("eighty_g_note").notNull().default(""),
    fcraApproved: boolean("fcra_approved").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedBy: text("updated_by"),
  },
  (t) => [
    check("site_settings_singleton_chk", sql`${t.id} = 1`),
    check(
      "site_settings_donation_mode_chk",
      sql`${t.donationMode} IN ('razorpay', 'bank_upi', 'both')`
    ),
  ]
);

export const timings = pgTable(
  "timings",
  {
    id: integer("id").primaryKey().default(1),
    version: integer("version").notNull().default(1),
    opensAt: text("opens_at").notNull(),
    closesAt: text("closes_at").notNull(),
    regularJson: jsonb("regular_json").$type<RegularTimingItem[]>().notNull(),
    specialOverridesJson: jsonb("special_overrides_json")
      .$type<SpecialTimingOverride[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedBy: text("updated_by"),
  },
  (t) => [
    check("timings_singleton_chk", sql`${t.id} = 1`),
    check(
      "timings_opens_at_chk",
      sql`${t.opensAt} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'`
    ),
    check(
      "timings_closes_at_chk",
      sql`${t.closesAt} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'`
    ),
    // DB-level guard: cannot accidentally wipe darshan schedule to an empty array.
    check(
      "timings_regular_non_empty_chk",
      sql`jsonb_typeof(${t.regularJson}) = 'array' AND jsonb_array_length(${t.regularJson}) >= 1`
    ),
  ]
);

export const announcements = pgTable(
  "announcements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    priority: text("priority").notNull().default("normal"),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    status: text("status").notNull().default("active"),
    sortOrder: integer("sort_order").notNull().default(0),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("announcements_priority_chk", sql`${t.priority} IN ('normal', 'urgent')`),
    check("announcements_status_chk", sql`${t.status} IN ('active', 'archived')`),
    index("announcements_status_priority_order_idx").on(
      t.status,
      t.priority,
      t.sortOrder
    ),
  ]
);

export const facilities = pgTable(
  "facilities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    icon: text("icon").notNull().default("sparkles"),
    isSeniorFriendly: boolean("is_senior_friendly").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    status: text("status").notNull().default("active"),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("facilities_status_chk", sql`${t.status} IN ('active', 'archived')`),
    index("facilities_status_order_idx").on(t.status, t.sortOrder),
  ]
);

export const events = pgTable(
  "events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    previousSlugsJson: jsonb("previous_slugs_json")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    category: text("category").notNull(),
    eventDate: date("event_date").notNull(),
    startTime: text("start_time").notNull().default(""),
    endTime: text("end_time").notNull().default(""),
    venue: text("venue").notNull().default(""),
    description: text("description").notNull(),
    imageJson: jsonb("image_json").$type<ImageAssetJson | null>(),
    isFeatured: boolean("is_featured").notNull().default(false),
    status: text("status").notNull().default("draft"),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("events_status_chk", sql`${t.status} IN ('draft', 'published', 'archived')`),
    index("events_status_date_idx").on(t.status, t.eventDate),
    index("events_status_featured_date_idx").on(
      t.status,
      t.isFeatured,
      t.eventDate
    ),
  ]
);

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    description: text("description").notNull(),
    status: text("status").notNull().default("planned"),
    imageJson: jsonb("image_json").$type<ImageAssetJson | null>(),
    updatesJson: jsonb("updates_json")
      .$type<ProjectUpdateItem[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    sortOrder: integer("sort_order").notNull().default(0),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "projects_status_chk",
      sql`${t.status} IN ('planned', 'ongoing', 'completed', 'archived')`
    ),
    index("projects_status_order_idx").on(t.status, t.sortOrder),
  ]
);

// Dedicated media table keeps hero/event/project/UPI-QR uploads out of public /gallery.
export const media = pgTable(
  "media",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    folder: text("folder").notNull(),
    fullUrl: text("full_url").notNull(),
    thumbUrl: text("thumb_url").notNull(),
    fullPath: text("full_path").notNull().unique(),
    thumbPath: text("thumb_path").notNull().unique(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    width: integer("width"),
    height: integer("height"),
    uploadedBy: text("uploaded_by"),
    status: text("status").notNull().default("draft"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "media_folder_chk",
      sql`${t.folder} IN ('gallery', 'hero', 'events', 'projects', 'donations')`
    ),
    check(
      "media_mime_chk",
      sql`${t.mimeType} IN ('image/jpeg', 'image/png', 'image/webp')`
    ),
    check("media_size_chk", sql`${t.sizeBytes} > 0 AND ${t.sizeBytes} <= 5242880`),
    check("media_status_chk", sql`${t.status} IN ('draft', 'published', 'archived')`),
    index("media_status_folder_created_idx").on(t.status, t.folder, t.createdAt),
  ]
);

export const gallery = pgTable(
  "gallery",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    mediaId: uuid("media_id")
      .notNull()
      .unique()
      .references(() => media.id, { onDelete: "restrict" }),
    album: text("album").notNull().default("General"),
    title: text("title").notNull(),
    alt: text("alt").notNull(),
    objectPosition: text("object_position").notNull().default("top"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: text("status").notNull().default("draft"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("gallery_object_position_chk", sql`${t.objectPosition} IN ('top', 'center')`),
    check("gallery_status_chk", sql`${t.status} IN ('draft', 'published', 'archived')`),
    index("gallery_status_album_order_idx").on(t.status, t.album, t.sortOrder),
  ]
);

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    message: text("message").notNull(),
    consentAccepted: boolean("consent_accepted").notNull(),
    status: text("status").notNull().default("new"),
    alertSentAt: timestamp("alert_sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    expireAt: timestamp("expire_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    check("enquiries_consent_chk", sql`${t.consentAccepted} = true`),
    check(
      "enquiries_contact_present_chk",
      sql`${t.email} IS NOT NULL OR ${t.phone} IS NOT NULL`
    ),
    check("enquiries_status_chk", sql`${t.status} IN ('new', 'resolved')`),
    index("enquiries_status_created_idx").on(t.status, t.createdAt),
    index("enquiries_expire_at_idx").on(t.expireAt),
  ]
);

export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull().default(1),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [
    check("rate_limits_count_chk", sql`${t.count} >= 1`),
    index("rate_limits_expires_at_idx").on(t.expiresAt),
  ]
);

export const administrators = pgTable(
  "administrators",
  {
    uid: text("uid").primaryKey(),
    email: text("email").notNull().unique(),
    displayName: text("display_name").notNull().default(""),
    role: text("role").notNull(),
    active: boolean("active").notNull().default(true),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedBy: text("updated_by"),
  },
  (t) => [
    check(
      "administrators_role_chk",
      sql`${t.role} IN ('super_admin', 'content_editor')`
    ),
  ]
);

export const contentRevisions = pgTable(
  "content_revisions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    section: text("section").notNull(),
    entityId: text("entity_id").notNull().default("singleton"),
    version: integer("version").notNull(),
    previousSnapshotJson: jsonb("previous_snapshot_json")
      .$type<Record<string, unknown>>()
      .notNull(),
    changedBy: text("changed_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("content_revisions_lookup_idx").on(t.section, t.entityId, t.version),
  ]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    action: text("action").notNull(),
    section: text("section").notNull(),
    actorUid: text("actor_uid"),
    actorEmail: text("actor_email"),
    target: text("target"),
    summary: text("summary").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("audit_logs_created_idx").on(t.createdAt),
    index("audit_logs_section_created_idx").on(t.section, t.createdAt),
  ]
);

// =============================================================================
// GROUP B — Online Seva Booking, Donations & Payment Ledger (10 tables)
// =============================================================================

export const sevas = pgTable(
  "sevas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    previousSlugsJson: jsonb("previous_slugs_json")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    name: text("name").notNull(),
    description: text("description").notNull(),
    timingLabel: text("timing_label").notNull().default(""),
    pricePaise: integer("price_paise").notNull(),
    dailyCapacity: integer("daily_capacity").notNull(),
    bookingEnabled: boolean("booking_enabled").notNull().default(false),
    cutoffHoursBefore: integer("cutoff_hours_before").notNull().default(2),
    maxAdvanceDays: integer("max_advance_days").notNull().default(60),
    status: text("status").notNull().default("active"),
    sortOrder: integer("sort_order").notNull().default(0),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("sevas_price_positive_chk", sql`${t.pricePaise} > 0`),
    check("sevas_capacity_positive_chk", sql`${t.dailyCapacity} > 0`),
    check("sevas_cutoff_nonneg_chk", sql`${t.cutoffHoursBefore} >= 0`),
    check(
      "sevas_advance_days_chk",
      sql`${t.maxAdvanceDays} >= 1 AND ${t.maxAdvanceDays} <= 365`
    ),
    check("sevas_status_chk", sql`${t.status} IN ('active', 'archived')`),
    index("sevas_status_order_idx").on(t.status, t.sortOrder),
  ]
);

export const sevaSlots = pgTable(
  "seva_slots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sevaId: uuid("seva_id")
      .notNull()
      .references(() => sevas.id, { onDelete: "restrict" }),
    slotDate: date("slot_date").notNull(),
    slotLabel: text("slot_label").notNull().default("default"),
    capacity: integer("capacity").notNull(),
    isBlocked: boolean("is_blocked").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("seva_slots_capacity_nonneg_chk", sql`${t.capacity} >= 0`),
    uniqueIndex("seva_slots_unique_idx").on(t.sevaId, t.slotDate, t.slotLabel),
  ]
);

export const donors = pgTable(
  "donors",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    address: text("address"),
    panEncrypted: text("pan_encrypted"),
    panMasked: text("pan_masked"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("donors_email_idx").on(t.email)]
);

export const paymentOrders = pgTable(
  "payment_orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderType: text("order_type").notNull(),
    // Nullable so row is committed BEFORE calling Razorpay API; unique once assigned.
    razorpayOrderId: text("razorpay_order_id").unique(),
    amountPaise: integer("amount_paise").notNull(),
    currency: text("currency").notNull().default("INR"),
    status: text("status").notNull().default("created"),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "payment_orders_type_chk",
      sql`${t.orderType} IN ('donation', 'seva_booking')`
    ),
    check("payment_orders_amount_positive_chk", sql`${t.amountPaise} > 0`),
    check("payment_orders_currency_chk", sql`${t.currency} ~ '^[A-Z]{3}$'`),
    check(
      "payment_orders_status_chk",
      sql`${t.status} IN ('created', 'pending', 'paid', 'failed', 'expired', 'refunded')`
    ),
    index("payment_orders_status_created_idx").on(t.status, t.createdAt),
    index("payment_orders_type_created_idx").on(t.orderType, t.createdAt),
  ]
);

export const donations = pgTable(
  "donations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    paymentOrderId: uuid("payment_order_id")
      .notNull()
      .unique()
      .references(() => paymentOrders.id, { onDelete: "restrict" }),
    donorId: uuid("donor_id")
      .notNull()
      .references(() => donors.id, { onDelete: "restrict" }),
    purpose: text("purpose").notNull(),
    amountPaise: integer("amount_paise").notNull(),
    status: text("status").notNull().default("pending_payment"),
    razorpayPaymentId: text("razorpay_payment_id").unique(),
    receiptNumber: text("receipt_number").unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("donations_amount_positive_chk", sql`${t.amountPaise} > 0`),
    check(
      "donations_status_chk",
      sql`${t.status} IN ('pending_payment', 'confirmed', 'failed', 'refunded')`
    ),
    index("donations_status_created_idx").on(t.status, t.createdAt),
  ]
);

export const sevaBookings = pgTable(
  "seva_bookings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    paymentOrderId: uuid("payment_order_id")
      .notNull()
      .unique()
      .references(() => paymentOrders.id, { onDelete: "restrict" }),
    sevaId: uuid("seva_id")
      .notNull()
      .references(() => sevas.id, { onDelete: "restrict" }),
    slotId: uuid("slot_id")
      .notNull()
      .references(() => sevaSlots.id, { onDelete: "restrict" }),
    rescheduledFromSlotId: uuid("rescheduled_from_slot_id").references(
      () => sevaSlots.id,
      { onDelete: "restrict" }
    ),
    donorId: uuid("donor_id")
      .notNull()
      .references(() => donors.id, { onDelete: "restrict" }),
    devoteeName: text("devotee_name").notNull(),
    gotra: text("gotra"),
    nakshatra: text("nakshatra"),
    quantity: integer("quantity").notNull(),
    amountPaise: integer("amount_paise").notNull(),
    status: text("status").notNull().default("pending_payment"),
    holdExpiresAt: timestamp("hold_expires_at", { withTimezone: true }).notNull(),
    razorpayPaymentId: text("razorpay_payment_id").unique(),
    receiptNumber: text("receipt_number").unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("seva_bookings_qty_chk", sql`${t.quantity} >= 1`),
    check("seva_bookings_amount_positive_chk", sql`${t.amountPaise} > 0`),
    check(
      "seva_bookings_status_chk",
      sql`${t.status} IN ('pending_payment', 'confirmed', 'paid_needs_review', 'cancelled', 'expired', 'refunded')`
    ),
    // Fast live slot capacity check inside SELECT ... FOR UPDATE transactions.
    index("seva_bookings_slot_status_hold_idx").on(
      t.slotId,
      t.status,
      t.holdExpiresAt
    ),
    index("seva_bookings_status_created_idx").on(t.status, t.createdAt),
  ]
);

export const paymentWebhookEvents = pgTable(
  "payment_webhook_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    razorpayEventId: text("razorpay_event_id").notNull().unique(),
    eventType: text("event_type").notNull(),
    payloadJson: jsonb("payload_json").$type<Record<string, unknown>>().notNull(),
    signatureVerified: boolean("signature_verified").notNull().default(false),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    processingError: text("processing_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payment_webhook_events_type_created_idx").on(t.eventType, t.createdAt)]
);

export const receipts = pgTable("receipts", {
  id: uuid("id").defaultRandom().primaryKey(),
  receiptNumber: text("receipt_number").notNull().unique(),
  paymentOrderId: uuid("payment_order_id")
    .notNull()
    .unique()
    .references(() => paymentOrders.id, { onDelete: "restrict" }),
  is80g: boolean("is_80g").notNull().default(false),
  pdfStoragePath: text("pdf_storage_path"),
  downloadTokenHash: text("download_token_hash").notNull().unique(),
  donorEmailSnapshot: text("donor_email_snapshot").notNull(),
  emailClaimedAt: timestamp("email_claimed_at", { withTimezone: true }),
  emailSentAt: timestamp("email_sent_at", { withTimezone: true }),
  voidedAt: timestamp("voided_at", { withTimezone: true }),
  voidReason: text("void_reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const receiptCounters = pgTable(
  "receipt_counters",
  {
    financialYear: text("financial_year").primaryKey(),
    lastNumber: integer("last_number").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "receipt_counters_fy_chk",
      sql`${t.financialYear} ~ '^[0-9]{4}-[0-9]{2}$'`
    ),
    check("receipt_counters_last_num_chk", sql`${t.lastNumber} >= 0`),
  ]
);

export const refunds = pgTable(
  "refunds",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    paymentOrderId: uuid("payment_order_id")
      .notNull()
      .references(() => paymentOrders.id, { onDelete: "restrict" }),
    razorpayRefundId: text("razorpay_refund_id").unique(),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    amountPaise: integer("amount_paise").notNull(),
    reason: text("reason").notNull(),
    status: text("status").notNull().default("pending"),
    initiatedBy: text("initiated_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("refunds_amount_positive_chk", sql`${t.amountPaise} > 0`),
    check("refunds_status_chk", sql`${t.status} IN ('pending', 'processed', 'failed')`),
    index("refunds_payment_order_idx").on(t.paymentOrderId),
  ]
);
