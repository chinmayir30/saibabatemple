# Implementation Plan — Shiva Sai Baba Temple (Stage-by-Stage Production Build)

## Goal Description
Build the production-grade **Shiva Sai Baba Temple** website end-to-end — public temple information, WCAG AA mobile-first UX, modular admin CMS with rollback, **online seva slot booking**, **custom Razorpay donations & payments (orders, raw-body webhooks, idempotency, refunds, sequential IST financial-year PDF receipts)**, **Resend transactional emails**, **complete SEO & Local Search**, **Firebase App Hosting** deployment, encrypted automated backups, and clean **trustee handover**.

This plan is built strictly for **stage-gated execution**:
- Reference spec: [END_TO_END_PRODUCTION_BLUEPRINT.md](file:///C:/Users/User/.gemini/antigravity/brain/54fcbe93-b33f-4f97-83b8-6078d5e3ccc4/END_TO_END_PRODUCTION_BLUEPRINT.md)
- Working rules & Git workflow: [AGENTS.md](file:///c:/Users/User/Downloads/TEMPLE/AGENTS.md)
- Hand-off format & layer checks: [STAGE_HANDOFF_PROTOCOL.md](file:///c:/Users/User/Downloads/TEMPLE/docs/STAGE_HANDOFF_PROTOCOL.md)
- **One stage = one Git branch → build → real automated + negative tests → 5-part hand-off → STOP for your manual verification & approval → PR & Squash-merge to `main`.**

### Stage Dependency Flow

```mermaid
flowchart LR
    S0["Stage 0: External Prep & Inputs"] --> S1["Stage 1: Scaffold & Foundation"]
    S1 --> S2["Stage 2: Neon Postgres + Drizzle"]
    S2 --> S3["Stage 3: Firebase Auth + Security"]
    S3 --> S4["Stage 4: Firebase Storage + WebP"]
    S4 --> S5["Stage 5: Public Site & Legal Pages"]
    S5 --> S6["Stage 6: Admin CMS + Rollback"]
    S6 --> S7["Stage 7: Seva Booking + Razorpay"]
    S7 --> S8["Stage 8: PDF Receipts + Resend + Ledger"]
    S8 --> S9["Stage 9: Complete SEO + Lighthouse"]
    S9 --> S10["Stage 10: Hosting, Backups & Handover"]
```

---

## User Review Required

> [!IMPORTANT]
> **Workspace Current State (Verified):**
> - `c:\Users\User\Downloads\TEMPLE` is **not a Git repository yet** (`fatal: not a git repository`). Stage 1 will run `git init` and keep `AGENTS.md`, `docs/`, `.agents/`, and `Temple_Project_Overview.pdf` intact (or ignore the PDF if you prefer it out of Git).
> - Local machine runs **Node `v26.12.1` / npm `11.20.0`** on **Windows PowerShell 5.1**, while production targets **Node `22 LTS`**. Stage 1 pins `.nvmrc` + `engines.node` and flags any local/prod differences honestly.

> [!WARNING]
> **External Timeline Dependencies (Must Run in Parallel Starting Stage 0):**
> Razorpay trust KYC (1–3+ working days if docs match, longer if mismatch), custom domain DNS access, **Resend** domain verification (`SPF`/`DKIM`/`DMARC`), and real temple content/photos control when **live** payments & email go out. Stages 1–9 can all be built and verified using **local/dev/test-mode credentials** (`rzp_test_...`) while external approvals complete.

> [!CAUTION]
> **Non-Negotiable Architecture Locks (Never Violate During Any Stage):**
> 1. Cookie name strictly **`__session`** (Firebase App Hosting strips all others).
> 2. **`pg` `Pool` (or WebSocket Pool)** for Drizzle — **NEVER `neon-http`** (no interactive `SELECT ... FOR UPDATE`).
> 3. **`browserSessionPersistence`** on `/admin` client Firebase Auth so direct Storage SDK uploads pass `storage.rules`; `__session` cookie gates all Server Actions/APIs; **`revokeRefreshTokens()`** on logout & admin disable.
> 4. **`POST /api/webhooks/razorpay`** MUST skip `Origin` check and verify raw-body (`request.text()`) HMAC-SHA256.
> 5. **`pdf-lib` + `@pdf-lib/fontkit` + `NotoSans` TTF** for `₹` symbol; stream private receipts via **`GET /api/receipts/[id]?token=...`** (no `signBlob` IAM trap!).
> 6. **Zero Docker / Express / Multer / server-side `Sharp`**; zero fake sample timings shown on production DB errors; **`Asia/Kolkata` (IST)** everywhere; FY receipts **`SSB-2026-27-0001`**.

---

## Open Questions

> [!IMPORTANT]
> Please answer these **6 quick questions** before approving the plan (if any aren't decided yet, say `"TBD"` and I'll keep explicit `<TBD — Day 0>` placeholders — never inventing fake facts!):
> 1. **App location:** Scaffold the Next.js 16 app **directly in `c:\Users\User\Downloads\TEMPLE\`** (root), or inside a subfolder like **`c:\Users\User\Downloads\TEMPLE\temple-web\`**? *(And should `Temple_Project_Overview.pdf` be gitignored or committed?)*
> 2. **GitHub repo:** Do you already have an empty trust/team GitHub repository URL ready for Stage 1, or should Stage 1 initialize Git locally only for now?
> 3. **Starting point:** Confirm **fresh clean scaffold** (recommended in blueprint — avoids `Sharp`/Docker/`__Host-` cookie debt) rather than copying `bhavyasj05/saibabatemple`?
> 4. **80G & FCRA status:** Is the temple trust **12A/80G registered** (so receipts need PAN/Address/80G wording), and confirm **NO FCRA** (so international cards stay disabled)?
> 5. **Temple identity (for SEO/JSON-LD):** Exact official name, locality/city/state/PIN/landmark, GPS `lat`/`lng`, official domain, and JSON-LD `@type` preference (**`HinduTemple`** vs **`PlaceOfWorship`**)?
> 6. **Footer credit & Bank/UPI fallback:** Should we omit or include a `"Designed by ..."` credit? Do you want **Bank/UPI QR fallback** enabled while Razorpay KYC is pending?

---

## Proposed Changes (10 Sequential, Independently Tested Stages)

Every stage below uses its own branch (`stage/01-foundation`, ..., `stage/10-hosting-handover`), stays strictly inside its scope fence, and ends with the **5-Part Stage Report + STOP gate** from [STAGE_HANDOFF_PROTOCOL.md](file:///c:/Users/User/Downloads/TEMPLE/docs/STAGE_HANDOFF_PROTOCOL.md).

---

### Stage 0 — External Prep & `<TBD — Day 0>` Collection *(Non-code, Parallel)*
**Owner:** User / Temple Trust (I guide with exact checklists when ready)
- **Account Separation Rule (see Blueprint Section 8.1):**
  - **For Stages 1–9 (Dev/Sandbox):** Developer personal accounts are **allowed** for building & testing (`GitHub`, dev `Firebase` project, dev `Neon` DB, dev `Resend`, **Razorpay Test Mode `rzp_test_*` ONLY!**).
  - **For Stage 10 (Live Production):** Create **clean, fresh production accounts** strictly under the **trust's master email (2FA ON)** — **NEVER** submit live Razorpay KYC under a personal PAN/bank, **NEVER** verify the real domain on a personal Resend account if avoidable, and **NEVER** buy the trust's domain under a personal registrar.

#### When You Actually Need Each Account *(No Rush!)*
| Account | Need It Today? | Exactly When We Need It | Current Status / Dev Action |
|---|---|---|---|
| **GitHub** | **Ready** | Now (push `stage/01-foundation`) | ✅ Logged in as `chinmayir30` (`gh@2.97.0`) — awaiting repo name/URL to create & push |
| **Neon** (`neon.tech`) | **Yes — next!** | **Stage 2** (database) | ⏳ Pending — sign up free, pick **`aws-ap-southeast-1` (Singapore)**, copy **pooled `DATABASE_URL`** into `.env.local` (never paste in chat!) |
| **Google / Firebase** | **Soon** | **Stage 3** (Auth) & **Stage 4** (Storage) | ⏳ Plugin & CLI (`firebase-tools@16.0.1`) installed; run `npx -y firebase-tools@latest login` when ready *(Blaze needed later for Storage/App Hosting)* |
| **Razorpay** (`razorpay.com`) | **Not yet** | **Stage 7** (code tests) / **Stage 10** (live money) | ⏳ Sign up for **Test Mode (`rzp_test_*`)** around Stage 7. **Live KYC** must be submitted by the **Temple Trust** in parallel! |
| **Resend** (`resend.com`) | **Not yet** | **Stage 8** (emails) | ⏳ Sign up free around Stage 8 (verify real temple domain DNS only on the **trust's** Resend account in Stage 10) |
| **Domain Registrar** | **Not yet** | **Stage 10** (custom domain go-live) | ⏳ Ask the temple trust whether they already own a domain and where it's registered (e.g., GoDaddy / Hostinger / Namecheap / BigRock / Cloudflare) |

- Prepare all **6 trust-owned production accounts** before/by Stage 10: **Google/Firebase** (Blaze + billing alerts ₹250/₹500/₹1,000), **Neon PostgreSQL** (`aws-ap-southeast-1` Singapore), **Resend** (verify real domain `SPF`/`DKIM`/`DMARC`), **Razorpay**, **Domain Registrar**, **GitHub**.
- Export/screenshot **ALL existing DNS records** (`A`, `AAAA`, `CNAME`, `MX`, `SPF`, `DKIM`, `DMARC`).
- Submit **Razorpay trust KYC** (Trust Deed, PAN, 12A/80G, cancelled cheque, board resolution — exact name matching!) and confirm **international cards disabled** unless FCRA-approved.
- Collect approved high-res temple photos, hero shrine photo, history, timings, seva prices/capacities, Trust Reg. No., Bank/UPI QR fallback, and 2 trustee contacts for `super_admin`.

---

### Stage 1 — Project Scaffold, Shared Core & CI (`branch: stage/01-foundation`)
**Goal:** Clean, typed, linted Next.js 16 foundation with strict env/date/sanitize/API helpers, error boundaries, shallow `/api/health`, and GitHub Actions CI — zero DB/Auth/Payments yet.

#### [NEW] Root & Config Files
- `.nvmrc` (`22`), `.gitignore` (ignores `.env*`, `!.env.example`, `.next`, `node_modules`, service keys), `.env.example` (all 12 documented variable names, zero real values)
- `package.json` (`engines.node: ">=22 <23"` or explicit compatibility note, scripts: `dev`, `build`, `start`, `typecheck`, `lint`, `test`, `test:e2e`)
- `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`), `eslint.config.mjs`, `postcss.config.mjs`, `next.config.ts` (`images: { unoptimized: true }`, baseline security headers: `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`)
- `apphosting.yaml` (initial skeleton: `minInstances: 0`, `maxInstances: 2`, `cpu: 1`, `memoryMiB: 512`)
- `.github/workflows/ci.yml` (runs `npm ci`, `typecheck`, `lint`, `test`, `build` on every PR and push to `main`)

#### [NEW] Core Shared Helpers (`src/lib/`) — *Single Canonical Source*
- `env.ts` — Zod-validated runtime env loader; **skips prod-only checks during `NEXT_PHASE === "phase-production-build"` so CI `next build` doesn't crash without runtime secrets**, then **hard-fails at runtime (`instrumentation.ts` / server entry) in `production` if `APP_ORIGIN` is missing**, and **hard-fails outside `production` if `RAZORPAY_KEY_ID` starts with `rzp_live_`**
- `date.ts` — explicit `Asia/Kolkata` (IST) formatters, ISO `+05:30` helper, IST expiry check, **Indian Financial Year (`FY 2026-27`, April 1 → March 31)** calculator
- `sanitize.ts` — phone digit sanitizer (`tel:` / `wa.me/`), Google Maps URL allowlist (`maps.google.com`, `www.google.com/maps*`, `google.com/maps*`, `maps.app.goo.gl`), safe HTTPS link helper
- `api-client.ts` — single `apiFetch<T>()` checking `content-type` (no crash on HTML `502`/`504`!), surfacing field-level Zod `issues`

#### [NEW] Error Boundaries, Skeleton & Liveness
- `src/app/layout.tsx`, `src/app/globals.css` (initial verified WCAG AA base tokens, `16px` body), `src/app/page.tsx` (minimal clean landing shell — NO fake temple timings!)
- `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/not-found.tsx`, `src/app/loading.tsx`
- `src/app/api/health/route.ts` (shallow `200 { status: "ok" }`, `Cache-Control: no-store`, zero DB calls, zero secrets)
- `tests/unit/foundation.test.mjs` (covers `env.ts` guards, `date.ts` IST + FY boundary Mar 31 / Apr 1, `sanitize.ts` XSS/URL rejections, `api-client.ts` HTML error handling)

**Stage 1 Gate:** `npm run typecheck; npm run lint; npm test; npm run build` pass; negative checks pass (missing `APP_ORIGIN` in prod throws; `rzp_live_` in preview throws; `javascript:` Maps URL rejected; Mar 31 vs Apr 1 FY boundary exact); `/api/health` returns `200`; `git status` & `git diff --stat` clean; PR review & approval.

#### Stage 1 Status Tracker — Done vs. Not Implemented *(updated 2026-12-22, branch `stage/01-foundation`)*

| Item | Status | Notes |
|---|---|---|
| Local Git (`main` + `stage/01-foundation`) & `.gitignore` | **✅ Done** | Merged via PR #1 (`c09fde8`); `.env*`, keys & PDF ignored |
| Next.js 16 + React 19 + TS strict + Tailwind v4 + Zod + ESLint | **✅ Done** | `next@16.5.3`, `zod@4.6.7`, `typescript@~5.9.3`, `eslint@9.39.5` (366 pkgs, 0 peer errors) |
| Config files (`.nvmrc`, `.env.example`, `tsconfig`, `next.config`, `apphosting.yaml`, `ci.yml`) | **✅ Done** | `images: { unoptimized: true }`, baseline security headers, CI workflow green on Node 22 |
| Core helpers (`env.ts`, `date.ts`, `sanitize.ts`, `api-client.ts`, `instrumentation.ts`) | **✅ Done** | IST + FY `SSB-2026-27-0001`, fail-fast `APP_ORIGIN`/`rzp_live_`, HTML 502-safe fetch |
| Error boundaries & `/api/health` (`error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx`) | **✅ Done** | Zero fake temple timings; shallow `/api/health` makes zero DB calls |
| Automated tests (`typecheck`, `lint`, `test`, `build`) + live smoke checks | **✅ Done** | 11/11 unit tests (`tests/unit/foundation.test.ts` via `tsx --test`), `/api/health` `200`, `/does-not-exist` `404`, negative boot guards pass |
| Plugins installed (`Firebase`, `GitHub`) | **✅ Done** | `firebase-tools@16.0.1` installed; `gh@2.97.0` logged in as `chinmayir30` |
| **GitHub remote repo created, `stage/01-foundation` pushed, PR #1 CI green & merged** | **✅ Done** | `https://github.com/chinmayir30/saibabatemple/pull/1` squash-merged (`c09fde8`), CI run `51076476823` passed in 23s |
| **Neon PostgreSQL account + pooled `DATABASE_URL` in `.env.local`** | **✅ Done** | Project `spring-sea-70661387` (`aws-ap-southeast-1`, PG `18.7`, Dev/Sandbox) connected in Stage 2 |
| **Firebase CLI sign-in (`npx -y firebase-tools@latest login`)** | **⚠️ Partial** | Logged in as `chinmayir30@gmail.com` — **needs `login --reauth` to the Gmail owning `saibabatemple-dev` before Stage 4 `storage.rules` deploy** |
| **Razorpay account (Test Mode) & Trust Live KYC** | **⏳ Not Done** | Test Mode needed **Stage 7**; Live KYC under Trust PAN/bank in parallel for **Stage 10** |
| **Resend account & temple domain DNS verification** | **⏳ Not Done** | Needed **Stage 8** (verify real domain on Trust Resend account in **Stage 10**) |
| **Domain Registrar check & DNS/MX backup** | **⏳ Not Done** | Needed **Stage 10** cutover |
| **Temple `<TBD — Day 0>` content inputs (name, city, PIN, GPS, 80G/FCRA, photos, timings)** | **⏳ Not Done** | Needed before real content/SEO/donations go live |

*(Minor local notes: local Node is `v26.12.1` vs `.nvmrc` `22`; `eslint@9.39.5` logged deprecation notice — kept for `eslint-config-next@16.5.3` plugin compatibility; npm 11 warned `esbuild@0.28.2` postinstall script not approved yet — `tsx` still passes cleanly.)*

---

### Stage 2 — Database & ORM (`branch: stage/02-database`)
**Goal:** Production-ready **Neon PostgreSQL (`aws-ap-southeast-1`) + Drizzle ORM** schema using **`pg` Pool** (NOT `neon-http`), committed SQL migration, explicit opt-in seed script, and protected `/api/ready`.

#### [NEW] Database Files
- `drizzle.config.ts` & `drizzle/` (committed additive SQL migration)
- `src/lib/db/index.ts` — single `pg` `Pool` singleton (pooled URL, SSL, graceful HMR reuse, typed Drizzle instance)
- `src/lib/db/schema.ts` — all **23 tables** matching Blueprint Section 5 (+ dedicated `media` table so hero/event/project/UPI-QR images never pollute `/gallery`!):
  - CMS & Admin (13): `site_settings`, `timings`, `announcements`, `facilities`, `events` (`slug` UNIQUE, `previous_slugs_json`), `projects`, `media` (`folder: gallery|hero|events|projects|donations`, `full_path`, `thumb_path`, `status: draft|published|archived`, `created_at`), `gallery` (`media_id` FK, `album`, `title`, `alt`, `object_position`, `sort_order`, `status`), `enquiries` (`alert_sent_at`, `expire_at`), `rate_limits` (PK `key`), `administrators` (`uid` PK, `email` UNIQUE, `role`, `active`), `content_revisions` (20/section rollback), `audit_logs`
  - Sevas, Donations & Payments (10): `sevas` (`previous_slugs_json`, `price_paise > 0`, `daily_capacity`, `max_advance_days`), `seva_slots` (`UNIQUE(seva_id, slot_date, slot_label)` — auto-created on demand from `daily_capacity` via `ON CONFLICT DO NOTHING`!), `donors` (`pan_encrypted`, `pan_masked`), `payment_orders` (`razorpay_order_id` nullable `UNIQUE` so row is written *before* Razorpay API call!, `idempotency_key` UNIQUE, `currency` check), `donations`, `seva_bookings` (`rescheduled_from_slot_id`, `hold_expires_at`, `paid_needs_review`), `payment_webhook_events` (`razorpay_event_id` UNIQUE), `receipts` (`receipt_number` UNIQUE, `download_token_hash`, `email_claimed_at`, `email_sent_at`, `donor_email_snapshot`, `voided_at`, `void_reason`), `receipt_counters` (PK `financial_year`), `refunds` (supports full & partial refund tracking)
- `src/lib/repositories/` (skeleton/base helpers; only layer allowed to import Drizzle)
- `scripts/seed-initial-content.mjs` (opt-in `--confirm`, idempotent, never runs automatically)
- `src/app/api/ready/route.ts` (requires `Authorization: Bearer <READY_CHECK_TOKEN>`, runs `SELECT 1`, returns `200`/`503` — **never** hit by 5-min uptime bots!)
- `tests/integration/db.test.mjs` (real Postgres/Neon branch tests: FK, `UNIQUE`, `CHECK`, `SELECT ... FOR UPDATE` concurrency check, idempotent double-migration)

**Stage 2 Gate:** All 23 tables visible in Neon console; `drizzle-kit migrate` runs cleanly twice; interactive `SELECT ... FOR UPDATE` transaction verified (proving we are NOT on `neon-http`); negative constraint tests fail as expected; `/api/ready` rejects missing token (`401`) and passes with valid token (`200`).

#### Stage 2 Status Tracker — Done vs. Not Implemented *(updated 2026-12-22, branch `stage/02-database`)*

| Item | Status | Notes |
|---|---|---|
| Neon Dev/Sandbox project linked (`aws-ap-southeast-1`, PG `18.7`) | **✅ Done** | Project `spring-sea-70661387` (`free_v3`); `.neon` & `.env.local` gitignored; `neon.ts` config added |
| Drizzle ORM + `pg` Pool singleton (`src/lib/db/`) | **✅ Done** | `drizzle-orm@0.45.4`, `pg@8.23.1`, `max: 5`, SSL, `pool.on("error")` — **NOT `neon-http`** |
| Complete 23-table schema (`src/lib/db/schema.ts`, `types.ts`) | **✅ Done** | 13 CMS/Admin + 10 Seva/Donation/Payment tables w/ `CHECK`, `UNIQUE`, `ON DELETE RESTRICT`, composite indexes |
| Committed SQL migration (`drizzle/0000_lethal_sebastian_shaw.sql`) | **✅ Done** | Reviewed line-by-line; applied **twice** to Neon (`EXIT=0` both times — idempotent!) |
| Repository boundary (`src/lib/repositories/index.ts`) | **✅ Done** | Single import boundary for Drizzle/DB (domain repositories added in Stages 4–8) |
| Opt-in idempotent seed script (`scripts/seed-initial-content.ts`) | **✅ Done** | Refused without `--confirm` (`EXIT=1`); ran twice with `--confirm` (`EXIT=0`), `is_published=false`, FY `2026-27` counter initialized, zero fake contact data |
| Protected deep readiness route (`src/app/api/ready/route.ts`) | **✅ Done** | Verified live: unset token → `503`, wrong token → `401`, valid Bearer token → `200` + `SELECT 1` + `no-store` |
| Integration test suite (`tests/integration/db.test.ts`) | **✅ Done** | 3/3 pass on live Neon: 23 tables, negative `CHECK`s, `UNIQUE`/`RESTRICT`, **concurrent `SELECT ... FOR UPDATE` race test** (1 winner of 2), zero leftover test rows |
| `typecheck`, `lint`, `test`, `build` | **✅ Done** | `typecheck` `0`, `lint` `0` (**0 errors, 0 warnings**), unit tests `11/11`, `test:db` `3/3`, `next build` `0` |
| **User manual verification & "Stage 2 passed" approval** | **✅ Done** | Approved 2026-12-22 |
| **PR #2 CI green & squash-merge `stage/02-database` → `main`** | **✅ Done** | CI `verify` passed (34s, run `51085945013`); squash-merged (`2661b7c`), remote & local branch deleted |
| **Fresh trust-owned Neon Prod DB + `sslmode=verify-full` + daily `pg_dump` v18 backup** | **⏳ Not Done** | Scheduled for **Stage 10** (dev Neon free tier has only 6h restore history!) |
| **Revoke temporary Neon MCP key (`3670229`) after dev/if unneeded** | **⏳ Not Done** | `neon api-keys revoke 3670229` (account-wide R/W key minted by `neon init`) |
| **Domain repositories (`content`, `media`, `admin`, `sevas`, `payments`)** | **⚠️ Partial** | `admins.ts` **✅ Done (Stage 3)**; `content`, `media`, `sevas`, `payments` added in **Stages 4–8** |
| **Firebase Auth / `__session` / `proxy.ts` / CSP / HSTS** | **✅ Done** | Completed & live-verified in **Stage 3 (`stage/03-auth-security`, PR #3)** |

---

### Stage 3 — Auth & Security Layer (`branch: stage/03-auth-security`)
**Goal:** Hardened Firebase Authentication (`__session` cookie + `browserSessionPersistence`), server-side RBAC synced with Postgres, token revocation, last-admin lock, CSRF/Origin checks, `CSP`/`HSTS`/`Permissions-Policy`, and CLI admin bootstrap.

#### [NEW] / [MODIFY] Auth & Security Files
- `src/lib/auth/firebase-client.ts` (lazy init from `/api/config`, **`browserSessionPersistence`** so direct Storage uploads work!)
- `src/lib/auth/firebase-admin.ts` (named singleton Admin SDK; ADC on App Hosting, optional local env credentials)
- `src/lib/auth/session.ts` (`SESSION_COOKIE = "__session"`, `HttpOnly`, `Secure` in prod, `SameSite=Lax`, `Path=/`, 8h; `verifySessionCookie(cookie, true)`; `requireAdmin(role)` checks **Postgres `administrators.active === true`**; `revokeSession(uid)`)
- `src/lib/auth/origin.ts` (`requireSameOrigin()` checking exact `APP_ORIGIN` allowlist — explicitly bypassed ONLY on `/api/webhooks/razorpay`)
- `src/proxy.ts` (Next.js 16 lightweight redirect hint ONLY: `/admin` → `/admin/login` when no `__session` cookie — NOT the security boundary!)
- `src/app/api/config/route.ts`, `src/app/api/session/route.ts` (`GET`, `POST` w/ `auth_time <= 300s`, `DELETE` calls `revokeRefreshTokens()` + signs out)
- `src/app/admin/layout.tsx` (`robots: { index: false, follow: false }`), `src/app/admin/login/page.tsx` (Email/Password + MFA notice + Firebase password-reset link)
- `scripts/bootstrap-admin.mjs` (`--confirm`, assigns `super_admin` in Postgres FIRST then Firebase Custom Claim `{ role, active }`)
- `[MODIFY] next.config.ts` — full **`Content-Security-Policy`** (explicitly allowing `'self'`, **`blob:`** for local image previews, Firebase Auth/Storage `identitytoolkit.googleapis.com`, `securetoken.googleapis.com`, `firebasestorage.googleapis.com`, `*.firebasestorage.app`, Razorpay Checkout `checkout.razorpay.com`, `api.razorpay.com`, `lumberjack.razorpay.com`, Fonts; blocking `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`), `Strict-Transport-Security`, `Permissions-Policy`, and Server Actions **`allowedOrigins`** check for App Hosting reverse proxy
- `[MODIFY] apphosting.yaml` — mark secrets **`availability: [RUNTIME]`** (never baked into `BUILD`!)
- `tests/integration/auth.test.mjs`

**Stage 3 Gate:** Unauth `/api/admin/*` → `401`; wrong role → `403`; wrong/missing `Origin` → `403`; `__session` cookie flags verified in DevTools; logout revokes token (copied old cookie immediately returns `401`); disabled admin blocked; concurrent two-admin demotion blocked by `SELECT ... FOR UPDATE`; `/admin` outputs `noindex`; security headers verified.

#### Stage 3 Status Tracker — Done vs. Not Implemented *(updated 2026-12-23, branch `stage/03-auth-security`)*

| Item | Status | Notes |
|---|---|---|
| Dev Firebase project (`saibabatemple-dev`) & local Admin SDK key wired | **✅ Done** | Key file moved into repo root (gitignored); `FIREBASE_PROJECT_ID`/`CLIENT_EMAIL`/`PRIVATE_KEY` set in `.env.local` (values hidden) |
| Installed `firebase@13.5.1` & `firebase-admin@14.7.0` | **✅ Done** | Clean install (+196 pkgs); 4 moderate transitive npm audit advisories noted honestly |
| Auth libs (`src/lib/auth/`: `types`, `origin`, `firebase-admin`, `firebase-client`, `session`) | **✅ Done** | `__session` cookie, `browserSessionPersistence`, `auth_time <= 300s`, `verifySessionCookie(true)`, Postgres `active` check, `revokeRefreshTokens()` |
| Admin repository + last-admin lock (`src/lib/repositories/admins.ts`) | **✅ Done** | Postgres-first upsert + `audit_logs` + `SELECT ... FOR UPDATE` preventing concurrent removal of last active `super_admin` |
| Next.js 16 `src/proxy.ts` redirect hint | **✅ Done** | Redirects `/admin` without `__session` → `/admin/login` (`307`); real auth remains server-side |
| API routes (`/api/config`, `/api/session` GET/POST/DELETE) | **✅ Done** | Strict `Origin` CSRF guard (`403`), `no-store`, revokes refresh tokens & clears `__session` on `DELETE` |
| Admin UI shell (`/admin/layout.tsx`, `/admin/login`, `/admin`, sign-out) | **✅ Done** | `robots: noindex, nofollow`, WCAG AA form, password-reset button, MFA notice |
| CLI bootstrap (`scripts/bootstrap-admin.ts` + `npm run admin:bootstrap`) | **✅ Done** | Refuses without `--email` + `--confirm`; writes Postgres FIRST then Firebase Custom Claims |
| Full CSP / HSTS / Permissions-Policy / `X-Robots-Tag` + `apphosting.yaml` | **✅ Done** | `src/lib/security/headers.ts` + `next.config.ts` (`allowedOrigins`, Firebase + Razorpay + `blob:`); `apphosting.yaml` marks all secrets `[RUNTIME]` |
| Automated + live smoke verification | **✅ Done** | `typecheck` `0`, `lint` `0` (0 warnings), unit `16/16`, live `test:auth` `2/2` (incl. `FOR UPDATE` race), `build` `0`, 10/10 HTTP smoke checks |
| 4 public Firebase Web App values in `.env.local` (`STORAGE_BUCKET`, `WEB_API_KEY`, `WEB_AUTH_DOMAIN`, `WEB_APP_ID`) | **✅ Done** | Converted pasted JS snippet into exact `.env` format (no secrets printed); `GET /api/config` verified **`HTTP 200`** (`no-store`) |
| Bootstrap first `super_admin` + live E2E session & revocation replay test | **✅ Done** | `chinmayir30@gmail.com` bootstrapped (`super_admin`, `active: true`, Custom Claims synced); verified `POST /api/session` (`__session`, `HttpOnly`, `SameSite=Lax`) → `GET /admin` (`200`) → `DELETE /api/session` (`revokeRefreshTokens`) → replay old cookie **`401`** on `/api/session` & redirect/zero data on `/admin` |
| Live disabled-admin cookie-in-hand rejection test | **✅ Done** | Temp Firebase user + `content_editor` row → issued `__session` → `GET /api/session` **`200`** → flipped Postgres `active = false` → immediate `GET /api/session` **`401`** (`DIS_EXIT=0`; temp user & row deleted) |
| PR #3 CI green (`verify` on Node 22) | **✅ Done** | https://github.com/chinmayir30/saibabatemple/pull/3 — CI passed in **39s** on `a85f6f6` (`run 51306815650`) |
| **Real browser password sign-in & "Forgot password?" email click-through** | **⏳ Not Run (Optional manual check)** | Session flow proven via custom token + REST ID token; user password intentionally never shared with AI |
| **User approval & squash-merge PR #3 `stage/03-auth-security` → `main`** | **⏳ Not Done** | Only merge gate left in Stage 3 — waiting on your explicit `"merge PR #3"` approval |
| **MFA (TOTP/SMS) enforcement on `super_admin`** | **⏳ Not Done** | Firebase Auth MFA requires Identity Platform (Blaze plan) — enable in **Stage 10** Trust-owned prod project |
| **Firebase Storage (`storage.rules`, `storage.cors.json`, WebP upload)** | **⏳ Not Done** | Next stage — **Stage 4 (`stage/04-storage-media`)** |

---

### Stage 4 — Image Storage & Upload Pipeline (`branch: stage/04-storage-media`)
**Goal:** Zero-`Sharp`, zero-proxy direct browser upload to **Firebase Storage (`us-central1` Always Free tier)** with client-side WebP compression (`1600px` full + `400px` thumb), strict `storage.rules`, draft tracking, and safe replace/delete cleanup.

#### [NEW] Storage & Media Files
- `firebase.json` (maps `storage.rules` + auth/storage emulators)
- `storage.cors.json` + exact `gcloud storage buckets update --cors-file=storage.cors.json` command (allows direct browser uploads from `http://localhost:3000` and production `APP_ORIGIN` — without this, every upload fails with CORS!)
- `storage.rules` (`published/` public read, admin-only create/update `jpeg|png|webp` `< 5 MB`, NO SVG, **delete restricted to `super_admin` only** matching role matrix; `receipts/` & `backups/` strictly deny-all!)
- `src/lib/media/compress.ts` (uses `browser-image-compression` → WebP `1600px` full + `400px` thumb, extracts real `width`/`height`, warns on tiny images & generic `IMG_...` alt text)
- `src/components/admin/ImageUploader.tsx` (upload progress, preview with `object-position: top|center` toggle for deity portraits, writes `draft` record to **`media`** table immediately — keeps hero/event/UPI-QR images out of `/gallery`!)
- `src/lib/repositories/media.ts` (draft tracking, 24h unreferenced draft cleanup helper, delete-after-DB-commit helper)
- `tests/unit/media.test.mjs` + Storage rule check steps

**Stage 4 Gate:** CORS verified on live/emulator bucket; valid JPEG/PNG/WebP compresses & uploads directly under `published/` with `max-age=31536000, immutable`; `>= 5 MB` rejected; SVG/HTML rejected; unauthenticated write blocked; `content_editor` delete blocked by `storage.rules`; `receipts/` & `backups/` return denied; portrait photo isn't head-cropped; deleting an item removes both `-full.webp` and `-thumb.webp` blobs.

---

### Stage 5 — Public Website, Design System & Legal Pages (`branch: stage/05-public-site`)
**Goal:** Warm, respectful, senior-friendly, **WCAG 2.1 AA** public website powered by cached Postgres reads (`unstable_cache` + cache tags) — zero hardcoded preview leaks!

#### [NEW] Layout, Components & Public Routes
- `[MODIFY] src/app/globals.css` (WCAG AA verified palette: `#2B1F18`, `#5E5146` muted, `#855D23` gold, `#63503D` notes; `16px+` base font; `>= 44px` tap targets; `@media print` for timings; `prefers-reduced-motion: reduce`)
- `src/components/ui/` (`shadcn/ui` primitives: Button, Card, Dialog, Tabs, Input, Textarea, Badge, Skeleton)
- `src/components/layout/` (`Header`, `Footer` with NAP + legal links + Trust Reg. No., `MobileNav` with `Escape`/outside-click/scroll-lock, `SkipLink`, `StickyMobileBar` Call/WhatsApp/Directions)
- `src/components/public/` (`Hero` w/ replaceable real image, `AnnouncementBar` w/ auto-expiring overrides, `TimingCard`, `EventCard`, `FacilityCard`, `GalleryGrid` + accessible `Lightbox` w/ focus trap & restore)
- `src/lib/repositories/content.ts` (cached public queries with explicit tags: `settings`, `timings`, `announcements`, `facilities`, `events`, `projects`, `gallery`, `sevas`)
- Public routes: `/`, `/about` (separate History!), `/timings` (printable + timed eclipse/festival overrides!), `/facilities` (senior assistance, parking, footwear, wheelchair, dress code, prasadam), `/events`, `/events/[slug]` (auto-split Upcoming/Past + **`301` redirect on `previous_slugs_json`!**), `/projects`, `/gallery` (album filter + thumbnails + top-crop), `/contact` (clickable `tel:`/`mailto:`/WhatsApp/Maps, enquiry form UI wired in Stage 8), `/privacy` (DPDP Act 2023 + Singapore notice + statutory tax retention note!), `/terms`, `/refund-policy` (Razorpay requirement!)

**Stage 5 Gate:** All routes render on `375px`, `768px`, `1440px`; zero placeholder/preview strings; WCAG contrast ≥ 4.5:1; modal focus trap + restore works; mobile nav Escape/scroll-lock works; print preview on `/timings` clean; unknown `/events/does-not-exist` returns true HTTP `404`; old slug returns `301`; DB error triggers `error.tsx` (never fake timings!).

---

### Stage 6 — Modular Admin CMS & Revision Rollback (`branch: stage/06-admin-cms`)
**Goal:** Safe, trustee-friendly `/admin` dashboard with independent section tabs, draft preview, optimistic locking (`409`), 1-click rollback (`content_revisions`), cache revalidation, email-based admin management, and Audit Log viewer.

#### [NEW] Admin CMS Files
- `src/lib/schemas/content.ts` (modular strict Zod schemas, `.min(1)` on `timings.regular`, `.trim().filter(Boolean)` on `donationPurposes`, `maxLength` matching UI)
- `src/lib/actions/cms.ts` (Server Actions: `requireAdmin()` → Zod → Postgres tx checking `version` → save `content_revisions` snapshot (keep last 20/section) → update ONLY changed row → write `audit_logs` → `revalidateTag()` + `revalidatePath()`)
- `src/lib/actions/admins.ts` (look up/add by **email** — zero raw UIDs! — Postgres first → retryable Custom Claims sync → `revokeRefreshTokens()` on disable; concurrent last-admin lock!)
- `src/components/admin/` (`AdminShell` w/ mobile `"Public website"` link, section editors for Settings/Hero/About/History, Timings/Overrides, Announcements, Facilities, Events, Projects, Gallery multi-upload/reorder/delete, RollbackPanel, AdminsTab, AuditLogsTab, unsaved-changes guard)
- `[MODIFY] src/app/admin/page.tsx`

**Stage 6 Gate:** Every tab saves independently (typo in Projects does NOT block urgent Announcement!); empty `timings` rejected; concurrent save in 2 tabs triggers clear `409` message without losing text; 1-click Rollback restores previous snapshot + verifies referenced images exist + updates live site immediately; adding/disabling admin by email works; Audit Logs display cleanly; mobile admin has `"Public website"` link.

---

### Stage 7 — Online Seva Booking & Razorpay Engine (`branch: stage/07-seva-razorpay`)
**Goal:** Bulletproof transactional seva booking & donation payment engine — server-calculated amounts, self-healing 15-min slot holds, raw-body idempotent webhook, late-payment safety net, refunds, Bank/UPI fallback, and priest's printable Daily Seva Roster.

#### [NEW] Booking & Razorpay Files
- `src/lib/payments/razorpay.ts` (official SDK wrapper, `INR` hard-lock unless `fcra_approved`, attaches `notes: { orderType, internalOrderId, sevaId, slotDate }` for treasurer cross-check, HMAC-SHA256 helpers using `crypto.timingSafeEqual`)
- `src/lib/payments/confirm.ts` — **single idempotent `confirmPaymentOrder()`** (`SELECT ... FROM payment_orders FOR UPDATE`; handles ONLY `payment.captured`/`order.paid`; never lets `payment.failed` overwrite `'paid'`; assigns sequential IST FY receipt number from `receipt_counters`; marks late expired-slot payment as **`paid_needs_review`**!)
- `src/lib/payments/refund.ts` (Razorpay Refund API with `idempotency_key`; updates on `refund.processed` webhook ONLY → frees slot, **voids** receipt never deletes/reuses `receipt_number`!)
- `src/app/api/payments/create-order/route.ts` (enforces `cutoff_hours_before` & `max_advance_days`, auto-creates missing `seva_slots` row `ON CONFLICT DO NOTHING` from `daily_capacity`, inserts `payment_orders` row *before* Razorpay API call & marks `'failed'` if API errors, server-priced + atomic `SELECT ... FOR UPDATE` live capacity check ignoring expired holds)
- `src/app/api/payments/verify/route.ts` (checkout callback HMAC check → calls `confirmPaymentOrder()`)
- `src/app/api/webhooks/razorpay/route.ts` (**NO `Origin` check!** Reads `await request.text()` raw body FIRST → verifies `X-Razorpay-Signature` → idempotent `payment_webhook_events` insert → handles exact dashboard events **`payment.captured`, `order.paid`, `payment.failed`, `refund.processed`, `refund.failed`** → returns HTTP `200` fast `< 5s`!)
- `src/app/api/payments/release-holds/route.ts` (optional neatness cleanup for `/admin`, NOT required for slot correctness)
- `src/app/sevas/page.tsx`, `src/app/sevas/[slug]/page.tsx` (live IST slot availability, cutoff hours, devotee/gotra/nakshatra form, Razorpay Checkout modal)
- `src/app/donations/page.tsx` (purpose, preset/custom amount, 80G PAN/Address conditional, **anti-scam banner**, pending-payment help, **`razorpay | bank_upi | both` fallback toggle** — clearly notes Bank/UPI fallback transfers are receipted manually by treasurer!)
- `src/app/thank-you/page.tsx` (`noindex`, `Referrer-Policy: no-referrer`, receipt # + instant PDF download button wired in Stage 8)
- `src/app/admin/roster/page.tsx` (**printable Daily Seva Sankalpa Roster** grouped by date → seva → devotee/gotra/nakshatra/qty/paid!)
- `src/components/admin/SevasManager.tsx` (prices, capacities, slot blocking with **warning if `confirmed > 0`**!)
- `tests/integration/payments.test.mjs` (Test Mode + mocked signature tests)

**Stage 7 Gate (All Mandatory):** Tampered client amount ignored; concurrent last-slot booking does NOT oversell; abandoned 15-min hold auto-releases without cron; **simultaneous callback + webhook race creates 1 receipt only**; duplicate webhook replay is a no-op; bad HMAC signature returns `400`; webhook succeeds **without** `Origin` header; `payment.failed` cannot overwrite `'paid'`; late payment becomes `paid_needs_review`; `refund.processed` voids receipt & frees slot; slot-block warns if devotees booked; Bank/UPI fallback toggle works; printable Daily Seva Roster accurate.

---

### Stage 8 — PDF Receipts, Resend Email, Contact Inbox & Financial Ledger (`branch: stage/08-receipts-email-ledger`)
**Goal:** Professional `₹`-safe sequential PDF receipts, reliable **Resend** emails (atomic claim, never breaks webhook/contact!), private token-streamed downloads, `AES-256-GCM` PAN protection, contact enquiry inbox, and CA-ready CSV ledger.

#### [NEW] Receipts, Email & Ledger Files
- `public/fonts/NotoSans-Regular.ttf` & `NotoSans-Bold.ttf` *(committed in repo for `₹` glyph!)*
- `src/lib/crypto/pan.ts` (`AES-256-GCM` encrypt/decrypt using `PAN_ENCRYPTION_KEY`, `pan_masked` formatter)
- `src/lib/payments/receipt-pdf.ts` (`pdf-lib` + `@pdf-lib/fontkit` + `NotoSans`; Trust name/reg no./address, `SSB-2026-27-0001`, date IST, donor/devotee details, 80G conditional block, **Refund Note PDF** generator)
- `src/app/api/receipts/[id]/route.ts` (streams private PDF from `receipts/` verified by SHA-256 `download_token_hash` OR active `super_admin` `__session`, `Referrer-Policy: no-referrer`, `Cache-Control: private, no-store` — zero `signBlob`!)
- `src/lib/email/resend.ts` + clean HTML/text templates (Receipt Confirmation, Refund Note, `paid_needs_review` Treasurer Alert, Contact Enquiry Alert) with **atomic `email_claimed_at` lock** and `email_sent_at` retry tracking
- `src/app/api/contact/route.ts` (Origin, honeypot, **per-IP-hash `rate_limits`** + lazy cleanup of expired `rate_limits` rows, DPDP consent required, saves `enquiries` FIRST — Resend outage still returns `201` with `alert_sent_at = NULL`!)
- `src/components/admin/LedgerTab.tsx` (filter donations/bookings, masked PAN, fix typo email + Resend Receipt, initiate Refund, `paid_needs_review` banner, **CSV Export** with **Gross − Refunded = Net** + note on Razorpay Fee/GST T+2/T+3 settlement + protected CA-only 10BD export)
- `src/components/admin/EnquiriesTab.tsx` (paginated, mark `new`/`resolved`, DPDP delete logged without deleted PII)

**Stage 8 Gate:** Receipt PDF renders **`₹`** crisply in built production output (`next build` + `start`!); sequential numbering resets correctly on Apr 1 FY boundary; simultaneous email trigger sends **exactly 1 email**; Resend email lands in real inbox (not spam!) with `SPF`/`DKIM`/`DMARC` verified; broken Resend key still returns `200` on webhook and `201` on `/api/contact`; invalid receipt token returns `404`/`403`; CSV opens cleanly in Excel with exact Gross/Refunded/Net math; PAN masked in normal UI and encrypted in DB.

---

### Stage 9 — Complete SEO, Local Search & Performance (`branch: stage/09-seo-performance`)
**Goal:** Full Technical, Structured Data, WhatsApp/Social, Local, Image SEO, and Core Web Vitals optimization per Blueprint Section 6B.

#### [NEW] / [MODIFY] SEO Files
- `src/app/sitemap.ts` (static routes + live published `/events/[slug]` & `/sevas/[slug]` with `lastModified`, tagged with `events`/`sevas`; **build-safe when `DATABASE_URL` is absent in CI!**)
- `src/app/robots.ts` (allows public, disallows `/admin`, `/admin/*`, `/api/*`, `/thank-you`, links `sitemap.xml`)
- `src/app/opengraph-image.tsx` (1200×630 shrine preview card + temple name/locality/city), dynamic OG on `/events/[slug]` & `/sevas/[slug]`
- `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/manifest.ts`
- `src/components/seo/JsonLd.tsx` — dynamically generated from Neon Postgres:
  - `HinduTemple` (or `PlaceOfWorship`) with `PostalAddress`, `GeoCoordinates`, `telephone`, `isAccessibleForFree: true`, `hasMap`, `sameAs`, dynamic `openingHoursSpecification`
  - `Event` with explicit **`+05:30` IST** `startDate`/`endDate`
  - `BreadcrumbList` on all inner pages (optional `FAQPage` matching visible text)
- `[MODIFY]` `next.config.ts` / `proxy.ts` — `X-Robots-Tag: noindex, nofollow` when `APP_ENV !== "production"`; `301` redirects for `www`/apex
- Hero `<link rel="preload">` + `next/font` check + lazy-load below-fold images + explicit `width`/`height`

**Stage 9 Gate:** View-source SSR HTML shows real content; single `<h1>` per page; `/sitemap.xml` & `/robots.txt` return `200` (auto-updates when test event published!); `/admin`, `/thank-you`, and preview URLs output `noindex`; Google Rich Results Test + Schema Validator green on `/`, `/events/[slug]`, `/contact`; real **WhatsApp share** shows crisp 1200×630 preview; Mobile Lighthouse (Slow 4G): **SEO 100, A11y ≥ 95, Perf ≥ 85–90, LCP < 2.5s, CLS < 0.1, INP < 200ms**.

---

### Stage 10 — Hosting, Automated Backups, Cutover & Trustee Handover (`branch: stage/10-hosting-handover`)
**Goal:** Live production launch on **Firebase App Hosting (`asia-southeast1`)**, tested encrypted backups, monitoring/billing alerts, safe DNS cutover, live ₹1/₹10 verification, and zero-dependency trustee handover.

#### [NEW] Ops & Handover Files
- `[MODIFY] apphosting.yaml` (all Secret Manager references mapped; `minInstances: 0`, `maxInstances: 2`)
- `.github/workflows/backup-db.yml` (daily encrypted `pg_dump` → private Firebase Storage `backups/db-YYYY-MM-DD.sql.gz.enc` with 60-day GCS lifecycle rule!)
- `docs/TRUSTEE_RUNBOOK.md` (plain-English 2-page guide: 6-account map, 7 emergencies, Form 10BD + annual ex-trustee review, card/domain renewal calendar, offline `PAN_ENCRYPTION_KEY`/`BACKUP_ENCRYPTION_KEY` locations, maintenance boundary)

#### Cutover & Handover Execution *(Fresh Trust-Owned Production Accounts — Blueprint Section 8.1)*
0. **Clean Prod Account Provisioning (under trust master email, 2FA ON):** Transfer GitHub repo to trust org (reconnect App Hosting right after!); create **fresh Prod Firebase** project (trust billing card + alerts), **fresh Prod Neon DB** (`aws-ap-southeast-1`, run `drizzle-kit migrate` — start receipts cleanly at `SSB-2026-27-0001`!), and **fresh Prod Resend** (verify real domain `SPF`/`DKIM`/`DMARC`). **Never copy dev test bookings/donations/users into prod!**
1. Deploy Firebase App Hosting (`asia-southeast1`), deploy `storage.rules` + **prod `storage.cors.json`** (`us-central1`), apply **60-day GCS lifecycle rule on `backups/`** (`gcloud storage buckets update --lifecycle-file`), configure Cloud Billing alerts (**₹250 / ₹500 / ₹1,000**), restrict Browser Firebase API key by HTTP referrers.
2. Run **1 actual restore drill** from the encrypted `pg_dump` backup into a temporary Neon branch (verify row counts + PAN decrypt!).
3. Configure uptime monitor on **shallow `/api/health`** (5 min, alerts human email/SMS) — confirm Neon scales to zero!
4. Run **Playwright E2E (`npx playwright install chromium`) + WhatsApp in-app browser + real Android 4G** pass; test **App Hosting rollback** to previous rollout once.
5. Lower DNS TTL 24h prior → attach custom domain → **preserve ALL `MX`/`SPF`/`DKIM`/`DMARC` records** → verify SSL + `301` `www`/apex → **decommission/`301` any old preview URL** (e.g., `saibabatemple.netlify.app`).
6. Switch Razorpay to **LIVE keys** (from trust's approved KYC account only — never personal PAN!) + register live webhook URL/secret → execute **₹1/₹10 real live donation + seva booking** → confirm settlement, PDF receipt email, CSV match, and test **1 refund**.
7. Verify **Google Search Console** + **Google Business Profile** (exact NAP match) under trust's master Google account.
8. Provision **2 independent trustee `super_admin` accounts (MFA ON)** → live training → hand over Runbook + offline backup copy → **remove all developer IAM/GitHub/admin accounts & rotate secrets** *(do not discard `PAN_ENCRYPTION_KEY` without re-encrypting existing PAN rows!)*.

---

## Verification Plan

### Automated Checks (Run Every Stage Before Hand-Off)
```powershell
npm run typecheck; npm run lint; npm test; npm run build
git status
git diff --stat
```
- Stage-specific integration suites added progressively:
  - Stage 1: `tests/unit/foundation.test.mjs`
  - Stage 2: `tests/integration/db.test.mjs` (Neon branch / local Postgres)
  - Stage 3: `tests/integration/auth.test.mjs`
  - Stage 4: `tests/unit/media.test.mjs`
  - Stage 7–8: `tests/integration/payments.test.mjs` (Razorpay Test Mode + concurrency + race + webhook + PDF `₹`)
  - Stage 9–10: `npx playwright test` (public, mobile, admin, booking, donation, modal, contact)

### Manual Verification (Performed by User at Every Stage Gate)
- Every stage produces the **5-Part Stage Report** with exact Windows PowerShell commands, URLs, UI clicks, Neon/Firebase/Razorpay/Resend dashboard checks, DevTools checks, and explicit **PASS vs. FAIL** criteria.
- Nothing merges to `main` and the next stage does **not** begin until you explicitly confirm **"Stage N passed — proceed to Stage N+1"**.
