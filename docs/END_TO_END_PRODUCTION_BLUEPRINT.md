# Shiva Sai Baba Temple — End-to-End Production Blueprint (Single Source of Truth)

> [!IMPORTANT]
> **Purpose of this document:** This is our locked, unambiguous blueprint for building the **Shiva Sai Baba Temple** website from zero to live production launch and trustee handover. It incorporates **every requirement** from `Temple_Project_Overview.pdf`, **every confirmed decision**, **every bug/gap found in `bhavyasj05/saibabatemple`**, **every real-world India/temple/Razorpay edge case**, and **hard engineering rules preventing the mistakes I (AI) and dev teams commonly make**.
>
> **Rule:** Any fact not yet confirmed by the temple trust is explicitly marked **`<TBD — Day 0>`**. We **never** invent, assume, or silently substitute placeholder data into production.

---

## 1. Locked Scope, Goals & Open Day-0 Inputs

### Confirmed Product Decisions
- **Project type:** Paid agency/developer build, **not locked to Google**, choosing the **simplest reliable production platform**.
- **Client profile:** Non-technical temple trustees — minimal bills/accounts, **zero server maintenance**.
- **CONFIRMED v1 Core Scope (Updated):** Informational temple website + admin CMS + gallery + contact enquiries + **FULL Online Seva Slot Booking** + **Custom Razorpay Donations & Seva Payments (Orders + Webhooks + Receipts + Admin Ledger/CSV Reports)**!
- **Data residency:** No strict India-only mandate (Singapore/US allowed where simpler/free).
- **Language:** Single language (**English**) for v1 (UI structured cleanly with central labels so i18n can be added later if requested).
- **Target delivery:** **10 build days** *(EXTREMELY TIGHT for real payment + booking + receipts + CMS + SEO — clock starts **only** after Day-0 Gate; live Razorpay KYC is an external dependency!)*
- **Monthly infra target:** **₹0–₹500/month** (hard alert cap at ₹1,000/month).

### Exact v1 In-Scope Features
1. **Public Website:**
   - Homepage (replaceable real hero shrine photo, announcement/timed-closure banner, quick links, featured events, about preview, darshan timings, quick Call/WhatsApp/Directions).
   - About & **Temple History & Significance** (separate editable field).
   - **Darshan & Aarti Timings** + **Timed Special / Closure Overrides** (e.g., Guru Purnima, eclipse *grahan* closure — auto-expires after IST end date/time).
   - **Facilities & Senior Citizen Assistance** + practical visitor info (parking, footwear, wheelchair access, dress code/photography, prasadam/annadan notes).
   - **Online Sevas & Booking (`/sevas` & `/sevas/[slug]`):** Browse sevas, view live availability by date/slot (IST), enter devotee details (`name`, `gotra`/`nakshatra` optional, `phone`, `email`), pay via **Razorpay Checkout**, instant confirmation + **PDF receipt email**!
   - **Events & Festivals** (with real `date`, `startTime`, `endTime`, `venue`, `slug`, `previousSlugs[]`, auto-split **Upcoming** vs. **Past**).
   - **Ongoing, Upcoming & Completed Projects** (with inline `updates[]`).
   - **Online Donations (`/donations`):** Custom/preset amount, purpose selector, donor details (Name, Address, PAN if 80G!), **Razorpay Checkout** → server signature verification + webhook reconciliation → instant **sequential PDF receipt** (+ email) — **PLUS verified Bank/UPI QR fallback toggle** if Razorpay KYC slips + official anti-scam notice + pending-payment help contact!
   - **Photo Gallery** (album filter, thumbnails + full view, portrait-safe framing, accessible lightbox modal).
   - **Dedicated `/contact` Page** (clickable `tel:`, `mailto:`, WhatsApp, Google Maps link, Trust Reg. No., enquiry form with optional **phone number** + email).
   - **Mandatory Legal & Trust Pages:** `/privacy`, `/terms`, `/refund-policy`.
   - **Optional Live Darshan Link** (YouTube channel/live URL, shown only if configured).
2. **Admin Dashboard (`/admin`, `noindex`):**
   - Sign in (Firebase Email/Password + MFA for `super_admin` + password reset flow).
   - **Modular section tabs** (NOT one giant form — publishing an announcement must never be blocked by a typo in projects!).
   - **Draft vs. Live Preview** + **1-click Rollback** to previous snapshot + unsaved-changes warning.
   - Manage: Hero/About/History, Announcements & Timed Closures, Daily Timings, Facilities/Visitor Info, Sevas & Slot Capacities, Events, Projects, Gallery (multi-upload, reorder, alt text, crop position, clean delete), Donations Settings & Fallback Mode, Contact Info.
   - **Bookings & Financial Ledger (`super_admin` / authorized treasurer):** View/filter seva bookings (by date/seva/status) & donations (by purpose/date/80G/status), view/resend receipt PDF, initiate/record refunds, **export CSV for CA / Form 10BD filing**, check failed/pending payments!
   - **Enquiries Inbox:** Paginated, mark `new` / `resolved`, delete spam/old PII.
   - **Administrators (`super_admin` only):** Look up/add by **email** (never raw UID!), display email/name/role/active, last-admin concurrent lock, token revocation on disable.
   - **Audit Log Viewer (`super_admin` only):** Read-only history of publishes, media ops, booking/refund/donation/settings edits, and admin changes.

### Explicitly Out of Scope (v1 Non-Goals)
- Devotee login/accounts portal, mobile app (Android/iOS), WhatsApp Business API automation (email confirmations used in v1), multilingual translation toggle, complex accounting/ERP journals, separate Express server, Docker/Cloud Build/Artifact Registry pipeline, server-side `Sharp`, separate staging GCP project.

### Day-0 Inputs Required From Temple Trust (`<TBD — Day 0>`)
Nothing goes live to production until every row below is filled or explicitly waived:
- [ ] Official Trust name, **Trust Registration No.**, full address, **city, locality, PIN code, landmark** (prevents driving to the wrong Shiva Sai Baba temple!).
- [ ] Official domain name + registrar access + **exported backup of ALL existing DNS records** (`A`, `CNAME`, `MX`, `SPF`, `DKIM`, `DMARC`).
- [ ] Master trust email (2FA enabled, owned by Secretary/Treasurer) + primary billing card for Google Cloud Blaze.
- [ ] **2 independent trustee contacts** for the initial `super_admin` accounts.
- [ ] Official **approved** temple photos (high-res originals!), hero shrine photo, history text, daily timings, seva list, facilities/parking/dress-code notes, initial events/projects.
- [ ] **Donation & Compliance confirmation:**
  - Is the trust **12A / 80G registered**? (If yes: exact CA-approved mandatory fields for Razorpay 80G receipt — Name, Address, PAN, Phone.)
  - Does the trust hold **FCRA approval**? (**If NO → international cards/currencies MUST be disabled on Razorpay!**)
  - Does the trust absorb Razorpay fees (~2% + GST)?
  - Verified **official Bank account + UPI QR** fallback image (signed off by treasurer).
- [ ] **Enquiry alert preference:** Confirm whether email alerts (via Resend — 1 extra free account) or dashboard-only inbox is preferred.
- [ ] Footer attribution approval (e.g., whether `"Designed by <agency>"` is allowed or omitted).
- [ ] Confirmation of **photo rights/consent** (devotees, priests, children).
- [ ] Confirmation of **old preview sites** (e.g., `saibabatemple.netlify.app` → take down or `301` redirect at launch!).
- [ ] Written **post-handover maintenance boundary** (who handles future patches, renewals, and outages).

---

## 2. Self-Awareness: 14 Mistakes I (AI) & Dev Teams Commonly Make — And Our Hard Rules

This section exists so we **do not repeat** a single mistake seen in `saibabatemple` or typical AI-generated builds:

| # | Common Mistake | Hard Rule For This Build |
|---|---|---|
| 1 | **Wrong cookie name behind Firebase CDN** (e.g., `session` or `__Host-temple_session`) | **Cookie name is STRICTLY `__session`** (`HttpOnly`, `Secure` in prod, `SameSite=Lax`, `Path=/`). Zero other cookies. |
| 2 | **Forgetting CSRF / Origin behind reverse proxy** | Verify `Origin`/`Referer` against **explicit `APP_ORIGIN` allowlist**. **Fail fast in production** if `APP_ORIGIN` is unset — never fall back to `new URL(request.url).origin`! |
| 3 | **Calling `res.json()` blindly** | All frontend fetches go through ONE helper `apiFetch()` that checks `content-type`, handles HTML `502`/`504` gracefully, and surfaces field-level Zod `issues`. |
| 4 | **Putting `force-dynamic` everywhere & forgetting revalidation** | Public pages use cached data functions (`unstable_cache` / cache tags) with short `revalidate` (`60–300s`). **Every admin mutation calls `revalidateTag()` + `revalidatePath()`** inside the same server path. |
| 5 | **Silently faking live content on DB error** | **Never** catch a production PostgreSQL error and render sample/illustrative timings! Fail over to last cached value or show a clean error/maintenance message via `error.tsx`. |
| 6 | **Leaving preview text/mock data in production** | No hardcoded `"Illustrative shrine imagery"` or placeholder paragraphs on live pages. Every visible string is either real CMS data or empty-state hidden cleanly. Pre-launch gate verifies `isSample === false`. |
| 7 | **Writing auth checks only in `proxy.ts` or skipping token revocation** | `src/proxy.ts` does **lightweight routing redirect only**. Every Server Action / Route Handler calls `requireAdmin(role)` with `verifySessionCookie(cookie, true)`. **Call `revokeRefreshTokens(uid)`** on logout AND on admin disable/demote. |
| 8 | **Re-introducing server-side `Sharp`, Docker, or Multer** | **Zero `Sharp`, zero Docker, zero Multer.** Client resizes to WebP (`1600px` full + `400px` thumb) with `browser-image-compression`, then uploads directly to Firebase Storage under strict Security Rules (`< 5 MB`, `jpeg|png|webp`, no SVG). |
| 9 | **Breaking uploads/data on edits** | Validate `.min(1)` on `timings` (cannot blank out darshan hours!). Save **previous snapshot** on every publish for 1-click undo. Update **only the changed partition doc**. Delete Storage blobs when images are permanently removed. |
| 10 | **Using wrong timezone / hydration mismatch** | Format **all** dates/times explicitly with **`timeZone: "Asia/Kolkata"` (IST)**. Never render locale-dependent `new Date().toLocaleString()` or bare `new Date().getFullYear()` across SSR/CSR boundary without pinning timezone/year. |
| 11 | **Forgetting unglamorous production files** | Scaffold **`error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `favicon`/`apple-touch-icon`/`manifest.webmanifest`, `/privacy`, `/terms`, `/refund-policy`, `/admin/layout.tsx` (`noindex`), CSP/HSTS/Permissions-Policy, `.nvmrc`, CI workflow** in **Phase 1**, not as an afterthought! |
| 12 | **Desktop-only & accessibility blindness** | Base font `≥ 16px`, WCAG AA contrast **`≥ 4.5:1`** verified mathematically, modal focus trap & restore, mobile menu Escape/scroll-lock, `object-position: top center` for deity portraits, `width`/`height` on images, test inside **WhatsApp in-app browser** + low-end Android. |
| 13 | **Faking verification ("it builds, so it works!")** | **Build passing ≠ working.** Every phase ends with a real Verification Gate. Auth, Postgres transactions, slot locking, Razorpay webhook idempotency, Storage rules, `409` conflict, rollback, revocation, and rate limits **must** be tested on real Neon branch/local Postgres + Firebase Auth Emulator + **Razorpay Test Mode** before claiming done. |
| 14 | **Platform/account sprawl & dev-owned accounts** | **Create ALL production accounts under the trust's master email on Day 0:** **Google/Firebase**, **Neon**, **Resend**, **Razorpay**, **Domain Registrar**, and **GitHub**. Never commit keys or `.env*`. |

---

## 3. Final Locked Architecture

### Stack Summary (Single-Vendor Simplicity)
| Layer | Exact Choice | Region / Config | Cost (Normal Traffic) |
|---|---|---|---|
| **Frontend + Backend** | Next.js **16** (App Router) + React **19** + TypeScript (`strict: true`) + Tailwind CSS v4 + `shadcn/ui` + `lucide-react` + React Hook Form + Zod | Single modular monolith | — |
| **Hosting + CI/CD + CDN** | **Firebase App Hosting** (`apphosting.yaml`) | `asia-southeast1` (Singapore) — *closest supported App Hosting region* | **₹0** (10 GiB cached + 10 GiB uncached + Cloud Run free tier) |
| **Auth** | **Firebase Authentication** (Email/Password + MFA for `super_admin`) | Global, `__session` cookie | **₹0** |
| **Database** | **Neon Serverless PostgreSQL** + **Drizzle ORM** | **`aws-ap-southeast-1` (Singapore)** *(matches App Hosting city!)* | **₹0** (free tier; scales to zero, **no 7-day pause!**) |
| **Media Storage** | **Firebase Storage** (`*.firebasestorage.app`) + client-side WebP compression | **`us-central1`** *(required for Always Free tier!)* | **₹0** (5 GB stored, 100 GB/mo downloads, 50k reads free) |
| **Payments** | **Custom Razorpay Orders + Checkout + Verified Webhooks + Sequential PDF Receipts** *(+ Bank/UPI QR fallback toggle!)* | Live keys in **Secret Manager**; **FCRA international disabled!** | **₹0 fixed** (~2%+GST/txn) |
| **Transactional Email** | **Resend** *(REQUIRED for instant booking/donation receipt emails + enquiry alerts!)* | Custom domain `SPF` / `DKIM` / `DMARC` | **₹0** (3,000 emails/mo free) |
| **Secrets & Alerts** | Google Secret Manager + Cloud Billing Budget Alerts (**₹250 / ₹500 / ₹1,000**) | Same GCP project | **₹0–₹50** |
| **Backups** | Automated daily **`pg_dump` via GitHub Actions** → private encrypted backup in Firebase Storage (60-day lifecycle) + **quarterly offline copy** | Outside DB + offline trust drive | **₹0–₹20/mo** |

**Total expected steady-state bill:** **₹0–₹150/month** (comfortably below ₹500–₹1,000/month — **and ₹850–₹1,200/mo cheaper than Cloud SQL!**).
**Accounts owned under trust master email:** **Google/Firebase** (Hosting + Auth + Photos + Secrets) · **Neon** (Postgres DB) · **Resend** (Receipt Emails) · **Razorpay** (Payments) · **Domain Registrar** (+ **GitHub** repo).

### 3.1 Database Decision — **SWITCHED TO PostgreSQL (`Neon` + `Drizzle ORM`)!**
Because **online seva slot booking + custom Razorpay donations + receipts + financial reports are IN v1**, **Firestore is NO longer the right database — we MUST use PostgreSQL.**
- **Why Postgres is mandatory now:**
  1. **Real ACID transactions & atomic slot locking (`SELECT ... FOR UPDATE` on `seva_slots` + live count from `seva_bookings`):** Prevents two devotees from double-booking the last slot at the same second!
  2. **Strict `UNIQUE` idempotency constraints:** `razorpay_order_id`, `razorpay_payment_id`, and `webhook_event_id` make duplicate Razorpay webhooks mathematically impossible to double-credit.
  3. **Gap-free sequential receipt numbering** (`SSB-2026-27-0001`, locked inside a DB transaction — **April 1 → March 31 IST financial year**, URL/filename-safe hyphens, critical for CA/80G audits!).
  4. **Fast SQL financial reporting & CSV exports** (`SUM`, `GROUP BY purpose/date/payment_status`, reconciliation queries) with zero Firestore composite-index headaches.
  5. **Portable SQL `pg_dump` backups** + zero vendor lock-in.
- **Region & Latency:** Neon **`aws-ap-southeast-1` (Singapore)** sits in the exact same city as Firebase App Hosting **`asia-southeast1` (Singapore)** (~5–15ms DB roundtrip!).
- **CRITICAL Driver Rule:** **DO NOT use `neon-http`!** The HTTP driver does **NOT** support interactive `db.transaction()` or `SELECT ... FOR UPDATE` (throws runtime crash!). Use **`pg` (`node-postgres` `Pool`)** or **`drizzle-orm/neon-serverless` (WebSocket `Pool`)** with Neon's **pooled** connection string.
- **Free-tier guardrails (100 CU-hrs/mo, 1 GB storage, 5 GB egress, 5-min auto-suspend, 6-hr restore window):**
  - Cache public CMS reads (`unstable_cache` + `revalidateTag`, `s-maxage=60`) so normal browsing barely wakes Postgres.
  - **NEVER point a 5-min uptime monitor at `/api/ready` (`SELECT 1`)!** Monitor shallow `/api/health` every 5 min so Neon suspends normally after 5 min idle.
  - Because free restore history is only **6 hours**, our **daily `pg_dump` GitHub Action** is mandatory.
- **Migration discipline:** Drizzle Kit migrations committed in `drizzle/`; **additive migrations only**; automated `pg_dump` runs *before* applying prod migrations.

### System Flow Diagram

```mermaid
flowchart TD
    V["Devotees (Mobile / WhatsApp Browser)"] --> D["Custom Domain (Auto SSL, 301 apex/www)"]
    A["Trustees (Admins)"] --> D
    D --> AH["Firebase App Hosting (Next.js 16 + CDN, Singapore)"]
    AH --> P["Public SSR Pages (Cached + Tag Revalidated)"]
    AH --> ADM["/admin (Server Actions + __session + MFA)"]
    AH --> API["/api/session, /api/contact, /api/health, /api/ready"]
    ADM --> FA["Firebase Auth (verifySessionCookie + revokeRefreshTokens)"]
    P & ADM & API --> REPO["Repository Layer (src/lib/repositories/*)"]
    REPO --> DB["Neon PostgreSQL (Singapore, Drizzle ORM + ACID Tx)"]
    ADM -. "Client WebP (1600px + 400px) Direct Upload" .-> ST["Firebase Storage (us-central1, Photos + Private PDF Receipts)"]
    P -. "Immutable Public CDN Image URLs" .-> ST
    API --> RZ["Razorpay Orders + Checkout + Verified Webhook (FCRA-safe)"]
    API --> RS["Resend (Receipt PDF Emails + Alerts)"]
```

### Critical Security & Publish Sequence

```mermaid
sequenceDiagram
    actor Admin
    participant UI as /admin Client
    participant FA as Firebase Auth
    participant ST as Firebase Storage
    participant SRV as Next.js Server Action
    participant DB as Neon PostgreSQL

    Admin->>UI: Sign in (Email + Password + MFA)
    UI->>FA: signInWithEmailAndPassword (browserSessionPersistence)
    FA-->>UI: Short-lived ID Token
    UI->>SRV: POST /api/session (Origin verified)
    SRV->>FA: verifyIdToken(checkRevoked=true, auth_time<=300s)
    SRV->>DB: Verify administrators.active == true
    SRV-->>UI: Set __session cookie (HttpOnly, Secure, SameSite=Lax)
    Note over UI,FA: Keep client auth in browserSessionPersistence so direct Storage uploads pass request.auth rules! Sign out BOTH + revoke tokens on logout.

    Admin->>UI: Select photo -> browser compresses WebP (1600px + 400px)
    UI->>ST: Upload directly (rules verify auth.token.active, image/*, <5MB)
    Admin->>UI: Edit section + Preview + Publish
    UI->>SRV: publishSection(section, data, expectedVersion)
    SRV->>SRV: verifySessionCookie(__session, true) + Zod + role check
    SRV->>DB: ACID Tx: check version, save revision snapshot, update changed row, write audit_log
    SRV->>SRV: revalidateTag(section) + revalidatePath("/")
    SRV-->>UI: { ok: true, version }
```

---

## 4. Exact Repository & Folder Structure

> [!TIP]
> **Fresh scaffold vs. building on `bhavyasj05/saibabatemple`:**
> Building on top of `saibabatemple` is valid **only if** we immediately replace: cookie name → `__session`, remove `Sharp`/Docker/`/api/media` proxy → direct Firebase Storage client upload, split `/admin` into modular tabs, remove `force-dynamic`, and apply **every** fix from `saibabatemple_master_audit.md`. Starting fresh with this exact layout (copying the good Zod patterns & visual design tokens from `saibabatemple`) takes almost the same time and avoids leftover technical debt.

```text
temple-web/
├── .nvmrc                          # Pin exact Node 22 LTS (e.g., 22.14.0)
├── .env.example                    # Documented keys ONLY (zero real secrets)
├── .gitignore                      # Ignores .env*, .next, node_modules, service keys
├── .github/workflows/ci.yml        # typecheck + lint + test + build + emulator tests
├── apphosting.yaml                 # App Hosting sizing, env vars, Secret Manager refs
├── firebase.json                   # storage rules + auth emulator (Firestore NOT used!)
├── storage.rules                   # Public read published/; admin-only write JPEG/PNG/WebP <5MB; private receipts/
├── drizzle.config.ts               # Drizzle Kit PostgreSQL migrations config
├── drizzle/                        # Versioned SQL migrations (committed, additive only!)
├── next.config.ts                  # Security headers (CSP, HSTS, Permissions-Policy), remotePatterns
├── package.json                    # Exact engines.node, lint, typecheck, test, test:e2e
├── tsconfig.json                   # strict: true
├── scripts/
│   ├── bootstrap-admin.mjs         # Assign super_admin + custom claim to existing Auth email (--confirm)
│   └── seed-initial-content.mjs    # Explicit opt-in initial content loader (never runs automatically!)
├── tests/
│   ├── unit/                       # Schema, IST formatter, phone sanitizer, auth guard, CSRF tests
│   ├── integration/                # Firebase Emulator tests (login, upload rule, 409, rollback, revocation)
│   └── e2e/                        # Playwright smoke tests (public, admin, mobile nav, modal, contact)
└── src/
    ├── proxy.ts                    # Next.js 16 lightweight redirect hint ONLY (/admin -> /admin/login if no __session)
    ├── app/
    │   ├── layout.tsx              # next/font, global Metadata, themeColor, Skip-to-Content link
    │   ├── globals.css             # Verified WCAG AA palette, 16px base, @media print, reduced-motion
    │   ├── error.tsx               # Friendly public error UI (never fake timings!)
    │   ├── global-error.tsx        # Root crash fallback
    │   ├── not-found.tsx           # Branded 404 page
    │   ├── loading.tsx             # Clean skeleton
    │   ├── icon.png / apple-icon.png / manifest.ts
    │   ├── opengraph-image.tsx     # 1200x630 WhatsApp/social preview card
    │   ├── sitemap.ts              # Dynamic sitemap (includes published event slugs!)
    │   ├── robots.ts               # Disallow /admin and /api/
    │   ├── page.tsx                # Homepage (cached, tag-revalidated)
    │   ├── about/page.tsx          # About + full Temple History & Significance
    │   ├── timings/page.tsx        # Daily schedule + active special/closure overrides (printable!)
    │   ├── facilities/page.tsx     # Senior assistance, parking, dress code, prasadam
    │   ├── sevas/
    │   │   ├── page.tsx            # Sevas listing
    │   │   └── [slug]/page.tsx     # Live slot availability + Razorpay booking flow
    │   ├── events/page.tsx         # Upcoming + Past festivals (auto-split by IST date)
    │   ├── events/[slug]/page.tsx  # Individual event page (with 301 on previousSlugs!)
    │   ├── projects/page.tsx       # Ongoing / upcoming / completed projects
    │   ├── donations/page.tsx      # Razorpay Checkout + Bank/UPI fallback + anti-scam + 80G + pending help
    │   ├── thank-you/page.tsx      # Instant receipt # + PDF download (no-referrer, noindex!)
    │   ├── gallery/page.tsx        # Album filter + thumbnails + accessible lightbox
    │   ├── contact/page.tsx        # Dedicated Contact page + Trust Reg. No. + form
    │   ├── privacy/page.tsx        # DPDP Act 2023 Privacy Policy
    │   ├── terms/page.tsx          # Terms & Conditions
    │   ├── refund-policy/page.tsx  # Donation Refund / Cancellation Policy (Razorpay requirement!)
    │   ├── admin/
    │   │   ├── layout.tsx          # robots: { index: false, follow: false }, auth shell
    │   │   ├── login/page.tsx      # Sign-in + MFA + password reset link
    │   │   ├── roster/page.tsx     # Printable Daily Seva Sankalpa Roster for priests
    │   │   └── page.tsx            # Modular CMS + Bookings/Donations Ledger + CSV + Refunds + Audit Logs
    │   └── api/
    │       ├── config/route.ts     # Public Firebase web config (runtime fetch)
    │       ├── session/route.ts    # GET check, POST exchange ID token -> __session, DELETE revoke + clear
    │       ├── contact/route.ts    # Public enquiry (Origin, honeypot, IP-hash limit, Resend alert)
    │       ├── payments/
    │       │   ├── create-order/route.ts   # Server-priced Razorpay order + self-healing 15-min slot hold
    │       │   ├── verify/route.ts         # HMAC-SHA256 checkout signature check
    │       │   └── release-holds/route.ts  # Optional neatness cleanup (NOT required for slot safety!)
    │       ├── webhooks/
    │       │   └── razorpay/route.ts       # NO Origin check! Raw-body HMAC verify, idempotent webhook
    │       ├── receipts/[id]/route.ts      # Token/admin-auth PDF stream (no-referrer, zero signBlob IAM!)
    │       ├── health/route.ts     # Shallow liveness check (no secrets)
    │       └── ready/route.ts      # Protected/rate-limited deep check (Neon SELECT 1 ping)
    ├── components/
    │   ├── ui/                     # shadcn/ui primitives (Button, Dialog, Tabs, Toast, Card...)
    │   ├── layout/                 # Header, Footer, MobileNav (Escape/scroll-lock), StickyMobileBar
    │   ├── public/                 # Hero, AnnouncementBar, TimingCard, EventCard, GalleryGrid, Lightbox...
    │   └── admin/                  # Section editors, ImageUploader (WebP compress), AuditTable, AdminUsers...
    └── lib/
        ├── env.ts                  # Strict runtime env validator (fails loudly in prod if missing!)
        ├── date.ts                 # Explicit Asia/Kolkata (IST) formatters & expiry checks
        ├── sanitize.ts             # Phone digits sanitizer for tel:/wa.me/, URL allowlists
        ├── api-client.ts           # Safe fetch wrapper (handles HTML 502/504 + Zod field issues)
        ├── auth/
        │   ├── firebase-client.ts  # Lazy client init (browserSessionPersistence for Storage uploads)
        │   ├── firebase-admin.ts   # Named singleton Admin SDK (ADC in prod!)
        │   └── session.ts          # __session cookie, verifySessionCookie(true), requireAdmin(), revoke
        ├── schemas/                # Modular Zod schemas per section (strict, .min(1) on timings!)
        ├── db/                     # Neon pool + Drizzle schema & migrations runner
        ├── payments/               # Razorpay client, HMAC verify, receipt PDF generator
        ├── email/                  # Resend client + receipt/enquiry templates
        ├── repositories/           # ONLY layer importing Drizzle/DB
        └── actions/                # Admin Server Actions (auth -> validate -> tx -> snapshot -> revalidate)
```

---

## 5. Exact Relational Database Schema & Payment Integrity Rules (Neon PostgreSQL + Drizzle)

All DB access goes strictly through `src/lib/db/` (Drizzle schema) and `src/lib/repositories/*` on the server — **never** directly from browser clients.

### A. Content & Admin Tables
- `site_settings` (singleton row `id = 1`, `version`, `temple_name`, `city`, `locality`, `pin_code`, `landmark`, `geo_lat`, `geo_lng`, `trust_reg_no`, `address`, `phone`, `whatsapp`, `email`, `map_url`, `live_darshan_url`, `social_links_json`, `hero_image_json`, `about`, `history`, `visitor_notes_json`, `donation_mode`, `donation_description`, `donation_purposes_json`, `bank_details_json`, `upi_qr_url`, `is_80g_eligible`, `eighty_g_note`, `fcra_approved`, `updated_at`, `updated_by`)
- `timings` (`id`, `opens_at`, `closes_at`, `regular_json` **non-empty!**, `special_overrides_json`, `version`, `updated_at`)
- `announcements` (`id`, `title`, `body`, `priority`, `starts_at`, `expires_at`, `status`, `sort_order`)
- `facilities` (`id`, `name`, `description`, `icon`, `is_senior_friendly`, `sort_order`, `status`)
- `events` (`id`, `title`, `slug` **UNIQUE**, `previous_slugs_json`, `category`, `event_date`, `start_time`, `end_time`, `venue`, `description`, `image_json`, `is_featured`, `status`, `updated_at`)
- `projects` (`id`, `title`, `summary`, `description`, `status`, `image_json`, `updates_json`, `sort_order`)
- `gallery` (`id`, `album`, `title`, `alt`, `full_url`, `thumb_url`, `full_path`, `thumb_path`, `width`, `height`, `object_position`, `sort_order`, `status` [`'draft' | 'published' | 'archived'`], `created_at`)
- `enquiries` (`id`, `name`, `email`, `phone`, `message`, `consent_accepted`, `status`, `alert_sent_at`, `created_at`, `expire_at`)
- `rate_limits` (`key` **PRIMARY KEY**, `count`, `expires_at` — **per IP-hash**, NOT global!)
- `administrators` (`uid` **PRIMARY KEY**, `email` **UNIQUE**, `display_name`, `role`, `active`, `updated_at`, `updated_by`)
- `content_revisions` (`id`, `section`, `version`, `previous_snapshot_json`, `changed_by`, `created_at` — keeps last 20 per section for **1-click Rollback!**)
- `audit_logs` (`id`, `action`, `section`, `actor_uid`, `actor_email`, `target`, `summary`, `created_at`)

### B. Online Seva Booking, Donations & Payment Ledger Tables (NEW — Core!)
| Table | Key Columns & Constraints |
|---|---|
| `sevas` | `id`, `slug` **UNIQUE**, `previous_slugs_json`, `name`, `description`, `timing_label`, `price_paise` (`INT > 0`), `daily_capacity` (`INT`), `booking_enabled` (`BOOL`), `cutoff_hours_before` (`INT`), `status`, `sort_order` |
| `seva_slots` | `id`, `seva_id` **FK → sevas**, `slot_date` (`DATE`, IST), `slot_label`, `capacity` (`INT`), `is_blocked` (`BOOL`), **`UNIQUE(seva_id, slot_date, slot_label)`** *(live count computed atomically from `seva_bookings` inside `SELECT ... FOR UPDATE` tx — no stale `held_count` counter!)* |
| `donors` | `id`, `full_name`, `email`, `phone`, `address`, `pan_encrypted` (`TEXT nullable`, AES-256-GCM), `pan_masked` (`TEXT nullable`, e.g., `XXXXX1234X`), `created_at` |
| `payment_orders` | `id`, `order_type` (`'donation' \| 'seva_booking'`), `razorpay_order_id` **UNIQUE**, `amount_paise` (`INT > 0` — **ALWAYS computed server-side!**), `currency` (`'INR'` ONLY unless FCRA!), `status` (`'created' \| 'pending' \| 'paid' \| 'failed' \| 'expired' \| 'refunded'`), `expires_at`, `idempotency_key` **UNIQUE**, `created_at` |
| `donations` | `id`, `payment_order_id` **UNIQUE FK**, `donor_id` **FK**, `purpose`, `amount_paise`, `status`, `razorpay_payment_id` **UNIQUE**, `receipt_number` **UNIQUE nullable**, `created_at` |
| `seva_bookings` | `id`, `payment_order_id` **UNIQUE FK**, `seva_id` **FK**, `slot_id` **FK**, `rescheduled_from_slot_id` (`nullable FK`), `donor_id` **FK**, `devotee_name`, `gotra`, `nakshatra`, `quantity` (`INT >= 1`), `amount_paise`, `status` (`'pending_payment' \| 'confirmed' \| 'paid_needs_review' \| 'cancelled' \| 'expired' \| 'refunded'`), `hold_expires_at` (`TIMESTAMPTZ`), `razorpay_payment_id` **UNIQUE**, `receipt_number` **UNIQUE nullable**, `created_at` |
| `payment_webhook_events` | `id`, `razorpay_event_id` **UNIQUE**, `event_type`, `payload_json`, `signature_verified` (`BOOL`), `processed_at`, `processing_error` |
| `receipts` | `id`, `receipt_number` **UNIQUE** (e.g., `SSB-2026-27-0001`), `payment_order_id` **UNIQUE FK**, `is_80g` (`BOOL`), `pdf_storage_path`, `download_token_hash` (**SHA-256** of random token), `email_claimed_at` (`TIMESTAMPTZ nullable`), `email_sent_at` (`TIMESTAMPTZ nullable`), `donor_email_snapshot`, `voided_at` (`TIMESTAMPTZ nullable`), `void_reason` (`TEXT nullable`), `created_at` |
| `receipt_counters` | `financial_year` **PRIMARY KEY** (e.g., `'2026-27'`), `last_number` (`INT`) — locked with `UPDATE ... RETURNING` inside DB tx! |
| `refunds` | `id`, `payment_order_id` **FK**, `razorpay_refund_id` **UNIQUE**, `amount_paise`, `reason`, `status`, `initiated_by` (admin UID), `created_at` |

### C. Non-Negotiable Razorpay Payment & Booking Integrity Rules
1. **NEVER trust client amount or seva price:** `POST /api/payments/create-order` looks up `sevas.price_paise * quantity` from Postgres (or validates donation min/max `>= ₹10` / `<= ₹10,00,000` server-side).
2. **Self-healing atomic slot hold (NO cron dependency!):** Inside a Postgres transaction (`SELECT ... FOR UPDATE` on `seva_slots`), compute **live committed count** strictly from **`seva_bookings` where `status = 'confirmed' OR (status = 'pending_payment' AND hold_expires_at > NOW())`**. Expired unpaid holds **auto-release instantaneously** even if a cleanup cron never runs!
3. **Dual verification + FAST webhook (`< 5s`):**
   - Frontend callback hits `POST /api/payments/verify` → verifies HMAC-SHA256 `(order_id + "|" + payment_id)` using `RAZORPAY_KEY_SECRET`.
   - **Source of truth is `POST /api/webhooks/razorpay`:** **SKIP `Origin` check** (server-to-server call!), read **`const rawBody = await request.text()` FIRST** (NEVER call `request.json()` first or HMAC always fails!) → verify `X-Razorpay-Signature` with **`RAZORPAY_WEBHOOK_SECRET`** → insert `razorpay_event_id` (`ON CONFLICT DO NOTHING` = **100% idempotent!**) → call idempotent `confirmPaymentOrder()` (`SELECT ... FOR UPDATE`) → assign **IST Financial Year** sequential receipt (`April 1 → March 31`, e.g., **`SSB-2026-27-0001`** — filename/URL-safe hyphens!) → **return HTTP `200` immediately!**
   - **Resilient receipt email (`email_sent_at IS NULL` retry):** PDF generation/Resend email failures must **NEVER** make Razorpay webhook return `500` (which risks Razorpay disabling the webhook!). Log failure, leave `email_sent_at = NULL`, show a **"Resend receipt"** button in `/admin`, and retry cleanly.
4. **Never lose money on late payment:** If a webhook reports `'paid'` for a booking whose 15-min hold already expired (and slot is now full), **never throw it away** — record it as `'paid_needs_review'`, email the treasurer, and show a red alert badge in `/admin` for manual slot assignment or refund!
5. **PDF Receipt & Rupee (`₹`) Symbol Rule:** Use **`pdf-lib` + `@pdf-lib/fontkit`** (NOT `PDFKit`, which breaks in Next.js standalone tracing!) with **bundled `public/fonts/NotoSans-Regular.ttf` & `Bold.ttf`** so **`₹` (`U+20B9`) renders cleanly** (standard PDF Helvetica turns `₹` into blanks/garbage!).
6. **Private Receipt Download (Zero `signBlob` IAM trap!):** Stream small (~40 KB) PDFs through **`GET /api/receipts/[id]?token=<random-token>`** (verified against hashed token in DB or active `super_admin` `__session`) instead of GCS `getSignedUrl()` (which crashes unless `roles/iam.serviceAccountTokenCreator` is manually added!).
7. **PAN Encryption & Recovery:** Encrypt full PAN with **`AES-256-GCM`** (`PAN_ENCRYPTION_KEY` in Secret Manager) + store `pan_masked` (`XXXXX1234X`) for UI lists. **Include offline backup note for `PAN_ENCRYPTION_KEY`** in the trustee recovery pack (losing the key loses stored PANs!).
8. **Resend Domain Timing:** Resend only sends to external devotee emails **after** your custom domain `SPF`/`DKIM`/`DMARC` records are verified — start Resend domain verification on **Day 0/1**, NOT Day 9!
9. **Pre-compressed Images (`images: { unoptimized: true }`):** Because our client uploads already produce optimized `1600px` + `400px` WebP thumbnails directly to Firebase Storage (`us-central1`), enable `images: { unoptimized: true }` in `next.config.ts` to skip redundant App Hosting server-side image resizing CPU/billing.
10. **FCRA Guard:** Hardcode `currency: "INR"` and disable international cards/wallets inside Razorpay Dashboard unless `fcraApproved === true`.

**Role Matrix (Complete — Zero Gaps):**
- `content_editor`: Edit & publish `announcements`, `timings`, `facilities`, `events`, `projects`, `gallery`, `sevas` descriptions (NOT prices/bank details!), preview drafts, rollback own content sections.
- `super_admin` *(MFA required)*: Everything above **PLUS** `sevas` prices/capacities/blocking, `donations` & `seva_bookings` ledger/CSV export, refunds, receipt resend, `donationMode` / `bankDetails` / `upiQrUrl`, `enquiries` inbox, `administrators` (by email), `audit_logs` viewer, permanent media delete.

---

## 6. Exact Security, Storage & Accessibility Specs

### Security Headers (`next.config.ts`)
- `Content-Security-Policy` (allow `'self'`, Firebase Auth/Storage domains, **Razorpay Checkout script/frame `https://checkout.razorpay.com` & `https://api.razorpay.com`**, Google Fonts if used, optional Turnstile/Maps, block `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`).
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`.
- `X-Content-Type-Options: nosniff`.
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- `X-Frame-Options: DENY`.

### Auth & Cookie Contract (`src/lib/auth/session.ts`)
- Cookie: **`__session`**, `httpOnly: true`, `secure: process.env.NODE_ENV === "production"`, `sameSite: "lax"`, `path: "/"`, maxAge `8 hours`.
- `POST /api/session`: checks exact `APP_ORIGIN` allowlist (fails fast if unset in prod) → verifies Firebase ID token (`checkRevoked: true`, `auth_time <= 300s`) → verifies `administrators/{uid}.active === true` → creates session cookie.
- `DELETE /api/session`: checks `Origin` → verifies cookie → **calls `auth().revokeRefreshTokens(uid)`** → clears `__session`.
- Disabling/demoting an admin: updates PostgreSQL (`administrators`) + Custom Claims + **calls `auth().revokeRefreshTokens(uid)`**.
- Last-admin guard: runs inside a PostgreSQL **transaction** counting active `super_admin` rows (`SELECT ... FOR UPDATE`); refuses if count would drop below 1 (prevents concurrent two-admin lockout!).
- Firebase Web API key: restricted in Google Cloud Console by **exact HTTP referrers** (`https://<temple-domain>/*`, `http://localhost:3000/*`).
- **Receipt token leakage guard:** Set `Referrer-Policy: no-referrer` on `/thank-you` and `/api/receipts/[id]`, and `robots: { index: false, follow: false }` on `/thank-you`.
- **Webhook Origin exception:** `POST /api/webhooks/razorpay` intentionally skips `requireSameOrigin()` (server-to-server) and enforces raw-body `X-Razorpay-Signature` HMAC verification instead.

### Exact Environment Variables Contract (`src/lib/env.ts` validates at runtime)
| Variable | Where | Public/Secret | Purpose |
|---|---|---|---|
| `APP_ENV` | Env | Non-secret | `"development" \| "preview" \| "production"` (blocks `rzp_live_` outside prod!) |
| `APP_ORIGIN` | Env | Non-secret | Exact canonical HTTPS origin (fail fast in prod if missing!) |
| `DATABASE_URL` | Secret Manager | **Secret** | Neon **pooled** Postgres URL (`aws-ap-southeast-1`) |
| `FIREBASE_PROJECT_ID` / `FIREBASE_STORAGE_BUCKET` | Env | Non-secret | Firebase Auth + Storage (`us-central1` bucket) |
| `FIREBASE_WEB_API_KEY` / `AUTH_DOMAIN` / `APP_ID` | Env | Public web | Served via `/api/config` (referrer-restricted in GCP) |
| `RAZORPAY_KEY_ID` | Env | Public key | `rzp_test_...` (preview) / `rzp_live_...` (prod) |
| `RAZORPAY_KEY_SECRET` | Secret Manager | **Secret** | Server order creation + checkout HMAC check |
| `RAZORPAY_WEBHOOK_SECRET` | Secret Manager | **Secret** | Raw-body `X-Razorpay-Signature` verification |
| `PAN_ENCRYPTION_KEY` | Secret Manager | **Secret** | 32-byte key for `AES-256-GCM` donor PAN encryption (**backup offline!**) |
| `RESEND_API_KEY` / `EMAIL_FROM` | Secret Manager / Env | **Secret** / Non-secret | Verified domain sender for receipts + enquiry alerts |
| `READY_CHECK_TOKEN` | Secret Manager | **Secret** | Protects `/api/ready` (`SELECT 1`) from bot CU-hour drain |
| `BACKUP_ENCRYPTION_KEY` | GitHub Secrets | **Secret** | Encrypts daily `pg_dump` before storing in private `backups/` |

### Firebase Storage Rules (`storage.rules`)
```text
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /published/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null
        && request.auth.token.active == true
        && (request.auth.token.role == 'super_admin' || request.auth.token.role == 'content_editor')
        && (
          request.resource == null // allow authenticated delete from admin flow
          || (
            request.resource.size < 5 * 1024 * 1024
            && request.resource.contentType in ['image/jpeg', 'image/png', 'image/webp']
          )
        );
    }
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```
*(No SVGs allowed — prevents stored XSS via SVG! Client creates `1600px` WebP + `400px` WebP thumb with immutable filename `published/<folder>/<uuid>-full.webp` and `-thumb.webp` + `cacheControl: "public, max-age=31536000, immutable"`.)*

### Verified WCAG 2.1 AA Palette (Fixing `saibabatemple` Contrast Failures)
- Base font size: **`16px`** (minimum line-height `1.6`).
- Primary text (`#2B1F18`) on paper (`#FFFDF8`) → **> 13:1** ✅
- Secondary/muted text: **darken from `#776B60` → `#5E5146`** on `#F9F3E8` → **> 6.5:1** ✅
- Gold/accent small labels: **darken from `#B98D4A` → `#855D23`** on `#FFFDF8` → **> 5.4:1** ✅
- Notes/captions: **darken from `#8F775E` → `#63503D`** on `#F9F3E8` → **> 6.2:1** ✅
- Tap targets: `min-height: 44px; min-width: 44px`.
- Keyboard/screen-reader: Skip-to-content link, modal **focus trap + focus restoration**, mobile nav `Escape` + outside-click + scroll-lock, `aria-live="polite"` with distinct green/red status styling, `prefers-reduced-motion: reduce`.
- Portrait deity framing: `object-fit: cover; object-position: top center` (with admin override toggle `"top"` / `"center"`).

---

## 6B. Complete SEO Architecture (First-Class Requirement — Not an Afterthought!)

For a local temple website, **SEO + Local Search + WhatsApp previews** are how devotees actually discover timings, directions, and festivals. Every piece below is built into **Phase 3 & Phase 5** and verified before launch.

### A. Technical SEO Foundation
- **Real server-rendered HTML** (cached + `revalidateTag`), never client-only empty shells.
- **`metadataBase` + unique canonical URL** on every public route (`https://www.<temple-domain>/...`).
- **Title template (`app/layout.tsx`):** `%s | <Temple Name>, <City>` (keeps titles concise, ~50–60 chars).
- **Unique meta description** per route (~140–160 chars, action-focused for devotees).
- **Dynamic `app/sitemap.ts`:** Lists all static public routes + **every published `/events/[slug]` AND `/sevas/[slug]`** with real `lastModified` timestamps; tagged so publishing refreshes `/sitemap.xml` automatically!
- **Dynamic `app/robots.ts`:** Allows public routes, disallows `/admin`, `/admin/*`, `/api/*`, `/thank-you`, points to `Sitemap: https://<domain>/sitemap.xml`.
- **Clean URLs & HTTP status discipline:** `301` redirect `http://` → `https://`, `www` ↔ apex, and `previousSlugs[]` → new event slug. Return true HTTP `404` for missing events (never soft-404s!).
- **Strict `noindex` on non-public pages:**
  - `/admin` and `/admin/login`: `robots: { index: false, follow: false }`
  - Preview/PR deployments (`apphosting` preview URLs): set `X-Robots-Tag: noindex, nofollow` when `APP_ENV !== "production"`
  - Old duplicate preview site (e.g., `saibabatemple.netlify.app`): take down, `301`-redirect, or `noindex` on cutover!
- **Semantic HTML:** Strictly **one `<h1>` per page**, logical `<h2>` → `<h3>`, proper `<nav>`, `<main>`, `<article>`, `<footer>`, `lang="en-IN"`.

### B. Structured Data (JSON-LD — Validated with Google Rich Results Test)
Generated dynamically from **live PostgreSQL data** (`site_settings`, `timings`, `events`, `sevas`):
1. **`HinduTemple`** *(or `PlaceOfWorship` — confirm with trust on Day 0)* on `/` and `/contact`:
   - `@type: "HinduTemple"`, `name`, `alternateName`, `description`, `url`, `image` (official hero photo), `telephone`, `isAccessibleForFree: true`, `hasMap` (`mapUrl`), `sameAs` (`socialLinks[]` / YouTube),
   - `address`: `PostalAddress` (`streetAddress`, `addressLocality`, `addressRegion`, `postalCode`, `addressCountry: "IN"`),
   - `geo`: `GeoCoordinates` (`latitude`, `longitude`),
   - `openingHoursSpecification`: dynamically built from `timings/current` (`opensAt`, `closesAt`, all days).
2. **`Event`** on every `/events/[slug]` page:
   - `name`, `description`, `startDate` & `endDate` **with explicit `+05:30` IST offset**, `eventStatus`, `eventAttendanceMode: OfflineEventAttendanceMode`, `location` (`Place` with full `PostalAddress`), `image`, `organizer` (`HinduTemple`).
3. **`BreadcrumbList`** on all inner pages (`/about`, `/timings`, `/events/[slug]`, etc.).
4. **Optional `FAQPage`** on `/timings` or `/facilities` (e.g., darshan hours, parking, wheelchair access, prasadam, 80G donations — strictly matching visible page content).

### C. Social & WhatsApp Sharing Metadata (Crucial in India)
- **`app/opengraph-image.tsx`** (or curated static **1200×630** JPG/PNG under 300 KB): shrine photo + temple name + locality/city so every **WhatsApp share** renders a crisp trust-building card!
- **`openGraph` + `twitter` (`summary_large_image`)** on every page (and **dynamic event photo/title/date** on `/events/[slug]`!).
- **`app/icon.png`, `app/apple-icon.png`, `app/manifest.ts`**, `themeColor` matching temple maroon/gold brand.

### D. Page-by-Page SEO & Search Intent Map

| Route | Title Template | Primary Search Intent |
|---|---|---|
| `/` | `<Temple Name>, <Locality>, <City> — Official Website` | Brand name, location, quick timings & donations |
| `/about` | `About & History — <Temple Name>, <City>` | Temple history, significance, deity traditions |
| `/timings` | `Darshan & Aarti Timings — <Temple Name>, <City>` | Daily aarti hours, Kakad/Madhyan/Dhoop/Shej, special closures |
| `/facilities` | `Devotee Facilities & Senior Assistance` | Parking, wheelchair, dress code, prasadam, footwear |
| `/sevas` | `Sevas & Religious Activities` | Available poojas, abhisheka, annadan seva |
| `/events` | `Upcoming Events & Festivals` | Thursday bhajan, Guru Purnima, Maha Shivratri, Ram Navami |
| `/events/[slug]` | `<Event Name> (<Date>) — <Temple Name>` | Specific festival schedule & venue |
| `/projects` | `Ongoing & Upcoming Temple Projects` | Development initiatives & trust transparency |
| `/donations` | `Official Online Donations` | Safe official donation page (anti-scam!) + 80G info |
| `/gallery` | `Photo Gallery — <Temple Name>` | Shrine, festivals, community service photos |
| `/contact` | `Contact, Address & Directions` | Map, phone, WhatsApp, email, Trust Reg. No. |

### E. Local SEO (How Local Devotees Actually Find the Temple)
- **Strict NAP Consistency** (Name, Address, Phone) **identical character-for-character** across: Footer, `/contact`, JSON-LD, and **Google Business Profile**.
- **Google Business Profile (GBP):** Claim/verify under the **trust's master Google account**, primary category **`Hindu temple`**, verified daily + festival special hours, real high-res shrine/entrance/parking photos, official website link, and post updates before major festivals.
- **Natural local context:** Mention locality, landmark, city, and PIN code naturally in copy (zero keyword stuffing).

### F. Image SEO & Core Web Vitals Targets
- **Descriptive `alt` text** required for every photo (admin UI warns against generic `"IMG_..."` / `"WhatsApp Image..."` filenames!).
- Compressed WebP (`1600px` full + `400px` thumb), explicit `width`/`height`, `loading="lazy"` below fold, hero `<link rel="preload">` / `priority`.
- **Targets on Mobile Lighthouse (Slow 4G):** **Performance ≥ 85–90, SEO = 100, Accessibility ≥ 95**, **LCP < 2.5s**, **CLS < 0.1**, **INP < 200ms**.

### G. Dynamic Admin-to-SEO Automation & Post-Launch Verification
- Every admin publish calls `revalidateTag()` so **SSR HTML, `<title>`, meta description, `openingHoursSpecification`, `Event` JSON-LD, and `/sitemap.xml` all update automatically with zero developer action**.
- **Launch Verification Checklist:**
  - [ ] Run **Google Rich Results Test** & **Schema Markup Validator** on `/` and 1 `/events/[slug]`.
  - [ ] Paste live URL into **WhatsApp** to verify preview title, description, and 1200×630 image.
  - [ ] Verify `/sitemap.xml` and `/robots.txt` return `200` with correct absolute URLs; verify `/admin` returns `noindex`.
  - [ ] Submit sitemap in **Google Search Console** (verified under **trust master Google account as Owner!**) and inspect homepage indexing.
  - [ ] Check **Week 1 & Week 4 post-launch** in Search Console for crawl errors, mobile usability, or Core Web Vitals warnings.

---

## 6C. Cross-Flow Integration Matrix & Downstream Failure Handling

Every flow below was traced end-to-end across **UI → Server → Auth → Postgres → Storage → Razorpay → Resend → SEO → CA/Trustees** to catch race conditions, partial failures, and hidden coupling **before** writing code.

| # | Cross-Flow Interaction | Hidden Trap Caught | Locked Downstream Fix |
|---|---|---|---|
| 1 | **Client Auth ↔ Direct Firebase Storage Upload** | If client runs `signOut(clientAuth)` immediately after `POST /api/session`, `storage.rules` sees `request.auth == null` and **rejects every photo upload!** | Keep Firebase client auth in **`browserSessionPersistence`** on `/admin` (cleared on tab close) strictly for Storage SDK uploads; `__session` cookie remains sole auth gate for Server Actions/APIs. On Sign Out, clear **both** + call `revokeRefreshTokens(uid)`. |
| 2 | **Razorpay Callback ↔ Webhook Race** | Browser `verify` callback AND Razorpay `webhook` can hit the server at the exact same millisecond → risk of duplicate receipt numbers or **2 duplicate emails**. | Both invoke ONE idempotent `confirmPaymentOrder()` inside `SELECT ... FROM payment_orders ... FOR UPDATE`. Email uses atomic claim (`email_claimed_at IS NULL`) so **only one** worker ever sends it. Handle ONLY `payment.captured` / `order.paid`; never let an earlier `payment.failed` overwrite a `'paid'` order. |
| 3 | **Seva Booking ↔ Price Change / Slot Block / Late Payment** | (a) Price edited mid-checkout; (b) Admin blocks a slot with confirmed devotees; (c) Slow UPI clears after 15-min hold expired; (d) Priest needs tomorrow's Sankalpa list. | (a) `amount_paise` is snapshotted in `payment_orders` at order creation. (b) Blocking warns if `confirmed > 0` (never hides devotees!). (c) Late payment becomes **`paid_needs_review`** + treasurer email + red badge in `/admin`. (d) Add **printable Daily Seva Roster** (`date → seva → devotee/gotra/nakshatra/qty/paid`)! |
| 4 | **Refunds ↔ Receipts ↔ Slot Capacity ↔ CA Audit** | Deleting a refunded receipt breaks the continuous 80G sequence; premature slot release on pending refund causes oversell. | Call Razorpay Refund API with `idempotency_key`; **only on `refund.processed` webhook** mark booking `'refunded'` (frees slot), **mark receipt `voided_at` (NEVER delete/reuse `receipt_number`!)**, email Refund Note PDF, show Gross / Refunded / Net in CSV. |
| 5 | **Admin Mistypes Email ↔ Receipt Delivery** | Payment succeeds, Resend bounces `ravi@gmial.com` — devotee thinks money vanished. | Show **Receipt # + instant PDF Download button right on `/thank-you`** (via hashed token link!) — never rely solely on email. Allow `super_admin` to fix typo email + click **Resend Receipt**. |
| 6 | **Image Upload ↔ Abandoned Tab / Replacement** | Admin uploads WebP directly to Storage, closes tab before saving → orphan file forever. Replacing image deletes old file before DB update → broken `<img>`. | Track uploads as `draft` until referenced; clean unreferenced drafts > 24h. On replace, save new UUID → commit DB → revalidate cache → **then** delete old Storage blobs. |
| 7 | **Admin Publish / Rollback ↔ SEO & Sitemap** | `sitemap.ts` stays stale if not tagged; event title change breaks shared links; rollback references a permanently deleted photo. | Tag `sitemap.ts` with `events`/`sevas` cache tags; push old slug to `previous_slugs_json` (`301` redirect); verify referenced image exists before completing rollback (warn admin if missing). |
| 8 | **Admin Role Update ↔ Firebase Claims ↔ Active Session** | Updating Firebase Custom Claims before DB fails leaves Auth & Postgres out of sync. | Write **Postgres FIRST** (source of truth inside tx + `audit_logs`) → then sync Custom Claims (retryable) → on disable/demote, call `revokeRefreshTokens(uid)`. `requireAdmin()` always verifies Postgres `active = true`. |
| 9 | **Contact Form ↔ Resend Outage ↔ DPDP Retention** | Resend downtime crashes form (`500`) losing devotee's enquiry; deleting donor data breaks tax law. | Commit `enquiries` row **first**; Resend failure only leaves `alert_sent_at = NULL` (still returns `201`!). `/privacy` clearly states enquiries can be deleted on request, while **donation/80G records are retained per statutory tax law (6–8 FYs)**. |
| 10 | **Env Separation ↔ Test/Live Keys & Backups** | Preview deploy points at live Razorpay; restoring `pg_dump` fails because `PAN_ENCRYPTION_KEY` or Storage files are missing. | Hard-crash on boot if `APP_ENV !== "production"` sees `rzp_live_`; inject `X-Robots-Tag: noindex` on previews. Encrypt daily `pg_dump` outside `published/`; offline recovery pack stores `PAN_ENCRYPTION_KEY` + original photos alongside backups! |
| 11 | **Monthly Bank Reconciliation (Gross vs. Net)** | Treasurer expects `/admin` CSV total to match bank credit exactly and panics over ~2% difference. | Document & display **Gross − Razorpay Fee/GST = Net Settlement** (T+2/T+3 working days) in the treasurer guide and CSV export header. |

---

## 7. Phased Build & Verification Plan (Gate-Driven — Updated for Full Payments & Booking!)

> [!WARNING]
> **Honest 10-Day Timeline Reality Check:** Adding **Online Seva Booking + Custom Razorpay Orders/Webhooks + Sequential PDF Receipts + Resend Emails + Admin Financial Ledger/CSV** turns this from a simple CMS into a **transactional financial web app**.
> - **Recommended realistic timeline:** **14–18 working days** for relaxed production polish.
> - **How we CAN attempt 10 days:** Execute **strictly** in the order below, build/test against **Razorpay Test Mode** on Day 4, defer non-critical extras (fancy UI animations, drag-drop gallery reorder, `projects` updates sub-UI, FAQ schema), and **never cut** payment signature verification, webhook idempotency, slot locking, sequential receipts, legal pages, backups, or QA!

| Phase | Days | What We Build | Mandatory Verification Gate |
|---|---|---|---|
| **0 — External Prep** | Before Day 1 | Collect `<TBD — Day 0>` inputs; create trust-owned **Google/Firebase** (Blaze + alerts ₹250/₹500/₹1,000), **Neon Postgres** (`aws-ap-southeast-1`), **Resend** (verify domain `SPF`/`DKIM`/`DMARC`), **Razorpay**, **Domain Registrar**, **GitHub repo**, backup DNS/MX, submit **Razorpay KYC** (FCRA/80G confirmed). | All 6 trust-owned accounts confirmed; KYC submitted; official photos, timings, seva prices & slot capacities received. |
| **1 — Foundation & Schema** | Day 1 | Scaffold Next.js 16 + TS strict + Tailwind + `shadcn/ui` + `.nvmrc` + ESLint + CI + `env.ts` + `date.ts` (IST) + `sanitize.ts` + Drizzle schema + first SQL migration on **Neon** + `apphosting.yaml` + `storage.rules` (`us-central1`) + `error.tsx`/`not-found.tsx`/`loading.tsx`. | CI passes; `drizzle-kit migrate` succeeds on Neon; live App Hosting URL loads; billing alerts set. |
| **2 — Auth & Upload Slice** | Day 2 | Firebase Auth (`__session` cookie + `proxy.ts` + `requireAdmin()` + `revokeRefreshTokens()` + MFA docs + `bootstrap-admin.mjs`) + direct client WebP uploader (`1600px` + `400px` thumb) + 1 CMS vertical slice (`events` + rollback + `revalidateTag`). | Integration tests pass (login, `403` wrong origin, `401` unauth, SVG blocked, publish/rollback, logout revokes token, disabled admin blocked); verified live on App Hosting. |
| **3 — Public Site & Core SEO** | Day 3 | WCAG AA design system, Header/Footer/StickyMobileBar, Homepage, `/about`, `/timings` (printable + timed overrides), `/facilities`, `/events`, `/events/[slug]` (`301` redirect), `/projects`, `/gallery` (top-cropped lightbox + focus trap), `/contact`, `/privacy`, `/terms`, `/refund-policy`. | Mobile `375px` + desktop clean; contrast verified; zero placeholder text; no portrait deity head-crop. |
| **4 — Razorpay Engine & Seva Booking** | Days 4–5 | **`POST /api/payments/create-order`** (server-calculated amount + self-healing 15-min `seva_slots` hold), **`/sevas` + `/sevas/[slug]`** booking flow, **`/donations`** flow (+ Bank/UPI fallback toggle + anti-scam notice), **`/thank-you`** (`no-referrer`), **`POST /api/payments/verify`** (HMAC-SHA256), **`POST /api/webhooks/razorpay`** (NO Origin check, raw-body HMAC, idempotent `razorpay_event_id`, `paid_needs_review` safety net), `refund.processed` handling. | **Razorpay Test Mode suite passes:** successful donation, successful seva booking, failed/cancelled payment, **concurrent last-slot booking (no oversell!)**, **simultaneous callback + webhook race (1 receipt, 1 email!)**, **`payment.failed` does not overwrite `'paid'`**, duplicate webhook replay, wrong signature rejected (`400`). |
| **5 — Receipts, Emails & Admin CMS** | Days 6–7 | **Sequential `receipt_counters`** (`SSB-2026-27-0001`, IST FY), **`pdf-lib` + `NotoSans` (`₹`)** PDF generator (80G conditional!), private Storage `receipts/` + **token-streamed `/api/receipts/[id]` (zero `signBlob`!)**, **Resend** confirmation/refund emails (`email_claimed_at` lock); **modular `/admin` tabs** (CMS + rollback + gallery delete + **printable Daily Seva Roster** + **Bookings & Donations Ledger + CSV export + refund trigger + resend receipt** + Enquiries + Email-based Admins + Audit Logs). | Test receipt PDF renders `₹` cleanly in App Hosting runtime (`public/fonts/` verified!), arrives in real email inbox (not spam!), CSV opens cleanly in Excel showing Gross/Refunded/Net matching Razorpay Test Dashboard. |
| **6 — Complete SEO & Security Hardening** | Day 8 | `sitemap.ts` (events + sevas), `robots.ts`, `opengraph-image.tsx` (1200×630), `icon`/`apple-icon`/`manifest`, `HinduTemple` + `Event` + `BreadcrumbList` JSON-LD (`+05:30` IST), `/admin` `noindex`, CSP/HSTS/Permissions-Policy (allow Razorpay checkout script/frame cleanly!), Contact IP-hash rate limit + honeypot. | Google Rich Results Test green; **CSP tested with real Razorpay Checkout modal (zero blocked scripts!)**; WhatsApp preview verified. |
| **7 — Deep QA, Backup & Cutover** | Day 9 | Playwright E2E + **WhatsApp in-app browser + real Android 4G** check; automated daily **`pg_dump` GitHub Action + 1 actually tested DB restore**; uptime alert to human email/SMS; lower DNS TTL → attach custom domain (preserve ALL `MX`/`SPF`/`DKIM`/`DMARC`!) → decommission/`301` old preview URL → switch Razorpay to **LIVE keys** (if KYC approved) + test **₹1/₹10 real settlement**! | Live domain HTTPS valid; email works; live ₹1/₹10 payment settles + receipt PDF emailed + CSV matches; **1 tested DB restore verified**. |
| **8 — Training & Handover** | Day 10 | Create **2 trustee `super_admin` accounts (MFA ON)**, live training (CMS edits, block a slot, view booking/donation ledger, export CSV for CA, handle refund/pending payment, rollback edit), hand over 2-page Runbook + offline DB/photo backup + renewal calendar + Form 10BD reminder, remove dev access & rotate secrets. | Trustees operate independently; zero dev credentials active; Razorpay live dashboard confirmed by treasurer. |

---

## 8. Post-Handover Runbook (What We Will Hand Over to Trustees)

A plain-English **2-page PDF** covering:
1. **Master Account Map** (**Google/Firebase**, **Neon**, **Resend**, **Razorpay**, **Domain Registrar**, **GitHub** — *NO passwords in Git!*) + card/domain renewal dates + offline location of **`PAN_ENCRYPTION_KEY`** & **`BACKUP_ENCRYPTION_KEY`**.
2. **How to handle the 7 real emergencies:**
   - Site down / billing card declined
   - Admin forgot password or lost MFA phone *(second Super Admin recovery)*
   - Wrong timing or typo published *(1-click Rollback in `/admin`)*
   - Spam flood in enquiries *(rate limit active; delete spam rows)*
   - Devotee paid on Razorpay but shows pending *(share Transaction ID with Razorpay dashboard, never ask OTP)*
   - Suspicious login or ex-trustee leaving *(disable in `/admin` → auto-revokes session + remove from Firebase/Razorpay/Domain)*
   - Restoring from daily `pg_dump` backup / offline copy
3. **Annual Reminders:** **Form 10BD** filing (CA/accounts), **annual ex-trustee access review**, **domain/card renewal check**, **offline backup copy update**.
4. **Clear Maintenance Boundary:** Explicit agreement on who handles Next.js/Node/dependency security patches and outages after launch.

### 8.1 Developer Sandbox vs. Trust-Owned Production Account Handover Policy

> [!CAUTION]
> **Hard Rule:** You **MAY** build and test Stages 1–9 using the **developer's personal accounts strictly as a Dev/Sandbox environment**. You must **NEVER** leave the live temple production website, live billing card, live domain, or **live Razorpay KYC** under a developer's personal account.

Because every database schema, security rule, CORS rule, env config, and admin bootstrap script is **version-controlled and repeatable**, the cleanest handover strategy is:
- **Stages 1–9 (Dev / Testing):** Build & verify inside developer sandbox accounts (zero risk of polluting live data with test bookings, test donations, or test photos).
- **Stage 10 (Live Production Cutover):** Spin up **fresh, clean production accounts directly under the Temple Trust's master email (2FA ON)** — takes ~20 minutes total because everything is scripted (`drizzle-kit migrate`, `firebase deploy --only storage`, `storage.cors.json`, `apphosting.yaml`, `scripts/bootstrap-admin.mjs`).

| Account | Build on Dev Account Now? | Exact Handover Method (Stage 10) | Gotchas & Warnings |
|---|---|---|---|
| **GitHub** | **Yes** (`chinmayir30` private repo during dev) | `Settings → General → Transfer ownership` to the **trust's GitHub org/account** | Transferring breaks **Firebase App Hosting**'s GitHub app link → reconnect/recreate the App Hosting backend immediately after transfer (5 min). Remove dev collaborators after handover. |
| **Firebase / Google Cloud** | **Yes** (Dev project for Stages 1–9) | **Recommended:** Create a **fresh Prod project** under the trust's Google account (Blaze + trust billing card + budget alerts ₹250/₹500/₹1,000), deploy `storage.rules` + `storage.cors.json`, connect App Hosting (`asia-southeast1`), run `bootstrap-admin.mjs` for 2 trustees. *(Alternative: transfer IAM Owner + switch Cloud Billing Account to trust's card, then remove dev IAM.)* | Fresh Prod guarantees zero leftover test Auth users, test photos, or mixed billing history. **Never** leave a personal credit card attached. |
| **Neon PostgreSQL** | **Yes** (Dev DB for Stages 2–9) | Create a **fresh Prod project** (`aws-ap-southeast-1` Singapore) under the trust's email, run `drizzle-kit migrate` + opt-in seed (real approved content only), put new pooled `DATABASE_URL` into **Secret Manager**. | Never copy dev test donations/bookings/receipt counters into prod! Keep prod receipt sequence starting cleanly at `SSB-2026-27-0001`. |
| **Resend** | **Yes** (Dev account for testing) | Create **Prod Resend account** under the trust's email; **verify the temple's real domain DNS (`SPF`/`DKIM`/`DMARC`) directly on the trust's Resend account** (do not verify the real domain on a personal dev account first!). | Put the new prod `RESEND_API_KEY` into Secret Manager and verify 1 real inbox delivery (not spam!). |
| **Razorpay** | **Test Mode ONLY (`rzp_test_*`)** | **NON-TRANSFERABLE FOR LIVE KYC!** Live Razorpay KYC *must* be submitted strictly under the **Temple Trust's PAN, Trust Deed, 12A/80G certificates, cancelled cheque, and board resolution**. | **NEVER** submit live KYC under a developer's personal PAN or bank account. App's `env.ts` hard-crashes if `rzp_live_*` is ever set outside `APP_ENV=production`. |
| **Domain Registrar** | **No** (Keep under trust!) | Keep the domain owned inside the **temple trust's own registrar account**; request temporary DNS edit access only for Stage 10 cutover (export/backup all existing `A`/`CNAME`/`MX`/`SPF`/`DKIM`/`DMARC` records first!). | Never buy or hold a client's primary domain inside a personal registrar account if avoidable. |

**Offboarding & Secret Rotation Checklist (Final Step of Stage 10):**
- [ ] Confirm **trust billing card** is primary on Google Cloud (and dev card removed, if ever used).
- [ ] Confirm **2 independent trustee `super_admin` accounts (MFA ON)** can log in, edit content, view ledger, and manage admins independently.
- [ ] Remove developer accounts from: `/admin`, Firebase Auth/IAM, GitHub repo, Neon org, Resend team, Razorpay users, Google Search Console, Google Business Profile, and Domain Registrar.
- [ ] Rotate any secrets that existed on developer machines during build (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `READY_CHECK_TOKEN`, Neon DB password; **note:** only rotate `PAN_ENCRYPTION_KEY` via a re-encryption script, never discard the key holding live encrypted PANs!).
- [ ] Deliver encrypted offline backup copy (DB dump, original high-res photos, DNS backup sheet, key locations).

---

## Immediate Next Step
Confirm the **`<TBD — Day 0>`** items (or tell me to use sensible temporary config placeholders for local dev only) and confirm whether to:
1. **Scaffold fresh** using this exact layout inside `c:\Users\User\Downloads\TEMPLE\`, **OR**
2. **Upgrade `bhavyasj05/saibabatemple`** in-place inside `c:\Users\User\Downloads\TEMPLE\` to match this blueprint.

Once you confirm, I will start **Phase 1** cleanly and verify every single gate step by step.

---

## 9. Stage-by-Stage Working Agreement (Mandatory Hand-Off Protocol)

We will **NOT** build the entire project at once. We build **one stage at a time**, and at the end of **every single stage**, I will **STOP and wait for your confirmation** before starting the next stage.

Every stage report will include:
1. **What Was Built & Stack Used** — exact tools, libraries, files created/edited, and *why* each was chosen (no black boxes).
2. **Exact Step-by-Step Creation Guide** — every command run and every manual dashboard step (Neon, Firebase, Resend, Razorpay, DNS, GitHub) so you understand and own it completely.
3. **What I Tested (Real Results)** — actual command outputs, automated checks, and negative/edge-case tests (never claimed without running!).
4. **How YOU Can Test It Yourself** — exact step-by-step checks (UI clicks, DB queries, browser DevTools, curl/API tests, security checks) and what PASS vs. FAIL looks like.
5. **Known Remaining Items** — anything deferred to a later stage, explicitly flagged.

### Ordered Stages (One Tested at a Time)
1. **Stage 1 — Project Scaffold & Foundation** (`Next.js 16`, `TS strict`, `Tailwind v4`, `shadcn/ui`, `.nvmrc`, `ESLint`, `env.ts`, `date.ts` IST, `sanitize.ts`, error pages, CI workflow, `/api/health`)
2. **Stage 2 — Database & ORM** (`Neon PostgreSQL` `aws-ap-southeast-1`, `Drizzle ORM` + `pg` Pool, full schema + migration, seed script, `/api/ready`)
3. **Stage 3 — Auth & Security Layer** (`Firebase Auth`, `__session` cookie, `proxy.ts`, `requireAdmin()`, `revokeRefreshTokens()`, `bootstrap-admin.mjs`, `CSP`/`HSTS`, `Origin` check, last-admin lock)
4. **Stage 4 — Image Storage & Upload Pipeline** (`Firebase Storage` `us-central1`, `storage.rules`, client WebP `1600px` + `400px` compression, `browserSessionPersistence`, draft tracking, orphan cleanup)
5. **Stage 5 — Public Website & Design System** (WCAG AA palette, Header/Footer/StickyMobileBar, all public routes, portrait-safe gallery lightbox, print timings, `/privacy`, `/terms`, `/refund-policy`)
6. **Stage 6 — Admin CMS & Revision Rollback** (Modular section tabs, preview, optimistic locking `409`, `content_revisions` 1-click rollback, `revalidateTag`, Email-based admin UI, Audit Logs)
7. **Stage 7 — Online Seva Booking & Razorpay Engine** (`create-order`, self-healing 15-min slot hold, Checkout, `verify`, raw-body idempotent `webhooks/razorpay`, `paid_needs_review`, refunds, Bank/UPI fallback, printable Daily Seva Roster)
8. **Stage 8 — PDF Receipts, Resend Email & Financial Ledger** (`pdf-lib` + `NotoSans` `₹`, `receipt_counters` `SSB-2026-27-0001`, `/api/receipts/[id]`, `/thank-you`, `Resend` `SPF`/`DKIM`/`DMARC`, enquiry form + alerts, Ledger + CSV Gross/Refunded/Net)
9. **Stage 9 — Complete SEO, Local & Performance** (`metadataBase`, canonicals, `sitemap.ts`, `robots.ts`, `opengraph-image`, icons/manifest, `HinduTemple` + `Event` + `BreadcrumbList` JSON-LD, Rich Results, WhatsApp preview, Lighthouse mobile)
10. **Stage 10 — Hosting, Backups, Cutover & Trustee Handover** (`Firebase App Hosting`, daily encrypted `pg_dump` + tested restore, uptime alerts, billing alerts, domain/DNS cutover, old preview takedown, live ₹1 test, 2 trustee Super Admins, Runbook, offboarding)
