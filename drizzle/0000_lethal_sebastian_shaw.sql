CREATE TABLE "administrators" (
	"uid" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"display_name" text DEFAULT '' NOT NULL,
	"role" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text,
	CONSTRAINT "administrators_email_unique" UNIQUE("email"),
	CONSTRAINT "administrators_role_chk" CHECK ("administrators"."role" IN ('super_admin', 'content_editor'))
);
--> statement-breakpoint
CREATE TABLE "announcements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"priority" text DEFAULT 'normal' NOT NULL,
	"starts_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "announcements_priority_chk" CHECK ("announcements"."priority" IN ('normal', 'urgent')),
	CONSTRAINT "announcements_status_chk" CHECK ("announcements"."status" IN ('active', 'archived'))
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"action" text NOT NULL,
	"section" text NOT NULL,
	"actor_uid" text,
	"actor_email" text,
	"target" text,
	"summary" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"section" text NOT NULL,
	"entity_id" text DEFAULT 'singleton' NOT NULL,
	"version" integer NOT NULL,
	"previous_snapshot_json" jsonb NOT NULL,
	"changed_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "donations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_order_id" uuid NOT NULL,
	"donor_id" uuid NOT NULL,
	"purpose" text NOT NULL,
	"amount_paise" integer NOT NULL,
	"status" text DEFAULT 'pending_payment' NOT NULL,
	"razorpay_payment_id" text,
	"receipt_number" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "donations_payment_order_id_unique" UNIQUE("payment_order_id"),
	CONSTRAINT "donations_razorpay_payment_id_unique" UNIQUE("razorpay_payment_id"),
	CONSTRAINT "donations_receipt_number_unique" UNIQUE("receipt_number"),
	CONSTRAINT "donations_amount_positive_chk" CHECK ("donations"."amount_paise" > 0),
	CONSTRAINT "donations_status_chk" CHECK ("donations"."status" IN ('pending_payment', 'confirmed', 'failed', 'refunded'))
);
--> statement-breakpoint
CREATE TABLE "donors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"address" text,
	"pan_encrypted" text,
	"pan_masked" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text,
	"phone" text,
	"message" text NOT NULL,
	"consent_accepted" boolean NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"alert_sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expire_at" timestamp with time zone NOT NULL,
	CONSTRAINT "enquiries_consent_chk" CHECK ("enquiries"."consent_accepted" = true),
	CONSTRAINT "enquiries_contact_present_chk" CHECK ("enquiries"."email" IS NOT NULL OR "enquiries"."phone" IS NOT NULL),
	CONSTRAINT "enquiries_status_chk" CHECK ("enquiries"."status" IN ('new', 'resolved'))
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"previous_slugs_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"category" text NOT NULL,
	"event_date" date NOT NULL,
	"start_time" text DEFAULT '' NOT NULL,
	"end_time" text DEFAULT '' NOT NULL,
	"venue" text DEFAULT '' NOT NULL,
	"description" text NOT NULL,
	"image_json" jsonb,
	"is_featured" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "events_slug_unique" UNIQUE("slug"),
	CONSTRAINT "events_status_chk" CHECK ("events"."status" IN ('draft', 'published', 'archived'))
);
--> statement-breakpoint
CREATE TABLE "facilities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"icon" text DEFAULT 'sparkles' NOT NULL,
	"is_senior_friendly" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "facilities_status_chk" CHECK ("facilities"."status" IN ('active', 'archived'))
);
--> statement-breakpoint
CREATE TABLE "gallery" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"media_id" uuid NOT NULL,
	"album" text DEFAULT 'General' NOT NULL,
	"title" text NOT NULL,
	"alt" text NOT NULL,
	"object_position" text DEFAULT 'top' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gallery_media_id_unique" UNIQUE("media_id"),
	CONSTRAINT "gallery_object_position_chk" CHECK ("gallery"."object_position" IN ('top', 'center')),
	CONSTRAINT "gallery_status_chk" CHECK ("gallery"."status" IN ('draft', 'published', 'archived'))
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"folder" text NOT NULL,
	"full_url" text NOT NULL,
	"thumb_url" text NOT NULL,
	"full_path" text NOT NULL,
	"thumb_path" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"width" integer,
	"height" integer,
	"uploaded_by" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_full_path_unique" UNIQUE("full_path"),
	CONSTRAINT "media_thumb_path_unique" UNIQUE("thumb_path"),
	CONSTRAINT "media_folder_chk" CHECK ("media"."folder" IN ('gallery', 'hero', 'events', 'projects', 'donations')),
	CONSTRAINT "media_mime_chk" CHECK ("media"."mime_type" IN ('image/jpeg', 'image/png', 'image/webp')),
	CONSTRAINT "media_size_chk" CHECK ("media"."size_bytes" > 0 AND "media"."size_bytes" <= 5242880),
	CONSTRAINT "media_status_chk" CHECK ("media"."status" IN ('draft', 'published', 'archived'))
);
--> statement-breakpoint
CREATE TABLE "payment_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_type" text NOT NULL,
	"razorpay_order_id" text,
	"amount_paise" integer NOT NULL,
	"currency" text DEFAULT 'INR' NOT NULL,
	"status" text DEFAULT 'created' NOT NULL,
	"idempotency_key" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_orders_razorpay_order_id_unique" UNIQUE("razorpay_order_id"),
	CONSTRAINT "payment_orders_idempotency_key_unique" UNIQUE("idempotency_key"),
	CONSTRAINT "payment_orders_type_chk" CHECK ("payment_orders"."order_type" IN ('donation', 'seva_booking')),
	CONSTRAINT "payment_orders_amount_positive_chk" CHECK ("payment_orders"."amount_paise" > 0),
	CONSTRAINT "payment_orders_currency_chk" CHECK ("payment_orders"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "payment_orders_status_chk" CHECK ("payment_orders"."status" IN ('created', 'pending', 'paid', 'failed', 'expired', 'refunded'))
);
--> statement-breakpoint
CREATE TABLE "payment_webhook_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"razorpay_event_id" text NOT NULL,
	"event_type" text NOT NULL,
	"payload_json" jsonb NOT NULL,
	"signature_verified" boolean DEFAULT false NOT NULL,
	"processed_at" timestamp with time zone,
	"processing_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_webhook_events_razorpay_event_id_unique" UNIQUE("razorpay_event_id")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"description" text NOT NULL,
	"status" text DEFAULT 'planned' NOT NULL,
	"image_json" jsonb,
	"updates_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_status_chk" CHECK ("projects"."status" IN ('planned', 'ongoing', 'completed', 'archived'))
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "rate_limits_count_chk" CHECK ("rate_limits"."count" >= 1)
);
--> statement-breakpoint
CREATE TABLE "receipt_counters" (
	"financial_year" text PRIMARY KEY NOT NULL,
	"last_number" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "receipt_counters_fy_chk" CHECK ("receipt_counters"."financial_year" ~ '^[0-9]{4}-[0-9]{2}$'),
	CONSTRAINT "receipt_counters_last_num_chk" CHECK ("receipt_counters"."last_number" >= 0)
);
--> statement-breakpoint
CREATE TABLE "receipts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"receipt_number" text NOT NULL,
	"payment_order_id" uuid NOT NULL,
	"is_80g" boolean DEFAULT false NOT NULL,
	"pdf_storage_path" text,
	"download_token_hash" text NOT NULL,
	"donor_email_snapshot" text NOT NULL,
	"email_claimed_at" timestamp with time zone,
	"email_sent_at" timestamp with time zone,
	"voided_at" timestamp with time zone,
	"void_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "receipts_receipt_number_unique" UNIQUE("receipt_number"),
	CONSTRAINT "receipts_payment_order_id_unique" UNIQUE("payment_order_id"),
	CONSTRAINT "receipts_download_token_hash_unique" UNIQUE("download_token_hash")
);
--> statement-breakpoint
CREATE TABLE "refunds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_order_id" uuid NOT NULL,
	"razorpay_refund_id" text,
	"idempotency_key" text NOT NULL,
	"amount_paise" integer NOT NULL,
	"reason" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"initiated_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "refunds_razorpay_refund_id_unique" UNIQUE("razorpay_refund_id"),
	CONSTRAINT "refunds_idempotency_key_unique" UNIQUE("idempotency_key"),
	CONSTRAINT "refunds_amount_positive_chk" CHECK ("refunds"."amount_paise" > 0),
	CONSTRAINT "refunds_status_chk" CHECK ("refunds"."status" IN ('pending', 'processed', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "seva_bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_order_id" uuid NOT NULL,
	"seva_id" uuid NOT NULL,
	"slot_id" uuid NOT NULL,
	"rescheduled_from_slot_id" uuid,
	"donor_id" uuid NOT NULL,
	"devotee_name" text NOT NULL,
	"gotra" text,
	"nakshatra" text,
	"quantity" integer NOT NULL,
	"amount_paise" integer NOT NULL,
	"status" text DEFAULT 'pending_payment' NOT NULL,
	"hold_expires_at" timestamp with time zone NOT NULL,
	"razorpay_payment_id" text,
	"receipt_number" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "seva_bookings_payment_order_id_unique" UNIQUE("payment_order_id"),
	CONSTRAINT "seva_bookings_razorpay_payment_id_unique" UNIQUE("razorpay_payment_id"),
	CONSTRAINT "seva_bookings_receipt_number_unique" UNIQUE("receipt_number"),
	CONSTRAINT "seva_bookings_qty_chk" CHECK ("seva_bookings"."quantity" >= 1),
	CONSTRAINT "seva_bookings_amount_positive_chk" CHECK ("seva_bookings"."amount_paise" > 0),
	CONSTRAINT "seva_bookings_status_chk" CHECK ("seva_bookings"."status" IN ('pending_payment', 'confirmed', 'paid_needs_review', 'cancelled', 'expired', 'refunded'))
);
--> statement-breakpoint
CREATE TABLE "seva_slots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seva_id" uuid NOT NULL,
	"slot_date" date NOT NULL,
	"slot_label" text DEFAULT 'default' NOT NULL,
	"capacity" integer NOT NULL,
	"is_blocked" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "seva_slots_capacity_nonneg_chk" CHECK ("seva_slots"."capacity" >= 0)
);
--> statement-breakpoint
CREATE TABLE "sevas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"previous_slugs_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"timing_label" text DEFAULT '' NOT NULL,
	"price_paise" integer NOT NULL,
	"daily_capacity" integer NOT NULL,
	"booking_enabled" boolean DEFAULT false NOT NULL,
	"cutoff_hours_before" integer DEFAULT 2 NOT NULL,
	"max_advance_days" integer DEFAULT 60 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sevas_slug_unique" UNIQUE("slug"),
	CONSTRAINT "sevas_price_positive_chk" CHECK ("sevas"."price_paise" > 0),
	CONSTRAINT "sevas_capacity_positive_chk" CHECK ("sevas"."daily_capacity" > 0),
	CONSTRAINT "sevas_cutoff_nonneg_chk" CHECK ("sevas"."cutoff_hours_before" >= 0),
	CONSTRAINT "sevas_advance_days_chk" CHECK ("sevas"."max_advance_days" >= 1 AND "sevas"."max_advance_days" <= 365),
	CONSTRAINT "sevas_status_chk" CHECK ("sevas"."status" IN ('active', 'archived'))
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"temple_name" text DEFAULT '' NOT NULL,
	"alternate_name" text DEFAULT '' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"locality" text DEFAULT '' NOT NULL,
	"state" text DEFAULT '' NOT NULL,
	"pin_code" text DEFAULT '' NOT NULL,
	"landmark" text DEFAULT '' NOT NULL,
	"geo_lat" double precision,
	"geo_lng" double precision,
	"trust_reg_no" text DEFAULT '' NOT NULL,
	"address" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"whatsapp" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"map_url" text DEFAULT '' NOT NULL,
	"live_darshan_url" text DEFAULT '' NOT NULL,
	"social_links_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"hero_image_json" jsonb,
	"about" text DEFAULT '' NOT NULL,
	"history" text DEFAULT '' NOT NULL,
	"visitor_notes_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"donation_mode" text DEFAULT 'bank_upi' NOT NULL,
	"donation_description" text DEFAULT '' NOT NULL,
	"donation_purposes_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"bank_details_json" jsonb,
	"upi_qr_url" text DEFAULT '' NOT NULL,
	"is_80g_eligible" boolean DEFAULT false NOT NULL,
	"eighty_g_note" text DEFAULT '' NOT NULL,
	"fcra_approved" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text,
	CONSTRAINT "site_settings_singleton_chk" CHECK ("site_settings"."id" = 1),
	CONSTRAINT "site_settings_donation_mode_chk" CHECK ("site_settings"."donation_mode" IN ('razorpay', 'bank_upi', 'both'))
);
--> statement-breakpoint
CREATE TABLE "timings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"opens_at" text NOT NULL,
	"closes_at" text NOT NULL,
	"regular_json" jsonb NOT NULL,
	"special_overrides_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" text,
	CONSTRAINT "timings_singleton_chk" CHECK ("timings"."id" = 1),
	CONSTRAINT "timings_opens_at_chk" CHECK ("timings"."opens_at" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
	CONSTRAINT "timings_closes_at_chk" CHECK ("timings"."closes_at" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
	CONSTRAINT "timings_regular_non_empty_chk" CHECK (jsonb_typeof("timings"."regular_json") = 'array' AND jsonb_array_length("timings"."regular_json") >= 1)
);
--> statement-breakpoint
ALTER TABLE "donations" ADD CONSTRAINT "donations_payment_order_id_payment_orders_id_fk" FOREIGN KEY ("payment_order_id") REFERENCES "public"."payment_orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donations" ADD CONSTRAINT "donations_donor_id_donors_id_fk" FOREIGN KEY ("donor_id") REFERENCES "public"."donors"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gallery" ADD CONSTRAINT "gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "receipts" ADD CONSTRAINT "receipts_payment_order_id_payment_orders_id_fk" FOREIGN KEY ("payment_order_id") REFERENCES "public"."payment_orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_payment_order_id_payment_orders_id_fk" FOREIGN KEY ("payment_order_id") REFERENCES "public"."payment_orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seva_bookings" ADD CONSTRAINT "seva_bookings_payment_order_id_payment_orders_id_fk" FOREIGN KEY ("payment_order_id") REFERENCES "public"."payment_orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seva_bookings" ADD CONSTRAINT "seva_bookings_seva_id_sevas_id_fk" FOREIGN KEY ("seva_id") REFERENCES "public"."sevas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seva_bookings" ADD CONSTRAINT "seva_bookings_slot_id_seva_slots_id_fk" FOREIGN KEY ("slot_id") REFERENCES "public"."seva_slots"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seva_bookings" ADD CONSTRAINT "seva_bookings_rescheduled_from_slot_id_seva_slots_id_fk" FOREIGN KEY ("rescheduled_from_slot_id") REFERENCES "public"."seva_slots"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seva_bookings" ADD CONSTRAINT "seva_bookings_donor_id_donors_id_fk" FOREIGN KEY ("donor_id") REFERENCES "public"."donors"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seva_slots" ADD CONSTRAINT "seva_slots_seva_id_sevas_id_fk" FOREIGN KEY ("seva_id") REFERENCES "public"."sevas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "announcements_status_priority_order_idx" ON "announcements" USING btree ("status","priority","sort_order");--> statement-breakpoint
CREATE INDEX "audit_logs_created_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_section_created_idx" ON "audit_logs" USING btree ("section","created_at");--> statement-breakpoint
CREATE INDEX "content_revisions_lookup_idx" ON "content_revisions" USING btree ("section","entity_id","version");--> statement-breakpoint
CREATE INDEX "donations_status_created_idx" ON "donations" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "donors_email_idx" ON "donors" USING btree ("email");--> statement-breakpoint
CREATE INDEX "enquiries_status_created_idx" ON "enquiries" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "enquiries_expire_at_idx" ON "enquiries" USING btree ("expire_at");--> statement-breakpoint
CREATE INDEX "events_status_date_idx" ON "events" USING btree ("status","event_date");--> statement-breakpoint
CREATE INDEX "events_status_featured_date_idx" ON "events" USING btree ("status","is_featured","event_date");--> statement-breakpoint
CREATE INDEX "facilities_status_order_idx" ON "facilities" USING btree ("status","sort_order");--> statement-breakpoint
CREATE INDEX "gallery_status_album_order_idx" ON "gallery" USING btree ("status","album","sort_order");--> statement-breakpoint
CREATE INDEX "media_status_folder_created_idx" ON "media" USING btree ("status","folder","created_at");--> statement-breakpoint
CREATE INDEX "payment_orders_status_created_idx" ON "payment_orders" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "payment_orders_type_created_idx" ON "payment_orders" USING btree ("order_type","created_at");--> statement-breakpoint
CREATE INDEX "payment_webhook_events_type_created_idx" ON "payment_webhook_events" USING btree ("event_type","created_at");--> statement-breakpoint
CREATE INDEX "projects_status_order_idx" ON "projects" USING btree ("status","sort_order");--> statement-breakpoint
CREATE INDEX "rate_limits_expires_at_idx" ON "rate_limits" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "refunds_payment_order_idx" ON "refunds" USING btree ("payment_order_id");--> statement-breakpoint
CREATE INDEX "seva_bookings_slot_status_hold_idx" ON "seva_bookings" USING btree ("slot_id","status","hold_expires_at");--> statement-breakpoint
CREATE INDEX "seva_bookings_status_created_idx" ON "seva_bookings" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "seva_slots_unique_idx" ON "seva_slots" USING btree ("seva_id","slot_date","slot_label");--> statement-breakpoint
CREATE INDEX "sevas_status_order_idx" ON "sevas" USING btree ("status","sort_order");