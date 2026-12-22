# Project Progress & Change Log — Shiva Sai Baba Temple

> Live record of **everything done, currently in progress, blocked, and decided**. Updated at the end of every stage (and whenever an architecture decision or key document changes) so any new session or teammate can pick up instantly without losing context.

## Current Status Snapshot
- **Current Stage:** Stage 0 / Pre-Implementation *(Planning & Documentation Complete — waiting on answers to 6 Open Questions & approval to start Stage 1)*
- **Last Completed Milestone:** Documentation, Skill, Rules, Blueprint & 10-Stage Implementation Plan locked inside `docs/`
- **Git Status:** Not initialized yet *(planned in Stage 1 on approval)*
- **Next Action:** Answer the 6 Open Questions in [`docs/IMPLEMENTATION_PLAN.md`](./IMPLEMENTATION_PLAN.md) → approve to begin **Stage 1 (`stage/01-foundation`)**

---

## Stage Tracker

| Stage | Name | Branch | Status | Approved Date | Notes |
|---|---|---|---|---|---|
| **Stage 0** | External Prep & `<TBD — Day 0>` Inputs | — | Pending (User/Trust) | — | 6 trust accounts, DNS/MX backup, Razorpay KYC, content/photos |
| **Stage 1** | Project Scaffold, Shared Core & CI | `stage/01-foundation` | Not started | — | Blocked on Open Questions & plan approval |
| **Stage 2** | Database & ORM (`Neon` + `Drizzle` `pg` Pool) | `stage/02-database` | Not started | — | 23 tables |
| **Stage 3** | Auth & Security Layer (`Firebase Auth` + `__session`) | `stage/03-auth-security` | Not started | — | `browserSessionPersistence`, `revokeRefreshTokens`, CSP/HSTS |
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

---

## Open `<TBD — Day 0>` Blockers (Waiting on User / Trust)
1. App location: root vs. `temple-web/` subfolder (+ whether to gitignore `Temple_Project_Overview.pdf`).
2. GitHub repo URL (or local-only `git init` for Stage 1).
3. Confirm fresh scaffold (recommended) vs. copying `bhavyasj05/saibabatemple`.
4. Trust **12A/80G** & **FCRA** status (`INR`-only default if no FCRA).
5. Official temple identity for SEO/JSON-LD (name, locality, city, state, PIN, landmark, GPS `lat`/`lng`, domain, `HinduTemple` vs. `PlaceOfWorship`).
6. Footer credit preference & Bank/UPI QR fallback toggle.
