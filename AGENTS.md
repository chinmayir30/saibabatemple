# Project Working Rules — Shiva Sai Baba Temple

Always follow these rules in every session inside this workspace:

## Project Docs (Always Re-Read Relevant File Before Each Stage)
- `docs/END_TO_END_PRODUCTION_BLUEPRINT.md` — locked architecture, schema, security, SEO & cross-flow spec (single source of truth).
- `docs/IMPLEMENTATION_PLAN.md` — executable 10-stage plan with branch names, files & verification gates.
- `docs/STAGE_HANDOFF_PROTOCOL.md` — mandatory 5-part hand-off format & layer test checklist.
- `docs/PROJECT_PROGRESS_LOG.md` — live log of **everything done, in progress, blocked & decided** (**update at the end of every stage and whenever a decision changes!**).
- `docs/SAIBABATEMPLE_MASTER_AUDIT.md` — reference audit of the earlier `bhavyasj05/saibabatemple` repo (do not repeat its bugs).

## Mandatory Stage-Gated Delivery
1. Load and follow the workspace skill **`stage-gated-delivery`** (`.agents/skills/stage-gated-delivery/SKILL.md`) and reference `docs/STAGE_HANDOFF_PROTOCOL.md`.
2. At the end of every stage, update `docs/PROJECT_PROGRESS_LOG.md` and deliver the **5-part hand-off**: (1) what was built & exact tech/files/why, (2) step-by-step commands & dashboard configuration, (3) real test outputs + negative checks, (4) exact user verification steps with PASS/FAIL criteria, and (5) items intentionally left for later stages — then **stop and wait for explicit approval** before starting the next stage.

## 12 Core Engineering & Anti-Hallucination Rules

### Plan & Scope
1. **One Source of Truth:** Keep one locked blueprint/spec doc. Before starting any task, re-read it instead of relying on chat memory.
2. **One Stage / Feature at a Time:** Never build the whole app at once. Finish one piece, test it, get approval, then move on.
3. **Ask, Never Invent:** If a requirement, credential, business rule, or real-world value is missing, **stop and ask** (or mark `<TBD — Day 0>`) — never silently invent it.
4. **Strict Scope Fence:** Touch only the files needed for the current task. Spot another issue? **Report it**, don't silently refactor unrelated code.

### Git & Rollback Safety
5. **Branch Per Stage / Feature:** Never code directly on `main`. Always branch (`stage/01-setup`, `feat/razorpay-webhook`). Merge to `main` **only** after tests pass and the user approves.
6. **Small, Reversible Commits:** Commit each working step with a clear message (`feat:`, `fix:`, `docs:`). Never giant "everything" commits.
7. **Review Diff & Protect Secrets:** Before every commit/push, run `git status` and `git diff --stat`. Never commit `.env*`, API keys, credentials, or debug leftovers. Never run `git push --force`, `git reset --hard`, or delete data without explicit approval.

### Anti-Hallucination & Clean Code
8. **Read Before Writing:** Always inspect existing files, `package.json`, and installed library types/official docs before coding — never guess APIs from memory.
9. **No Fake Done:** No stubbed `{ ok: true }`, hidden `TODO`s, `any`, `@ts-ignore`, `eslint-disable`, or silent `catch {}` fallbacks that hide broken databases/APIs.
10. **Reuse, Don't Duplicate:** One DB client, one auth guard, one API helper, one date/timezone helper.

### Security, Verification & Stop Gates
11. **Never Weaken Security to Debug:** Never loosen DB/Storage rules, CORS, CSP, auth checks, or webhook signatures "just to test." Never log passwords, tokens, or PII.
12. **Proof or `NOT RUN` (Plus 2-Strike Rule):** Every task ends with **real command outputs** (happy path **and** failure/negative tests) + **how the user tests it**. If something wasn't run, write **`NOT RUN — <reason>`**. If a fix fails twice, **stop patching**, diagnose the root cause, and check docs.

## Exact Git Branch Workflow (Windows PowerShell 5.1)

1. **Pull latest `main` & create branch**
   ```powershell
   git checkout main
   git pull origin main
   git checkout -b feat/<short-name>
   ```
   *(For stages, use `stage/01-foundation`, `stage/02-database`, etc.)*
2. **Build & test locally** (fix errors before committing)
   ```powershell
   npm run typecheck; npm run lint; npm test; npm run build
   ```
3. **Inspect what changed** (never skip this!)
   ```powershell
   git status
   git diff --stat
   ```
4. **Stage & commit** (confirm `.env*` / secrets are NOT listed)
   ```powershell
   git add <files>
   git commit -m "feat: <short description>"
   ```
5. **Push branch to GitHub**
   ```powershell
   git push -u origin feat/<short-name>
   ```
6. **Open a Pull Request on GitHub** (`feat/<short-name>` → `main`)
   - Wait for CI checks to turn green.
   - Review the changed files tab & test manually (or on preview URL).
7. **Merge into `main`** *(only after explicit user approval!)*
   - Click **Squash and merge** (1 feature/stage = 1 clean commit on `main`).
   - Delete the remote branch on GitHub.
8. **Clean up locally before the next feature/stage**
   ```powershell
   git checkout main
   git pull origin main
   git branch -d feat/<short-name>
   ```

## Locked Stack Decisions — Shiva Sai Baba Temple
- Next.js 16 (App Router) + React 19 + TypeScript (`strict: true`) + Tailwind CSS v4 + `shadcn/ui` + Zod.
- Hosting: **Firebase App Hosting** (`asia-southeast1` Singapore) — cookie name MUST be strictly **`__session`**. Zero Docker / Express / Multer / server-side `Sharp`.
- Database: **Neon PostgreSQL** (`aws-ap-southeast-1` Singapore) + **Drizzle ORM** using **`pg` Pool** (or WebSocket Pool) — NEVER `neon-http` (no interactive `SELECT ... FOR UPDATE`).
- Auth: **Firebase Authentication** (`browserSessionPersistence` on `/admin` so direct Storage uploads pass `storage.rules`; `__session` cookie for Server Actions/APIs; `revokeRefreshTokens()` on logout/disable).
- Storage: **Firebase Storage** (`us-central1` Always Free tier) + client-side WebP compression (`1600px` + `400px` thumb); private `receipts/` & `backups/` outside `published/`.
- Payments: **Razorpay Orders + Checkout + raw-body HMAC webhook** (exempt webhook from `Origin` check; `INR` only unless FCRA approved; `pdf-lib` + `NotoSans` for `₹`; token-streamed `/api/receipts/[id]` — no `signBlob`).
- Email: **Resend** (`SPF`/`DKIM`/`DMARC`).
- Timezone: Always **`Asia/Kolkata` (IST)**; Financial Year receipts **`SSB-2026-27-0001`**.
- Never silently fall back to fake/sample timings on production DB errors; never invent unconfirmed client data (`<TBD — Day 0>`).
- **Account ownership & handover:** Developer personal accounts may be used strictly as **Dev/Sandbox (Stages 1–9)** with **Razorpay Test Mode (`rzp_test_*`) ONLY**. Live production (Firebase, Neon, Resend, Domain, and **non-transferable live Razorpay KYC**) MUST be created fresh under the **Temple Trust's master email / legal entity** in Stage 10 (see `docs/END_TO_END_PRODUCTION_BLUEPRINT.md` Section 8.1).
- Shell note: This environment uses **Windows PowerShell 5.1** — always give PowerShell-friendly commands (`;`, never `&&` or bash-only flags).
