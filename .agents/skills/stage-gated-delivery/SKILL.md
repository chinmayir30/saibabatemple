---
name: stage-gated-delivery
description: >-
  Enforce strict stage-by-stage software delivery with mandatory stop-and-test hand-offs.
  Use whenever building, configuring, changing, or deploying any feature, database, ORM,
  auth/security layer, storage pipeline, email service, payment gateway, SEO setup,
  hosting config, or backup process in this project so nothing is built all at once and
  every stage is explained, verified with real output, and manually testable by the user.
---

# Stage-Gated Delivery Skill

Never implement multiple stages or the entire project in one turn. Complete **one stage at a time**, produce the **mandatory 5-part hand-off report**, then **STOP and wait for explicit user approval** ("OK", "approved", "next stage") before editing anything for the next stage.

## Hard Rules

1. **One stage per branch & cycle.** Branch from latest `main` (`stage/XX-<name>` or `feat/<name>`), follow the Git workflow in `AGENTS.md`, and merge to `main` only after the user approves. Do not pre-build future stages "while you are in there."
2. **Pre-flight read first.** Re-read `AGENTS.md`, `git status`, `git branch`, `package.json`, and the relevant spec/types before writing code — never guess APIs from memory.
3. **Never claim "tested" or "working" without running real checks.** Paste exact command outputs, clearly separate local vs. live/emulator checks, and mark skipped checks **`NOT RUN — <reason>`**. Apply the **2-strike rule**: if a fix fails twice, stop patching and diagnose root cause from docs.
4. **No stubs, no suppressions, no black boxes.** No fake `{ ok: true }`, hidden `TODO`s, `any`, `@ts-ignore`, `eslint-disable`, or silent `catch {}`. Always explain *what* tool/library/config was chosen and *why*.
5. **Always include negative / failure tests** and **never weaken security to debug.** (No loosening rules/CORS/CSP/auth/HMAC; no logging passwords, tokens, or PII.)
6. **Review diff & protect secrets before hand-off.** Run `git status` and `git diff --stat`; confirm no `.env*`, keys, or debug leftovers are staged. Never run `git push --force` or `git reset --hard` without approval.
7. **Never invent or silently substitute client data or secrets.** Use `<TBD — Day 0>` placeholders explicitly when client inputs are missing.
8. **Wait at the gate.** End every stage report by asking the user to run their manual tests and confirm before proceeding or merging.

## Mandatory 5-Part Stage Hand-Off Format

Use this exact structure at the end of every stage (see full template and layer-by-layer test checklist in [STAGE_HANDOFF_PROTOCOL.md](../../../docs/STAGE_HANDOFF_PROTOCOL.md)):

1. **What Was Built & Exact Tech / Files Used**
   - List every file created or modified (clickable paths).
   - List every tool, package, version, cloud service, or config added, plus **why** it was chosen.
2. **Exact Step-by-Step How It Was Created / Configured**
   - Exact terminal commands run (copy-pasteable).
   - Exact manual dashboard clicks required in **Neon, Firebase, Resend, Razorpay, DNS, or GitHub** (if any) and every env var / secret name.
3. **What I Tested (Real Outputs & Negative Checks)**
   - Exact commands executed, pass/fail status, key output lines.
   - Happy-path AND negative/edge-case checks actually run (never simulated mentally).
4. **How YOU Can Test & Verify It Yourself**
   - Exact URLs, UI clicks, SQL queries, browser DevTools checks, or API/`curl` commands (Windows PowerShell-compatible!).
   - Clear **PASS vs. FAIL** expectations for every check.
5. **What Is Intentionally Left for Later Stages**
   - Explicitly list deferred items and which stage owns them so nothing feels forgotten or silently skipped.

## Layer Verification Quick Check

Before stopping at a gate, confirm you included user-runnable checks relevant to that stage:
- **Database / ORM:** Schema table check, migration status, connection test, unique/FK/CHECK constraint negative test, transaction rollback test.
- **Security / Auth:** Unauthenticated `401`, wrong role `403`, wrong `Origin` `403`, cookie flags (`__session`, `HttpOnly`, `Secure`, `SameSite`), token revocation on logout/disable, security headers (`CSP`, `HSTS`).
- **Storage / Media:** Valid JPEG/PNG/WebP upload, size limit (`>= 5 MB`) rejection, SVG/HTML rejection, unauthenticated write blocked, thumbnail & `object-position` check, delete removes blob.
- **Payments / Bookings:** Server-calculated amount (tampered client amount ignored), concurrent last-slot booking (no oversell), duplicate webhook idempotency, wrong signature rejected (`400`), failed-after-paid ignored, receipt `₹` PDF renders cleanly.
- **Email (`Resend`):** `SPF`/`DKIM`/`DMARC` status, real inbox delivery (not spam), behavior when Resend fails (DB write preserved, `alert_sent_at` / `email_sent_at` NULL).
- **SEO:** View-source SSR HTML, `<h1>` count, canonical URL, `/sitemap.xml`, `/robots.txt`, `/admin` & `/thank-you` `noindex`, JSON-LD Rich Results check, WhatsApp preview.
- **Hosting / Backups:** `APP_ORIGIN` fail-fast check, preview `noindex` + test-mode-only guard, `pg_dump` restore verification, shallow `/api/health` vs. protected `/api/ready`, billing alerts.

## Gate Completion

Before presenting the report, update **`docs/PROJECT_PROGRESS_LOG.md`** (stage status, completed work entry, any ADR/decision changes, and open blockers). Then end with:
> **Gate Check:** Please run the checks in Section 4 above. Reply **"Stage N passed — proceed to Stage N+1"** once verified, or share anything that failed so we fix it first.
