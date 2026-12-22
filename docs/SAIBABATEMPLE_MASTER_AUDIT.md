# Master Production Audit & Readiness Re-Evaluation
**Repository:** `https://github.com/bhavyasj05/saibabatemple` (commit `7e397fd`)  
**Files inspected:** All 39 files (38 text files read completely + `public/shrine.webp` binary size checked; recursive static scan run across all `.ts`, `.tsx`, `.mjs` files).  
**Environment observed during audit:** Node `v26.12.1`, npm `11.20.0`.

> [!IMPORTANT]
> **Overall Status:** **NOT production-ready yet (~35–40% toward live production launch).**  
> The **Phase-1 code skeleton** is clean and security-conscious (~65–70% drafted), **but** real cloud infrastructure, live/emulator testing, caching, SEO, email, payment approval/fallback, legal pages, error boundaries, accessibility fixes, and CI/CD/monitoring are still missing or incomplete.

---

## Part 1 — New Subtle Findings Caught on This Slower Deep Pass
These items were **missed or only lightly noted** in earlier replies and are now verified directly against the source code:

| # | File & Line | Exact Issue | Impact |
|---|---|---|---|
| 1 | `components/TempleHome.tsx:16–26` | `sendEnquiry()` calls `await response.json()` unconditionally (same as `app/admin/page.tsx:13`) | If the host returns an HTML `502`/`504` error page, devotees see `SyntaxError: Unexpected token '<'` instead of a clear message. |
| 2 | `lib/server/content-repository.ts:57–64` | Every `publishContent()` writes **all 9 partition docs + every `media` doc in gallery + meta + auditLog** (up to **211 writes** even to fix 1 typo in an announcement) | Unnecessary Firestore write cost and slower publish transaction as the gallery grows. |
| 3 | `app/api/admin/content/route.ts:7` | Does **not** call `revalidatePath()` / `revalidateTag()` after publishing | Masked right now by `force-dynamic`, **but** the instant caching is enabled, publishing won't refresh pages unless invalidation is added here. |
| 4 | `app/admin/page.tsx:139` | Uses `new Date(e.createdAt).toLocaleString()` without `timeZone: "Asia/Kolkata"` | Displays wrong time if a trustee's device timezone isn't IST. |
| 5 | `components/TempleHome.tsx:87` | `new Date().getFullYear()` runs during SSR (UTC) and hydrates in browser (IST) | Potential React hydration mismatch warning near midnight Dec 31 / Jan 1 between UTC and IST. |
| 6 | `app/globals.css:6` | Base body font size is `15px` | Slightly below the recommended `16px` readable baseline for senior citizens. |
| 7 | `app/globals.css:10,13` | Color contrast failures: `.brand small` (`#b98d4a` on `#fffdf8` ≈ **2.9:1**), `.section-note` (`#8f775e` on `#f9f3e8` ≈ **3.8:1**), `--muted` (`#776b60` on `#f9f3e8` ≈ **4.2–4.5:1**) | Fails WCAG 2.1 AA contrast for small text. |
| 8 | `app/globals.css:17` | `.timing-card:last-child { grid-column: span 2 }` on `<=560px` | Only looks symmetrical for an **odd** count (5 default timings). Breaks visually if admin saves 4 or 6 timings. |
| 9 | `app/globals.css:16` | `.admin-sidebar .admin-nav { display: none }` on `<=850px` | Mobile admins lose the **"Public website"** link (not included in `.admin-mobile-tabs`). |
| 10 | `app/globals.css:13` | Unused leftover CSS classes: `.amount-grid`, `.amount`, `.saved` | Dead code from an earlier mockup. |
| 11 | `app/globals.css:14` | `.admin-sidebar` uses `height: 100vh` without `overflow-y: auto` | Links can clip on short laptop screens. |
| 12 | `scripts/bootstrap-admin.mjs:5` | Reads only `process.env.FIREBASE_PROJECT_ID` (unlike `lib/server/firebase.ts:8` which also checks `GOOGLE_CLOUD_PROJECT`) | Minor inconsistency when running inside Google Cloud shells. |
| 13 | `lib/server/http.ts:11` | `console.error("[temple-api] Request failed", error instanceof Error ? error.name : "UnknownError")` | Good for hiding PII, **too thin for production debugging** (no request ID, no route name, no error code). |
| 14 | `app/api/config/route.ts:4` | Serves public Firebase Web API key & project identifiers | Normal/expected by design — **must** configure **HTTP referrer restrictions** on the Browser API key in Google Cloud Console so third parties can't abuse it. |
| 15 | `firebase.json` | Contains only `firestore.rules` & `storage.rules` | Missing `firestore.indexes.json` mapping, `emulators` config block, and `hosting` rewrite config (if used). |
| 16 | `package.json` | No `lint` script / ESLint config at all; `npm test` imports `.ts` directly | Requires **Node 22.18+/24+** with native TS stripping (undocumented in `README.md`). |
| 17 | `components/TempleHome.tsx:83` | `<img>` tags lack `width`/`height`, `loading="lazy"`, `decoding="async"`, and `onError` fallback | CLS layout shift, wasted mobile data, and broken image icons if GCS blips. |
| 18 | `app/globals.css:11` | Hero image `public/shrine.webp` (205 KB) loaded via CSS `url(...)` with no `<link rel="preload">` | Slower LCP on Indian 4G mobile devices. |
| 19 | `app/admin/page.tsx:120–136` | Missing `maxLength` HTML hints on most fields; array index `key={i}` used on removable lists | Users don't get early input limits; removing a middle row can shift focus/state. |
| 20 | `components/TempleHome.tsx:85` | Contact error and success render in identical plain `<p role="status">` with no visual styling difference | Confusing UX; also lacks a phone number input (many Indian devotees/seniors prefer phone over email). |

---

## Part 2 — Complete 11-Point Reality Check (PDF vs. Repo)

| # | Area | Status | What Exists Right Now | What Is Missing / Broken |
|---|---|---|---|---|
| 1 | **Database — Created & Tested?** | **NOT DONE** | Code targets Firestore (`lib/server/content-repository.ts`) using 15 collections + deny-all `firestore.rules` + `firebase.json`. | **No real Firestore DB configured.** No `firestore.indexes.json`, no seed script, no TTL policy script for `contactRateLimits.expireAt`. **Zero real DB/emulator tests** (`tests/http-smoke.mjs` runs with empty `FIREBASE_PROJECT_ID` and only checks `503`). |
| 2 | **Authentication** | **PARTIAL** | Firebase Email/Password → ID token → `POST /api/session` → `HttpOnly`/`Secure`/`SameSite=Strict` cookie (`__Host-temple_session` in prod), `auth_time <= 300s`, checks `administrators/{uid}`, `verifySessionCookie(session, true)`, `inMemoryPersistence` client auth signed out immediately. | **Not tested live.** No MFA, no password-reset UI, no login rate-limit/App Check, **`logout` & `disable` never call `revokeRefreshTokens()`**, and `__Host-temple_session` **breaks behind Firebase Hosting / App Hosting** (requires `__session`). |
| 3 | **Middleware (`proxy.ts`)** | **NOT DONE** | **No `middleware.ts` or `proxy.ts` file exists.** Auth is enforced per Route Handler via `getSession()` / `requireSuperAdmin()` + `requireSameOrigin()`. | Per-route backend checks are good & safe, **but** there is no route-level redirect before `/admin` loads client-side, and `/admin` lacks `noindex` metadata. |
| 4 | **Photos & Content** | **PARTIAL** | Sample text hardcoded in `lib/content.ts`. Only **1 static image**: `public/shrine.webp`. Upload route (`POST /api/admin/media`) validates JPG/PNG/WebP ≤ 4 MB, optimizes via Sharp → private GCS `temple-media/gallery/{uuid}.webp`, serves via `GET /api/media/[id]`. | No real temple photos/text yet, no live GCS bucket, **no hero image upload**, **no thumbnail variant**, triple-buffering in RAM + 30MP Sharp decode (OOM risk), streamed through Node with only `max-age=60`, **no GCS deletion of removed/orphaned files**. |
| 5 | **Admin Setup** | **PARTIAL** | `scripts/bootstrap-admin.mjs` assigns `super_admin` to an existing Auth email (`--confirm`). `app/admin/page.tsx:138` + `PUT /api/admin/administrators` updates role/active and blocks self-modification. | Must manually create users in Firebase Console first. **UI requires raw Firebase UID** (no email lookup, no emails/names shown in list!). Concurrent two-admin demotion race possible. No `auditLogs` viewer. |
| 6 | **Email (Sending / Alerts)** | **NOT DONE (0%)** | Display-only contact email string in content. | No Resend/Nodemailer/SMTP, no enquiry notification emails, no receipt emails, no admin change/invite alerts. |
| 7 | **Contact Us Page** | **PARTIAL** | `#contact` section inside homepage (`components/TempleHome.tsx:85`) — not a separate `/contact` page. `POST /api/contact` saves to Firestore `enquiries` with honeypot + hourly rate limit. | Hidden when `!published`, **global 100/hr counter enables DoS lockout**, per-email limit bypassed by rotating emails, no IP rate limit/CAPTCHA, no email alert, **no phone field**, phone/email not clickable `tel:`/`mailto:`/`WhatsApp` links, read-only admin inbox capped at 50 (no resolve/delete/pagination). |
| 8 | **Payment Integration** | **PARTIAL (Link Only)** | `donationUrl()` in `content-repository.ts:22–27` reads `RAZORPAY_HOSTED_DONATION_URL` (hostname allowlist: `rzp.io`, `rzp.in`, `pages.razorpay.com`, `razorpay.com`). Renders button if set. | No Razorpay account/KYC, no URL set, no SDK/orders/webhooks/receipts/records, **no Bank/UPI QR fallback**, no 80G/Form 10BD clarity note. |
| 9 | **CMS for Admin** | **PARTIAL** | Single-page editor at `/admin`: edits announcement, about, contact, maps URL, timings, events, sevas, facilities, projects, donations, gallery; atomic transaction + optimistic locking (`version` → `409`) + `auditLogs`. | **Not tested live.** One giant form (1 error blocks everything), no rich text, no field-level Zod error display, `donationPurposes` trailing-newline bug, no draft-vs-live preview, no unsaved-changes guard, refresh loses uploaded draft photo IDs, no gallery reorder/multi-upload, no event `date`/`time`/`venue` fields, no separate `history` field. |
| 10 | **SEO** | **MOSTLY NOT DONE (~15%)** | Static `title` & `description` (`app/layout.tsx:4–7`), semantic headings, `alt` text. | No `sitemap.ts`, `robots.ts`, canonical URL, Open Graph/Twitter tags (WhatsApp previews!), `PlaceOfWorship`/`Event` JSON-LD schema, dynamic metadata, `/admin` `noindex`, Search Console, Google Business Profile. |
| 11 | **Hosting** | **NOT DONE** | Dual-ready code: **Netlify** default (README mentions `https://saibabatemple.netlify.app`) or **Cloud Run** (`Dockerfile`, `node:22-bookworm-slim`, `USER node`, port `8080`, `CLOUD_RUN_BUILD=true`). | No `netlify.toml`, `apphosting.yaml`, `cloudbuild.yaml`, `.github/workflows`, or `firebase.json` hosting block committed. No custom domain, DNS backup, or SSL cutover done. |

---

## Part 3 — Complete Production-Readiness Pillar Audit

### 1. Security & Hardening
- [ ] **Cookie rule aligned with chosen host:** `__session` if behind Firebase Hosting / App Hosting; `__Host-temple_session` OK only on Netlify / raw Cloud Run direct domain.
- [ ] **HTTP headers in `next.config.ts`:** Add `Content-Security-Policy` (CSP), `Strict-Transport-Security` (HSTS), `Permissions-Policy` (currently only `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`).
- [ ] **Session revocation:** Call `auth().revokeRefreshTokens(uid)` on `DELETE /api/session` and when disabling/demoting an admin.
- [ ] **MFA & account recovery:** Require MFA for `super_admin`; document locked-out trustee recovery; add password-reset flow.
- [ ] **Brute-force protection:** Firebase App Check / login rate limiting.
- [ ] **Google Cloud API Key restrictions:** Lock browser Firebase API key to exact production domain HTTP referrers.
- [ ] **`APP_ORIGIN` handling:** Ensure strict `www` ↔ apex redirect so origin checks don't return spurious `403`s.
- [ ] **Maps URL allowlist (`lib/schema.ts:23`):** Verify whether legacy `goo.gl/maps` or non-`www` `google.com/maps` are needed.
- [ ] **Last-admin protection:** Prevent concurrent two-admin demotion race leaving zero active Super Admins.
- [ ] **Upload abuse protection:** Add per-admin upload rate limit + verify memory safety under concurrent Sharp uploads.
- [ ] **Dependency & container security:** Add `npm audit` check, Dependabot/Renovate, Node LTS patch schedule, and container scan (if Docker).
- [ ] **Least-privilege IAM:** Separate runtime service account from CI/CD and backup accounts; rotate any keys when developers exit.
- [ ] **Hide `/admin` from crawlers:** Add `robots: { index: false, follow: false }` + disallow `/admin` & `/api/` in `robots.ts`.

### 2. Error Handling, Resilience & Preview Leaks
- [ ] **Add Next.js error files:** `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx`, `app/loading.tsx`.
- [ ] **Stop silently showing fake timings on DB error (`app/page.tsx:8–9`):** Never show illustrative schedules to real devotees when Firestore errors or a doc is missing.
- [ ] **Remove/gate hardcoded preview text (`components/TempleHome.tsx:40,53,69`):** Hide `"Illustrative shrine imagery"`, placeholder About sentence, and placeholder Facilities subtitle when live; make hero image admin-replaceable.
- [ ] **Confirm footer branding (`components/TempleHome.tsx:87`):** Client sign-off on `"Designed by Mrora"`.
- [ ] **Safe JSON parsing:** Check `res.headers.get("content-type")` / catch non-JSON responses in both `app/admin/page.tsx:13` and `components/TempleHome.tsx:22`.
- [ ] **Admin `useEffect` guard (`app/admin/page.tsx:41`):** Don't display editable `defaultContent` (`version: 0`) if `loadContent()` fails.
- [ ] **Field-level error display & `maxLength` hints:** Surface Zod `data.issues` clearly; filter blank lines in `donationPurposes`.
- [ ] **Confirm dialogs, unsaved-changes guard & draft recovery:** Warn before reload/tab switch if dirty; persist/list uploaded draft photos.
- [ ] **External call timeouts:** Ensure slow Firestore/GCS/email calls fail cleanly instead of hanging.
- [ ] **Startup env validation:** Validate required production env vars loudly on deploy/boot rather than discovering missing keys as runtime `503`s.

### 3. Observability, Monitoring & Incident Response
- [ ] **Deep readiness health check:** Keep `/api/health` shallow for container liveness, add a protected/rate-limited readiness check verifying real Firestore connectivity (not just env booleans!).
- [ ] **Structured JSON logging + request IDs** (still zero PII — never log emails, messages, tokens, or IPs).
- [ ] **Error tracking & alerting:** Sentry or Cloud Error Reporting + Cloud Monitoring uptime check alerting a **real human** (email/SMS/WhatsApp) on downtime or `5xx` spikes.
- [ ] **24/7 festival ownership defined:** Know who responds during Guru Purnima / Maha Shivratri traffic spikes.

### 4. Performance, Caching & Cost Control
- [ ] **Replace `force-dynamic` with caching + `revalidatePath()`/`revalidateTag()`** on `PATCH /api/admin/content` (avoids 10 Firestore reads per hit).
- [ ] **Optimize `publishContent()` writes:** Write only changed partitions / changed `media` docs instead of all 9 + all 100 every publish.
- [ ] **Fix media serving & thumbnails:** Use `Cache-Control: public, max-age=31536000, immutable` (or direct public Storage CDN URL), generate a ~400px thumbnail (or compress client-side), and stop streaming big files through Node memory.
- [ ] **Reduce Sharp RAM footprint:** Avoid triple-buffering 4 MB file in RAM; size Cloud Run / serverless RAM to **512 MiB–1 GiB** minimum (or switch to client-side WebP compression).
- [ ] **Image/font Core Web Vitals:** Add `width`/`height`, `loading="lazy"`, `decoding="async"`, `onError` fallback on gallery `<img>`; `<link rel="preload">` hero image; consider `next/font`.
- [ ] **Pagination:** Paginate enquiries, events, and gallery as data grows.
- [ ] **Billing alerts:** GCP budget alerts at **₹250 / ₹500 / ₹1,000** sent to developer + treasurer; Artifact Registry cleanup policy if using Docker.

### 5. Accessibility (WCAG 2.1 AA) — Critical for Senior Citizens
- [ ] **Fix color contrast failures** (`.brand small`, `.section-note`, `--muted`).
- [ ] **Bump base font size** from `15px` → `16px+` and verify all tap targets ≥ `44×44px`.
- [ ] **Modal focus trap + focus restoration** (`TempleHome.tsx:88`).
- [ ] **Mobile menu Escape close, outside-click close & body scroll lock** (`TempleHeader.tsx`).
- [ ] **Add Skip-to-Content link**.
- [ ] **Fix mobile admin `"Public website"` link** (`globals.css:16`) and `.timing-card:last-child` (`globals.css:17`).
- [ ] **Add visual distinction** between contact form success vs. error states.

### 6. Data Integrity, Backups & Disaster Recovery
- [ ] **Define RPO & RTO** with the temple trust (e.g., RPO ≤ 24 hrs daily backup; RTO ≤ 2 hrs restore).
- [ ] **Automated Firestore backups** + **at least 1 actually tested restore**.
- [ ] **Firestore TTL policy** configured on `contactRateLimits.expireAt`.
- [ ] **Orphaned GCS media cleanup** job / delete on remove.
- [ ] **Explicit `Asia/Kolkata` (IST) formatting** on all displayed dates/times (`admin/page.tsx:139` + future event dates) + avoid UTC/IST hydration mismatch (`TempleHome.tsx:87`).
- [ ] **Data retention policy** for resolved `enquiries` and `auditLogs`.
- [ ] **Schema evolution safety:** Tolerate missing/new optional fields gracefully without crashing the entire homepage (`content-repository.ts:37`).

### 7. Testing & CI/CD Quality Gates
- [ ] **Add ESLint + `lint` script** in `package.json`; document required **Node 22.18+/24+** version in `README.md`.
- [ ] **GitHub Actions CI** blocking merges to `main` unless `typecheck` + `lint` + `build` + `test` pass.
- [ ] **Firebase Emulator integration tests** covering: login → `__session` cookie → draft upload → Sharp validation → publish → `409` conflict → public read → unpublished `404` → contact rate limit → logout revocation → disabled admin blocked.
- [ ] **Playwright E2E + real mobile device testing** (low-end Android on 4G, iOS Safari, desktop Chrome/Firefox).
- [ ] **Basic burst/load check** simulating festival traffic before launch.
- [ ] **Tested rollback procedure** (revert to previous revision in < 2 minutes).

### 8. Compliance, Legal & Razorpay Approval Requirements
- [ ] **Privacy Policy page** (India DPDP Act 2023 basics: purpose, consent note, retention, deletion contact email).
- [ ] **Terms & Conditions page**.
- [ ] **Donation Refund / Cancellation Policy page** *(frequently required by Razorpay KYC!)*.
- [ ] **Official Contact details & Trust Registration Number** displayed publicly (with clickable `tel:`, `mailto:`, WhatsApp, Maps).
- [ ] **80G / Form 10BD clarity:** State whether donations qualify for 80G tax exemption; clarify Form 10BD filing is the trust CA's responsibility.
- [ ] **Photo rights/consent:** Confirm temple permission for publishing photos of devotees, priests, or children.

### 9. Operations, Handover & Ownership
- [ ] **Client-owned accounts from Day 1:** Google/Firebase + Billing + GitHub + Razorpay + Domain Registrar under trust master email with 2FA.
- [ ] **DNS / Email cutover safety:** Export/backup all existing `MX`, `SPF`, `DKIM`, `DMARC` records; lower TTL before cutover.
- [ ] **Card expiry & domain renewal reminders** + calendar dates handed to treasurer.
- [ ] **2-page plain-English Runbook** (site down, forgotten password, bad publish, spam flood, Razorpay hold, suspicious login, restore backup).
- [ ] **Written post-handover maintenance boundary** (who handles future Next.js/Node security patches, dependency updates, and billing issues).
- [ ] **Remove all developer IAM/GitHub/admin accounts** and rotate secrets after trustee training + verification.

---

## Part 4 — What IS Properly Implemented (Do Not Break These)
- `tsconfig.json`: `strict: true`.
- `lib/schema.ts`: `.strict()` Zod validation, Maps URL host allowlist, UUID media check, duplicate gallery check, email normalization.
- `lib/server/content-repository.ts`: Razorpay hostname allowlist, optimistic locking (`version` → `409`), atomic `auditLogs`.
- `lib/server/http.ts`: Streaming body size cap before JSON parse; `no-store` API headers; `requireSameOrigin`.
- `app/api/admin/media/route.ts`: Streaming cap before multipart parse, Sharp `limitInputPixels: 30_000_000`, `failOn: "error"`, blocks animated images, strips metadata via WebP re-encode, cleans GCS blob on DB batch error.
- `lib/server/session.ts`: `auth_time <= 300s`, `verifySessionCookie(session, true)`, `HttpOnly`/`Secure`/`SameSite=Strict`.
- `firestore.rules` & `storage.rules`: Deny-all direct browser access.
- `scripts/bootstrap-admin.mjs`: No default password, no public signup, requires `--confirm`.
- `Dockerfile` / `.dockerignore` / `.gitignore`: Non-root `USER node`, Debian slim (glibc-safe for Sharp), excludes `.env*`.
- `app/globals.css`: `:focus-visible` outlines and `prefers-reduced-motion: reduce`.
- `components/TempleHome.tsx:85`: `rel="noopener noreferrer"` on external Maps `target="_blank"`.
- Runtime `/api/config` fetch (one container image works across environments without baking web config into the build).
- `lib/server/firebase.ts`: Named `"temple-server"` app prevents duplicate-app HMR crashes; handles escaped `\n` in private keys.

---

## Summary Priority Order
1. **P0 (Before first live deploy):** Fix cookie/hosting alignment, add caching + `revalidatePath()`, stop fake timings on DB error, fix media delivery + Sharp memory, add `revokeRefreshTokens()`, fix global DoS rate limit, fix `donationPurposes` newline + `res.json()` crashes + `useEffect` guard, remove hardcoded preview leaks + add hero upload, add `date`/`time`/`venue` to events + `history` field + phone field & clickable links.
2. **P1 (Before public & Razorpay launch):** Live GCP/Firebase project + rules + TTL + backups + tested restore + budget alerts, legal pages (Privacy/Terms/Refund/Trust Reg./80G), SEO (`sitemap`, `robots`, OG, JSON-LD, `/admin` `noindex`), CSP/HSTS/Permissions-Policy, MFA + email-based admin UI + `auditLogs` viewer + enquiry resolve/delete + orphan cleanup + Bank/UPI QR fallback, `error.tsx`/`not-found.tsx`/`loading.tsx`, WCAG contrast/focus-trap/mobile CSS fixes, ESLint + CI + Firebase Emulator integration tests, deep readiness check + uptime alert + runbook + trustee handover.
3. **P2 (Post-launch):** Sentry instrumentation, Dependabot PRs, festival load test, full Playwright regression suite, multi-image drag/drop gallery ordering, email enquiry alerts (if deferred from P1).

---

## Part 5 — Deeper Production Parameters & Judgment Calls (Previously Uncovered)

These are real-world production, legal, operational, and temple-domain edge cases that sit **above** basic code bugs — missing them is how technically "clean" sites still fail in real life.

### A. India Legal, Financial & Anti-Scam Judgment Calls
- [ ] **FCRA restriction (critical for Indian trusts):** Disable **international cards / foreign currency donations** on Razorpay unless the temple trust holds valid **FCRA registration**. Accepting unauthorized foreign donations is a serious legal violation in India.
- [ ] **Official anti-scam / fraud notice on Donations page:** Religious trusts are heavily impersonated via fake QR codes and WhatsApp scams. Clearly display the exact official trust name/domain, exact Razorpay merchant display name, and a warning (*"We never ask for OTP/PIN or personal UPI transfers"*).
- [ ] **Razorpay fee & accounting decision:** Decide with the treasurer whether the trust absorbs gateway fees (~2% + GST) and confirm live mode (never a test link in prod) + verify an actual **₹1/₹10 live settlement** lands in the official trust bank account.
- [ ] **80G mandatory donor fields:** Confirm with the temple's CA which Razorpay fields (Full Name, Address, PAN, Phone) must be **mandatory** for valid 80G receipts & annual **Form 10BD** filing.
- [ ] **Failed/pending UPI payment support path:** Tell devotees clearly what to do if money is debited but status looks pending (official treasurer phone/email + note to share Transaction ID, never OTP).
- [ ] **Third-party embed/analytics privacy trigger:** No GA4/cookies now, *but* adding GA4, Meta Pixel, or a Google Maps `<iframe>` later introduces third-party cookies/tracking that must be reflected in the Privacy Policy.
- [ ] **IP ownership & OSS license check:** Confirm source IP transfer to client + client approval of `"Designed by Mrora"` footer attribution + note permissive OSS licenses (`Next.js`, `Sharp`, `Lucide`, etc.).

### B. Temple-Domain & Real Visitor UX Judgment Calls
- [ ] **Location disambiguation:** Many "Shiva Sai Baba" temples exist across India — include **city, locality, PIN code, and landmark** in `<title>`, `H1`/hero, contact block, and `PlaceOfWorship` JSON-LD so devotees don't go to the wrong city.
- [ ] **Special/temporary closures & festival overrides:** Daily timings alone miss **eclipse (*grahan*) closures, festival extensions, and maintenance notices**. Add a timed override/notice with **auto-expiry date/time (IST)** so old notices never stay stuck looking abandoned.
- [ ] **Past vs. upcoming events:** Current events have no `date`/`time`/`venue` and never archive automatically after a festival ends.
- [ ] **Portrait idol/deity head-cropping bug (`globals.css:19`):** `.gallery-item img` uses `height: 205px; object-fit: cover` with default center crop — **tall portrait deity photos get their crowns/heads cropped off!** Use `object-position: top center`, an aspect-ratio frame, or a crop preview in `/admin`.
- [ ] **Practical visitor info devs forget:** Parking, footwear counter, wheelchair ramp entrance, dress code/photography rules, prasadam/annadan distribution hours, and optional **Live Darshan (YouTube)** link.
- [ ] **One-tap mobile actions:** Prominent mobile **Call Temple**, **WhatsApp**, and **Get Directions** buttons (sanitize phone digits before building `tel:` / `wa.me/` links!).
- [ ] **Senior-friendly language & readability check:** Confirm officially whether English-only is final for v1 (or bilingual headers/timings are needed) and consider printable `@media print` styling for darshan/festival schedules.

### C. Sharing, Branding, SEO & Browser Matrix
- [ ] **Favicon & icons completely missing:** No `favicon.ico`, `icon.png`, `apple-touch-icon.png`, `manifest.webmanifest`, or `themeColor` metadata in `app/`.
- [ ] **WhatsApp preview card missing (`opengraph-image`, 1200×630):** WhatsApp is the #1 sharing channel in India — without an OG image/title/description, shared links look blank/untrustworthy.
- [ ] **WhatsApp in-app browser & older Android WebView testing:** Many devotees open temple links directly inside **WhatsApp's embedded browser** — test login, gallery modal, Razorpay redirect, and Google Maps link there (not just desktop Chrome!).
- [ ] **Duplicate preview site takedown (`saibabatemple.netlify.app`):** If moving to a custom domain on Cloud Run/Firebase, **take down, `noindex`, or `301`-redirect** the old Netlify preview URL — leaving a second copy live hurts SEO and looks like a phishing clone!
- [ ] **Canonical URL normalization:** Enforce `301` redirects across `http://` → `https://`, `www` ↔ apex, and consistent trailing slashes.
- [ ] **Email authentication (`SPF`, `DKIM`, `DMARC`):** Configure before sending *any* future email from `@<temple-domain>` so messages don't hit spam and spoofers can't impersonate the temple.
- [ ] **Bot/CDN rate limiting & WAF:** Even with cached HTML, a bot hammering `/api/media/[id]` or `/api/content` can inflate egress/Cloud Run invocations unless behind CDN caching/Cloud Armor/WAF.

### D. Content Safety, Recovery & Governance Judgment Calls
- [ ] **Empty-array overwrite guard (`lib/schema.ts:15–19`):** `timings`, `events`, `sevas`, `facilities` have **no `.min(1)`** — an admin can accidentally clear all darshan timings and publish a blank schedule!
- [ ] **Content revision snapshots & 1-click rollback:** `auditLogs` records *that* a publish happened, **not the previous JSON snapshot** — add a saved snapshot so bad edits can be undone in 1 click.
- [ ] **Pre-publish preview / draft mode:** Right now admins hit **Publish changes** blind with no preview of how it will look on mobile/desktop.
- [ ] **`409 Conflict` UX recovery:** If two admins edit simultaneously, show a clear warning + option to copy unsaved text / reload latest instead of losing work silently.
- [ ] **Meaningful alt text & image dimension guidance:** Admin UI copies `photoTitle` into `alt` (`admin/page.tsx:75`) and gives no minimum pixel/aspect-ratio guidance (prevents blurry 300px uploads).
- [ ] **Announcement length preview:** Show mobile wrap preview for 250-char announcements so headers don't overflow on phones.
- [ ] **Minimum 2 independent Super Admins + physical recovery note:** Never rely on a single trustee's login/MFA phone; store emergency recovery steps offline with the trust secretary/treasurer.
- [ ] **Annual committee turnover review:** Schedule a yearly access review to remove ex-trustees/ex-volunteers from `/admin`, Firebase Auth, GitHub, Razorpay, and Domain Registrar.

### E. Build, Environment, Proxy & Platform Lockout Judgment Calls
- [ ] **Node version mismatch & pinning:** `Dockerfile` uses rolling `node:22-bookworm-slim`, `package.json` has **no `engines.node`**, no `.nvmrc`, and local machines may run Node 26 (observed `v26.12.1`). Pin `engines.node`, `.nvmrc`, and Docker minor/digest tag, and always use `npm ci` in CI.
- [ ] **CI runs `typecheck` + `test` before Docker build:** `Dockerfile` only runs `npm run build` (doesn't run `typecheck` or `npm test`).
- [ ] **Rules deployment gap:** `firestore.rules` and `storage.rules` are only files in Git — **nothing deploys them automatically**. Add them to CI or a mandatory deploy checklist so a project never accidentally stays on test-mode rules.
- [ ] **Environment isolation check:** Ensure preview/staging environments **cannot** connect to the production Firestore database or live Razorpay link.
- [ ] **Proxy `Origin` fallback risk (`lib/server/http.ts:16`):** If `APP_ORIGIN` is ever unset behind a reverse proxy, `new URL(request.url).origin` can resolve to an internal URL like `http://0.0.0.0:8080` instead of the public HTTPS domain — fail fast in production if `APP_ORIGIN` is missing!
- [ ] **Exit / account-suspension backup *outside* Google Cloud:** Keep an offline copy of Firestore exports, **original high-res temple photos** (not just WebP exports), GitHub repo, and DNS records outside GCP in case of accidental billing suspension or automated account flag.
- [ ] **Max Firestore document size awareness:** Verify future edits/arrays can't push any partition doc near Firestore's 1 MiB limit.
- [ ] **Clear acceptance sign-off & handover doc:** Include a non-developer trustee manual (with screenshots), signed scope/no-SLA maintenance boundary, and tested `SIGTERM` / rollback verification.
