# Stage-Gated Delivery & Hand-Off Protocol

This project is built **strictly one stage at a time** — never all at once. Every stage ends with a **stop-and-test hand-off** so both the developer/AI and the project owner understand every layer, verify it independently, and catch issues immediately instead of at launch.

---

## Core Working Rule

At the end of **every** stage, development **STOPS** and delivers the **5-Part Stage Report** below. The next stage does **not** begin until the owner explicitly confirms the current stage passed.

---

## The Mandatory 5-Part Stage Report

### 1. What Was Built & Exact Tech / Files Used
- Exact list of files created or edited (with brief purpose).
- Exact packages/versions, services, and configs introduced — **and WHY each was chosen** (including key trade-offs or traps avoided).

### 2. Exact Step-by-Step How It Was Created / Configured
- Copy-pasteable terminal commands used to create, migrate, seed, build, or deploy.
- Exact manual steps for external dashboards whenever needed:
  - **Neon PostgreSQL** (project, region, pooled URL, branches)
  - **Firebase** (Auth, MFA, Storage `us-central1`, `storage.rules`, App Hosting `asia-southeast1`, Secret Manager)
  - **Resend** (API key, domain verification `SPF`/`DKIM`/`DMARC`)
  - **Razorpay** (test vs. live keys, webhook URL/secret, FCRA international card setting, 80G fields)
  - **DNS / Domain Registrar** (records backup, `MX`/`SPF`/`DKIM`/`DMARC` preservation, TTL, SSL, `301` redirects)
  - **GitHub** (repo ownership, branch protection, CI secrets, daily backup Action)
- Exact environment variable names added/changed (never plaintext secrets).

### 3. What I Tested (Real Outputs & Negative Checks)
- Exact commands run + actual pass/fail result summaries.
- Both **happy-path** AND **negative/failure** checks (invalid inputs, unauthorized access, duplicate events, missing env vars, edge cases).
- Explicit honesty note if something could **not** be run locally (e.g., live cloud credentials not yet provided).

### 4. How YOU Can Test & Verify It Yourself
- Written for clarity (Windows PowerShell-compatible commands, exact URLs, clicks, DevTools tabs, SQL queries, or dashboard screens).
- Every check states clearly: **What to do → Expected PASS → What FAIL looks like**.

### 5. What Is Intentionally Left for Later Stages
- Clear list of unfinished/deferred items and the exact stage number that owns them — zero hidden gaps.

---

## Layer-by-Layer Verification Reference

| Layer | Minimum Checks Required at That Stage's Gate |
|---|---|
| **Foundation / Config** | Node version (`.nvmrc`), `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `/api/health` returns `200`, missing prod `APP_ORIGIN` fails loudly, `error.tsx` & `not-found.tsx` work. |
| **Database & ORM (`Neon` + `Drizzle`)** | Tables & constraints visible in Neon console; `drizzle-kit migrate` runs cleanly twice (idempotent); seed script populates safely; `pg` Pool interactive `SELECT ... FOR UPDATE` transaction works; invalid FK/`UNIQUE`/`CHECK` rejected as expected; Neon scales to zero (uptime check hits `/api/health`, NOT `/api/ready`). |
| **Auth & Security (`Firebase Auth`)** | Unauthenticated `/api/admin/*` returns `401`; wrong role returns `403`; wrong `Origin` returns `403`; `__session` cookie has `HttpOnly`, `Secure`, `SameSite=Lax`; logout calls `revokeRefreshTokens()` (copied old cookie immediately returns `401`); disabled admin blocked; last `super_admin` cannot be removed concurrently; `CSP`/`HSTS`/`Permissions-Policy` present; `/admin` has `noindex`. |
| **Storage & Media (`Firebase Storage`)** | Valid JPEG/PNG/WebP compresses to `1600px` + `400px` WebP and uploads directly under `published/`; `>= 5 MB` and SVG/HTML uploads rejected; unauthenticated write blocked; `receipts/` and `backups/` denied publicly; portrait deity photo isn't head-cropped; deleting item removes Storage blobs. |
| **Public Site & Legal UX** | All routes load on mobile (`375px`), tablet, and desktop; WCAG AA contrast & `16px+` base font; modal focus trap + Escape + focus restore; mobile menu Escape/scroll-lock; clickable `tel:`/`mailto:`/WhatsApp/Maps links; print timings layout; `/privacy`, `/terms`, `/refund-policy`, Trust Reg. No. live; zero placeholder strings. |
| **Admin CMS & Rollback** | Modular tabs save independently; `409` conflict works when two tabs race; 1-click Rollback restores previous snapshot + revalidates cache; email-based admin management (no raw UID); Audit Logs visible to `super_admin`; mobile admin includes `"Public website"` link. |
| **Payments & Seva Booking (`Razorpay`)** | Tampered client price ignored (server computes amount); concurrent last-slot booking does NOT oversell; abandoned 15-min hold auto-releases (no cron needed); callback + webhook race creates **1** receipt and **1** email; duplicate webhook replay is no-op; bad HMAC signature returns `400`; webhook skips `Origin` check; `payment.failed` cannot overwrite `'paid'`; late payment becomes `paid_needs_review`; `refund.processed` voids (never deletes!) receipt & frees slot; FCRA international disabled; Bank/UPI fallback works. |
| **PDF Receipts, Email (`Resend`) & Ledger** | `pdf-lib` + `NotoSans` renders `₹` cleanly in production runtime; sequential IST FY number (`SSB-2026-27-0001`); `/thank-you` downloads PDF via hashed token (`no-referrer`, `noindex`); Resend `SPF`/`DKIM`/`DMARC` verified; real inbox delivery (not spam); Resend outage preserves DB write; CSV shows Gross / Refunded / Net; printable Daily Seva Roster matches confirmed bookings. |
| **SEO & Performance** | View-source SSR HTML has real content; single `<h1>`; canonical URLs; `/sitemap.xml` includes published events & sevas; `/robots.txt` disallows `/admin`, `/api/`, `/thank-you`; `HinduTemple` + `Event` (`+05:30` IST) + `BreadcrumbList` pass Rich Results Test; WhatsApp share displays 1200×630 card; Mobile Lighthouse targets (SEO 100, A11y ≥ 95, Perf ≥ 85–90, LCP < 2.5s, CLS < 0.1). |
| **Hosting, Backups & Handover** | App Hosting `asia-southeast1` live with custom domain + SSL; `MX`/`SPF`/`DKIM`/`DMARC` preserved; old preview URL taken down/`301`; non-prod hard-blocks `rzp_live_`; daily encrypted `pg_dump` runs + **1 real restore tested**; billing alerts (₹250/₹500/₹1,000) & uptime alert confirmed; ₹1/₹10 live settlement checked; 2 trustee Super Admins (MFA on); offline `PAN_ENCRYPTION_KEY`/`BACKUP_ENCRYPTION_KEY` copy; dev access removed & secrets rotated; 2-page Runbook handed over. |

---

## Ordered Project Stages

| Stage | Name | Primary Tech |
|---|---|---|
| **Stage 1** | Project Scaffold & Foundation | Next.js 16, React 19, TS strict, Tailwind v4, `shadcn/ui`, `.nvmrc`, ESLint, `env.ts`, `date.ts`, `sanitize.ts`, error pages, CI, `/api/health` |
| **Stage 2** | Database & ORM | Neon PostgreSQL (`aws-ap-southeast-1`), Drizzle ORM + `pg` Pool, full relational schema, SQL migration, seed script, `/api/ready` |
| **Stage 3** | Auth & Security Layer | Firebase Auth, `__session` cookie, `proxy.ts`, `requireAdmin()`, `revokeRefreshTokens()`, `bootstrap-admin.mjs`, `CSP`/`HSTS`, `Origin`, last-admin lock |
| **Stage 4** | Image Storage & Upload Pipeline | Firebase Storage (`us-central1`), `storage.rules`, client WebP `1600px`+`400px` compression, `browserSessionPersistence`, draft tracking & cleanup |
| **Stage 5** | Public Website & Design System | WCAG AA UI, Header/Footer/StickyMobileBar, all public routes, portrait-safe gallery lightbox, print timings, `/privacy`, `/terms`, `/refund-policy` |
| **Stage 6** | Admin CMS & Revision Rollback | Modular tabs, draft preview, `409` optimistic lock, `content_revisions` rollback, `revalidateTag`, email-based admins, Audit Log viewer |
| **Stage 7** | Online Seva Booking & Razorpay Engine | `create-order`, self-healing 15-min slot hold, Checkout, `verify`, raw-body idempotent webhook, `paid_needs_review`, refunds, Bank/UPI fallback, Daily Seva Roster |
| **Stage 8** | PDF Receipts, Resend Email & Ledger | `pdf-lib` + `NotoSans` (`₹`), IST FY `receipt_counters`, `/api/receipts/[id]`, `/thank-you`, Resend `SPF`/`DKIM`/`DMARC`, enquiry form + alerts, Ledger + CSV |
| **Stage 9** | Complete SEO, Local & Performance | `metadataBase`, canonicals, `sitemap.ts`, `robots.ts`, OG 1200×630, icons/manifest, `HinduTemple`+`Event`+`BreadcrumbList` JSON-LD, Rich Results, WhatsApp preview, Lighthouse |
| **Stage 10** | Hosting, Backups, Cutover & Handover | Firebase App Hosting (`asia-southeast1`), daily encrypted `pg_dump` + tested restore, alerts, DNS cutover, live ₹1 test, 2 trustee Super Admins, Runbook, offboarding |

---

## Copy-Paste Template for Every Stage Completion

```markdown
## Stage N Complete — <Stage Name>

### 1. What Was Built & Exact Tech / Files Used
- **Files created/edited:** ...
- **Tech / packages / services used & why:** ...

### 2. Exact Step-by-Step How It Was Created / Configured
- **Commands run:** ...
- **Dashboard steps (if any):** ...
- **Env vars added/updated:** ...

### 3. What I Tested (Real Outputs & Negative Checks)
- **Happy-path checks:** ...
- **Negative / failure checks:** ...
- **Not runnable yet (needs live creds):** ...

### 4. How YOU Can Test & Verify It Yourself
1. `<exact step>` → **PASS:** ... | **FAIL:** ...

### 5. Intentionally Left for Later Stages
- `<item>` → Stage X

---
**Gate Check:** Please run Section 4 above and reply **"Stage N passed — proceed to Stage N+1"** (or share any failure to fix first).
```
