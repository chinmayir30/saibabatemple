# Project Progress & Change Log — Shiva Sai Baba Temple

> Live record of **everything done, currently in progress, blocked, and decided**. Updated at the end of every stage (and whenever an architecture decision or key document changes) so any new session or teammate can pick up instantly without losing context.

## Current Status Snapshot
- **Current Stage:** **Stage 3 Complete — Awaiting User Merge Approval** (`branch: stage/03-auth-security`, PR #3 CI green)
- **Last Completed Milestone:** Firebase Auth (`saibabatemple-dev`, `firebase@13.5.1`, `firebase-admin@14.7.0`) fully built, bootstrapped (`chinmayir30@gmail.com` → `super_admin`), and verified end-to-end live (`/api/config` `200`, `POST /api/session` `__session` `HttpOnly` `SameSite=Lax`, `/admin` `200`, `DELETE /api/session` `revokeRefreshTokens`, stolen-cookie replay → `401` on `/api/session` & zero data/redirect on `/admin`).
- **Git Status:** Stage 1 (`c09fde8`) & Stage 2 (`2661b7c`) squash-merged to `main`; Stage 3 PR #3 open & CI green (awaiting explicit user approval to merge).
- **Next Action:** User approves **"Stage 3 passed — merge PR #3 and proceed to Stage 4"**.

---

## Stage Tracker

| Stage | Name | Branch | Status | Approved Date | Notes |
|---|---|---|---|---|---|
| **Stage 0** | External Prep & `<TBD — Day 0>` Inputs | — | Pending (User/Trust) | — | 6 trust accounts, DNS/MX backup, Razorpay KYC, content/photos |
| **Stage 1** | Project Scaffold, Shared Core & CI | `stage/01-foundation` | **Merged (`c09fde8`)** | 2026-12-22 | PR #1 squash-merged; GitHub Actions CI green on Node 22 (`run 51076476823`) |
| **Stage 2** | Database & ORM (`Neon` + `Drizzle` `pg` Pool) | `stage/02-database` | **Merged (`2661b7c`)** | 2026-12-22 | PR #2 squash-merged; CI green (34s, run `51085945013`); 23 tables live on Neon PG `18.7` |
| **Stage 3** | Auth & Security Layer (`Firebase Auth` + `__session`) | `stage/03-auth-security` | **Awaiting merge approval** | — | PR #3 CI green (29s); bootstrapped + full live E2E session & revocation replay test passed |
| **Stage 4** | Image Storage & Upload Pipeline (`Firebase Storage`) | `stage/04-storage-media` | Not started | — | `us-central1`, `storage.rules`, `storage.cors.json`, WebP |
| **Stage 5** | Public Website, Design System & Legal Pages | `stage/05-public-site` | Not started | — | WCAG 2.1 AA, `/privacy`, `/terms`, `/refund-policy` |
| **Stage 6** | Modular Admin CMS & Revision Rollback | `stage/06-admin-cms` | Not started | — | Independent tabs, `409` lock, 20 snapshots, Audit Logs |
| **Stage 7** | Online Seva Booking & Razorpay Engine | `stage/07-seva-razorpay` | Not started | — | Self-healing slot hold, raw-body webhook, refunds, Roster |
| **Stage 8** | PDF Receipts, Resend Email, Contact & Ledger | `stage/08-receipts-email-ledger` | Not started | — | `pdf-lib` + `NotoSans` (`₹`), `SSB-2026-27-0001`, CSV |
| **Stage 9** | Complete SEO, Local Search & Performance | `stage/09-seo-performance` | Not started | — | `HinduTemple`/`Event` JSON-LD, sitemap, OG 1200×630 |
| **Stage 10** | Hosting, Backups, Cutover & Trustee Handover | `stage/10-hosting-handover` | Not started | — | App Hosting `asia-southeast1`, encrypted `pg_dump`, live ₹1 test |

---

## Completed Work Log

### 2026-12-21 — Planning, Audits & Governance Setup
- Reviewed `Temple_Project_Overview.pdf` (31 pages) and identified technical traps (`__session` cookie rule, Sharp/32 MB/60s upload limits, `asia-south1` GCS non-free tier, Razorpay 80G built-in support, timeline & budget reality).
- Evaluated ICON ELECTROMATIC stack vs. Firebase/Next.js stack objectively (including Cloud SQL cost vs. Neon, dynamic SEO vs. static prerender, missing auth).
- Cloned and performed full 39-file forensic audit of `https://github.com/bhavyasj05/saibabatemple` (commit `7e397fd`) → saved in [`docs/SAIBABATEMPLE_MASTER_AUDIT.md`](./SAIBABATEMPLE_MASTER_AUDIT.md).
- Confirmed mandatory v1 scope update: **online seva slot booking + custom Razorpay donations/payments + PDF receipts + financial reports**.
- Pivoted database from Firestore → **Neon PostgreSQL (`aws-ap-southeast-1`) + Drizzle ORM (`pg` Pool)** and added **Resend** transactional email + full SEO architecture + 11 cross-flow integration fixes → saved in [`docs/END_TO_END_PRODUCTION_BLUEPRINT.md`](./END_TO_END_PRODUCTION_BLUEPRINT.md).
- Created reusable stage-gated delivery skill [`.agents/skills/stage-gated-delivery/SKILL.md`](../.agents/skills/stage-gated-delivery/SKILL.md) and [`docs/STAGE_HANDOFF_PROTOCOL.md`](./STAGE_HANDOFF_PROTOCOL.md).
- Locked 12 core engineering/anti-hallucination rules + 8-step PowerShell Git branch workflow in [`AGENTS.md`](../AGENTS.md).

### 2026-12-22 — Executable Plan & Workspace Documentation Consolidation
- Created and audited 10-stage executable plan → copied to [`docs/IMPLEMENTATION_PLAN.md`](./IMPLEMENTATION_PLAN.md) (patched 7 final gaps: CI `next build` env bypass, `storage.cors.json`, `super_admin`-only Storage delete, dedicated `media` table = 23 tables total, order-before-Razorpay safety, `apphosting.yaml` `[RUNTIME]` secrets + CSP completeness, exact Razorpay webhook events, build-safe `sitemap.ts`, Stage 10 Playwright/lifecycle commands).
- Copied all planning/audit docs into `c:\Users\User\Downloads\TEMPLE\docs\` so every future session can read them directly from the repository.
- Created this live [`docs/PROJECT_PROGRESS_LOG.md`](./PROJECT_PROGRESS_LOG.md) and linked all docs from `AGENTS.md`.
- **Stage 1 (`stage/01-foundation`) built & verified:**
  - Initialized local Git (`main` commit `7d423de` with docs/rules/skill; `Temple_Project_Overview.pdf` kept on disk & ignored in `.gitignore`).
  - Installed `next@16.5.3`, `react@^19.3.1`, `zod@^4.6.7`, `tailwindcss@^4.3.5`, `eslint@^9.0.0`, `eslint-config-next@16.5.3`, `tsx@^4.23.16`, `typescript@~5.9.3` (`366` packages, zero peer errors).
  - Created `.nvmrc`, `.env.example`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `next.config.ts`, `apphosting.yaml`, `.github/workflows/ci.yml`.
  - Created canonical helpers `src/lib/env.ts`, `src/lib/date.ts` (IST + FY `SSB-2026-27-0001`), `src/lib/sanitize.ts`, `src/lib/api-client.ts`, `src/instrumentation.ts`.
  - Created `src/app/layout.tsx`, `globals.css` (WCAG AA base tokens), `page.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx`, `api/health/route.ts`, and `tests/unit/foundation.test.ts` (11/11 passing).
  - Fixed strict TS implicit `any` on `src/lib/api-client.ts` line 37 before final green build.
  - Verified: `typecheck` (0), `lint` (0), `test` (11/11, 0), `build` (0), live `/api/health` (`200` + headers + `no-store`), `/does-not-exist` (`404`), negative boot (`APP_ENV=production` missing `APP_ORIGIN` + `APP_ENV=preview` with `rzp_live_`).
  - Open minor notes: local Node is `v26.12.1` (prod target `.nvmrc` = `22`); `eslint@9.39.5` logged deprecation notice (kept for `eslint-config-next@16.5.3` plugin compatibility); npm 11 warned `esbuild@0.28.2` postinstall script not approved yet (`tsx` still ran cleanly).
- **Plugins & Account Policy locked:**
  - Installed **Firebase** (`firebase-tools@16.0.1`) and **GitHub** (`gh@2.97.0`) plugins.
  - Verified GitHub connected as `chinmayir30` (`repo`, `workflow`, `read:org`, `gist`). Firebase CLI login pending interactive sign-in (`npx -y firebase-tools@latest login`).
  - Documented full **Dev Sandbox vs. Trust-Owned Production Handover Policy** (Blueprint Section 8.1, Implementation Plan Stage 0 & Stage 10, `AGENTS.md`): developer personal accounts OK strictly for Dev/Sandbox (Stages 1–9) and Razorpay **Test Mode ONLY**; Stage 10 creates fresh Prod accounts under trust master email, transfers GitHub repo, and uses trust's legal entity for live Razorpay KYC.
- **Stage 2 (`stage/02-database`) built & verified against live Neon PostgreSQL `18.7` (`aws-ap-southeast-1`):**
  - Linked Neon Dev/Sandbox project `spring-sea-70661387` (`org-rapid-credit-91500872`, `free_v3`, 1 GB, 6h restore window). `.neon` and `.env.local` stay gitignored; `neon.ts` policy committed.
  - Note: `neon init` minted an account-wide read/write Neon MCP API key (`neon-cli-mcp-20261222T142848Z-985b`, id **`3670229`**) stored in global `mcp_config.json` — **revoke with `neon api-keys revoke 3670229` when no longer needed / before handover**.
  - Installed `drizzle-orm@0.45.4`, `pg@8.23.1`, `@neon/config@^1.18.2`, `@neon/env@^2.1.31`, devDeps `drizzle-kit@0.31.11`, `@types/pg@8.23.1`, `dotenv@18.0.10`.
  - Built `src/lib/db/types.ts`, `src/lib/db/schema.ts` (**all 23 tables**, `CHECK`, `UNIQUE`, `ON DELETE RESTRICT`, composite indexes), `src/lib/db/index.ts` (single `pg` `Pool` singleton, `max: 5`, SSL, `pool.on("error")`), `src/lib/repositories/index.ts`, `drizzle.config.ts` (prefers `DATABASE_URL_UNPOOLED`), `src/app/api/ready/route.ts` (Bearer token `timingSafeEqual` + `SELECT 1`), `scripts/seed-initial-content.ts` (opt-in `--confirm`, idempotent, zero fake contact data), and `tests/integration/db.test.ts`.
  - Generated and line-by-line audited `drizzle/0000_lethal_sebastian_shaw.sql` (23 tables, 11 `ON DELETE restrict` FKs, zero drops).
  - Verified: `db:migrate` ran cleanly **twice** (`EXIT=0` both times); `db:seed` refused without `--confirm` (`EXIT=1`) and ran **twice** with `--confirm` (`EXIT=0`, `site_settings.is_published = false`, `receipt_counters` FY `2026-27` = `0`); `npm run typecheck` (`0`), `npm run lint` (**0 errors, 0 warnings** after switching script output to `process.stdout.write`), `npm test` (`11/11`), `npm run test:db` (`3/3` incl. concurrent `SELECT ... FOR UPDATE` race test leaving 0 leftover rows), `npm run build` (`0`), and live `/api/ready` smoke test (`503` unset / `401` wrong token / `200` valid token + `SELECT 1` + `no-store` + `nosniff`).
  - Minor non-blocking warnings noted: `pg-connection-string` warned `sslmode=require` will adopt libpq semantics in `pg@9` (explicitly use `sslmode=verify-full` in Stage 10 prod secrets); **PG `18.7`** confirmed (use **`pg_dump` v18** in Stage 10 backups!).
  - *CI note:* GitHub Actions `verify` runs `tests/unit/*.test.ts` (no `DATABASE_URL` secret in CI); `tests/integration/db.test.ts` runs locally/against dedicated Neon dev branch.
- **Stage 3 (`stage/03-auth-security`) built & verified against live Firebase (`saibabatemple-dev`) + Neon PostgreSQL:**
  - Moved `saibabatemple-dev-firebase-adminsdk-fbsvc-412be1a917.json` into repo root (confirmed gitignored) and wired `APP_ENV`, `APP_ORIGIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` into `.env.local` (values hidden).
  - Installed `firebase@13.5.1` and `firebase-admin@14.7.0`. Noted 4 moderate transitive npm advisories (no `--force` applied) and `google-auth-library` `fromJSON` deprecation warning inside `firebase-admin`.
  - Built `src/lib/auth/{types,origin,firebase-admin,firebase-client,session}.ts`, `src/lib/repositories/admins.ts`, `src/proxy.ts` (Next.js 16 redirect hint), `src/app/api/{config,session}/route.ts`, `src/app/admin/{layout,page,login/page}.tsx`, `src/components/admin/{AdminLoginForm,AdminSignOutButton}.tsx`, `src/lib/security/headers.ts`, `scripts/bootstrap-admin.ts`, and updated `next.config.ts` (full CSP/HSTS/Permissions-Policy, `X-Robots-Tag: noindex, nofollow` when `APP_ENV !== "production"`, `serverActions.allowedOrigins`) and `apphosting.yaml` (`availability: [RUNTIME]`).
  - Also bumped `pg` `Pool` `connectionTimeoutMillis` from `10_000` → `20_000` ms after catching a real Neon serverless cold-start wake-up timeout during `test:auth`.
  - Verified: `typecheck` (`0`), `lint` (`0`, 0 warnings), unit tests (`16/16`), live `test:auth` (`2/2`, incl. `saibabatemple-dev` Admin SDK connect + concurrent `SELECT ... FOR UPDATE` last-admin lock), `build` (`0`), `admin:bootstrap` negative guard (`EXIT=1`), and 10/10 live HTTP smoke checks (`/admin` `307`, `/admin/login` `200` + `noindex` + CSP/HSTS/Permissions-Policy, `/api/session` `401`/`403`/`200` + clear `__session`, `/api/config` `503` fail-closed).
- **2026-12-23 — Stage 3 Live Bootstrap & E2E Revocation Proof Completed:**
  - Converted the 4 public Firebase Web App lines in `.env.local` into exact `.env` format (no secrets printed) and verified `GET /api/config` → `HTTP 200` (`no-store`).
  - Bootstrapped `chinmayir30@gmail.com` (`uid: zeO095omxkUmGWgWzszbaeIvUL42`) as `super_admin` (`active: true`) in Neon Postgres + Firebase Custom Claims (`{ role: "super_admin", active: true }`).
  - Ran live E2E session & revocation replay test (using Admin custom token → REST ID token; zero passwords touched): `POST /api/session` (`__session`, `HttpOnly`, `SameSite=Lax`) → `GET /api/session` (`200`) → `GET /admin` (`200` authenticated) → `DELETE /api/session` (`200`, `Max-Age=0`, `revokeRefreshTokens()`) → replay old `__session` on `/api/session` (`401` revoked) & `/admin` (`hasAuthText: false`, redirect to `/admin/login`).
  - PR #3 (`https://github.com/chinmayir30/saibabatemple/pull/3`) CI `verify` green (39s on `a85f6f6`, `run 51306815650`).
  - Live **disabled-admin cookie-in-hand test** passed (`DIS_EXIT=0`): temp Firebase `content_editor` → issued `__session` → `GET /api/session` **`200`** → flipped Postgres `administrators.active = false` → immediate `GET /api/session` **`401`** (both temp row and Firebase user deleted). Synced stale Stage 1 & Stage 2 tracker rows in `docs/IMPLEMENTATION_PLAN.md`.
  - Remaining honest `NOT RUN` notes: user browser password click-through on `/admin/login`, forgot-password email trigger, MFA (Stage 10 Blaze/Identity Platform), and `firebase-tools` CLI `login --reauth` to `saibabatemple-dev`'s owner Gmail (needed before Stage 4 `storage.rules` deploy).

---

## Key Architecture Decisions Log (ADR Summary)

| Date | Decision | Reason |
|---|---|---|
| 2026-12-21 | **Firebase App Hosting** (`asia-southeast1`) instead of DIY Docker/Cloud Run or Vercel | Zero Dockerfile/rewrite maintenance; Vercel Hobby forbids paid dev work; `__session` cookie strictly required. |
| 2026-12-21 | **Neon PostgreSQL** (`aws-ap-southeast-1`) + **Drizzle** (`pg` Pool, NOT `neon-http`) | Online seva slot booking + Razorpay ledger + sequential receipts require ACID `SELECT ... FOR UPDATE`, `UNIQUE` idempotency, and SQL reporting. Verified allowed under India DPDP Act 2023 Sec 16. |
| 2026-12-21 | **Firebase Storage** (`us-central1`) + client-side WebP (`1600px` + `400px`) | Free tier (5 GB / 100 GB egress/mo) is US-only; eliminates server-side `Sharp`, Multer, and 32 MB/60s limits. Keep `browserSessionPersistence` on `/admin` so uploads pass `storage.rules`. |
| 2026-12-21 | **`pdf-lib` + `NotoSans` TTF** + token-streamed `/api/receipts/[id]` | Renders `₹` cleanly in Next.js standalone runtime; avoids `PDFKit` tracing bugs and `signBlob` IAM crashes. |
| 2026-12-21 | **Self-healing 15-min slot holds** (no cron required) | Live capacity computed atomically from `confirmed` + unexpired `pending_payment` rows inside `SELECT ... FOR UPDATE`. |
| 2026-12-21 | **Receipt format `SSB-2026-27-0001`** (IST FY April 1 → March 31) | Filename/URL/CSV-safe hyphens; voided receipts never deleted or reused. |
| 2026-12-22 | **Dedicated `media` table** (23 tables total) | Prevents hero/event/project/UPI-QR images from leaking into public `/gallery`. |
| 2026-12-22 | **Dev Sandbox (Stages 1–9) → Fresh Trust-Owned Prod (Stage 10)** | Safe to develop on developer accounts (`rzp_test_*` only!). Live production Firebase, Neon, Resend, Domain & **non-transferable Razorpay KYC** MUST be under the Temple Trust's master email/legal entity. |

---

## Open `<TBD — Day 0>` Blockers (Waiting on User / Trust)
1. ~~App location~~ — **Resolved:** root of `c:\Users\User\Downloads\TEMPLE\` (`Temple_Project_Overview.pdf` gitignored).
2. ~~GitHub repo URL~~ — **Resolved:** `https://github.com/chinmayir30/saibabatemple` (public; Stages 1 & 2 merged).
3. ~~Starting point~~ — **Resolved:** fresh clean Next.js 16 scaffold.
4. Trust **12A/80G** & **FCRA** status (`INR`-only default if no FCRA).
5. Official temple identity for SEO/JSON-LD (name, locality, city, state, PIN, landmark, GPS `lat`/`lng`, domain, `HinduTemple` vs. `PlaceOfWorship`).
6. Footer credit preference & Bank/UPI QR fallback toggle.
