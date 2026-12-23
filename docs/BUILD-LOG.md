# curioMax — Build Log & Handoff

This is the durable project handoff. Update it at the end of every coding session so work can continue in a fresh chat or with another coding assistant.

## Current status — 2026-12-23

**Milestone 3B — Anonymous sessions and answer persistence: COMPLETE and user-verified.**

- [x] Anonymous server-managed session creation and HTTP-only cookie.
- [x] Validated answer persistence and deterministic result snapshot.
- [x] Refresh recovery and “Continue your experience” flow.
- [x] User confirmed persistence and resume work. Do not repeat these tests without a relevant code change.

**Milestone 3C — Paid report and payment lifecycle: SANDBOX END-TO-END TEST PASSED.**

- [x] Supabase payment/report tables created with RLS and service-role-only access.
- [x] Groq structured-output report generator implemented with runtime validation and a repair attempt.
- [x] Flutterwave hosted checkout, callback verification and webhook verification implemented.
- [x] User completed a sandbox checkout and confirmed the full paid report displayed successfully on 2026-12-23.
- [x] Existing paid report was retrieved successfully from Supabase without another charge or Groq generation.

**Milestone 3D — Report readability: IMPLEMENTED; LOCAL CHECKS PASSED.**

- [x] Summary-first report layout with four dimension indicators and four practical playbook actions near the top.
- [x] Communication, decision-making, strengths and friction-point details are collapsed by default.
- [x] Groq output target reduced to approximately 400–550 words with tighter field limits.
- [x] User pulled the changes and confirmed typecheck, lint and production build passed.

**Milestone 3E — Payment entitlement and report-generation resilience: IMPLEMENTED; LOCAL CHECKS AND RETRIEVAL TEST PASSED.**

- [x] Atomic, server-role-only database function creates/returns an entitlement only for a payment attempt already marked paid.
- [x] Payment verification repairs a missing entitlement on an already-paid attempt.
- [x] Concurrent callback/webhook verification converges on one paid attempt and entitlement.
- [x] Pending provider states remain pending; only explicit failed/cancelled states are finalized.
- [x] Atomic report-generation claims include attempt counts and a five-minute stale-generation lease.
- [x] Completion/failure updates are scoped to the generation attempt, preventing stale workers from overwriting newer attempts.
- [x] Both database functions verified as SECURITY INVOKER; anon/authenticated cannot execute them; service_role can.
- [x] Supabase security/performance/health checks returned no warning-or-higher findings.
- [x] User ran `npm run typecheck`, `npm run lint` and `npm run build`; all passed.
- [x] User confirmed the existing completed report loads successfully from the stored entitlement.

**Milestone 3F — Distributed API abuse protection: IMPLEMENTED; TYPECHECK, LINT AND PRODUCTION BUILD PASSED.**

- [x] Added an atomic Postgres fixed-window rate limiter shared across serverless instances.
- [x] Rate-limit bucket keys are HMAC digests; raw IP addresses and session IDs are not stored.
- [x] Added IP and anonymous-session limits for session creation, answer reads/writes, checkout, report reads/generation and payment callbacks.
- [x] Protected routes fail closed if the rate-limit service is unavailable or a trusted production client IP cannot be identified.
- [x] Payment callback verification and failed/cancelled state updates are bound to the owning anonymous session.
- [x] Added streamed request-body byte limits for checkout, answer updates and signed Flutterwave webhooks.
- [x] Report-generation rate-limit responses now surface a retry action in the customer UI; the per-session window allows recovery attempts without making Groq generation unbounded.
- [x] Removed database/provider response bodies and provider error messages from server logs to avoid accidental PII or payload leakage.
- [x] Kept Flutterwave webhooks exempt from IP limits so provider retries are not blocked; signature verification and provider-side transaction verification remain mandatory.
- [x] Added opportunistic cleanup of rate-limit state older than 48 hours.
- [x] Applied the Supabase migration and verified the atomic counter allows requests up to the configured threshold, rejects the next request and returns a retry interval.
- [x] User pulled the latest main and confirmed `npm run typecheck`, `npm run lint` and `npm run build` all passed on 2026-12-23.
- [x] User confirmed the existing paid report still retrieves after the rate-limit changes, using the original browser session; no new payment was made.
- [ ] Run an isolated local API smoke test for a normal answer write/read and oversized-body rejection. The database rate-limit RPC's allow/deny/retry behavior was already verified directly; avoid hammering the live route to force a 429.

**Milestone 3F implementation commits**
- `5087609` — add distributed rate limiter and bounded JSON reader.
- `255b322`, `19983c3`, `2d54996` — protect session, answer and checkout endpoints.
- `09fd055`, `2a8f3ee`, `c262338` — protect report, webhook and callback routes.
- `54e79a3` — add rate-limit table and atomic RPC to schema source.
- `47cdef1`, `4e057f9`, `d22aa09` — validate client IP headers and bind payment callback updates to session ownership.
- `6afd5ff`, `15c0e52` — preserve report retry headroom and surface rate-limit errors in the UI.
- `35c7d08`, `21718b8` — reduce server logs to non-sensitive status information.
- `6afd5ff`, `15c0e52` — preserve report retry headroom and surface rate-limit errors in the UI.
- `675921b`, `6756550`, `9482712`, `d3dee42` — update limits, architecture and handoff documentation.

**Next after Milestone 3F verification**

1. Complete the isolated local API smoke test for answer write/read and 413 handling; do not repeat the already-passed session persistence, report retrieval or payment purchase tests unless relevant code changes.
2. Review remaining callback/payment edge cases and logging.
3. Decide retention/deletion, production price/currency, refund and support terms.
4. Reconcile catalogue status and customer-facing availability copy.
5. Design the share-card and WhatsApp Status flow: spoiler-safe headline/keywords, branded image, optional share link, and clear privacy controls. This is planned, not implemented yet.
6. Configure Vercel production environment and Flutterwave webhook; run sandbox deployment smoke tests.
7. Complete mobile/desktop QA and a final purchase-to-report walkthrough.



**Milestone 3E commits**
- `d1f3783` — payment entitlement idempotency and report generation lease logic.
- `2e6c58c` — stale report generation recovery and attempt-scoped completion.
- `ac9c4bb` — document database RPC functions in schema source.
- `87235e8` — update build log and handoff.

The user works in VS Code on Windows / PowerShell. Project path:
`C:\Users\ayomi\Documents\Code Projects\curioMax\curiomax`.

## Latest Milestone 3B notes
- The session token is 256-bit random data; only its SHA-256 digest is stored in Postgres.
- The browser receives only an HTTP-only, SameSite=Lax cookie (Secure in production).
- Session and answer tables have RLS enabled and no Data API privileges for `anon` or `authenticated`; trusted server access uses the server-only service role.
- One response row per session stores the validated answer map and deterministic result snapshot.
- Session expiry/retention duration remains configurable and is not hard-coded until the user approves a retention policy.
- The dedicated Supabase project is live; schema is applied and access controls were verified. `locallobby` is paused; `homfort-dev` was not modified.

## Previous milestone
**Milestone 2 — The Unfiltered You playable assessment: COMPLETE**

- [x] Fresh GitHub repository and product strategy established.
- [x] Architecture and trust boundaries documented.
- [x] Next.js App Router + TypeScript scaffold committed.
- [x] Responsive dark editorial homepage and modular experience catalogue.
- [x] Environment-variable template and secret exclusions committed.
- [x] Local dependencies installed; development server and homepage verified.
- [x] Local TypeScript typecheck, ESLint and production build passed for the initial scaffold.
- [x] The Unfiltered You route and 12-question assessment flow implemented.
- [x] Four-dimension deterministic scoring and four non-clinical reflection archetypes implemented.
- [x] Free snapshot includes strengths, directional dimension indicators and a reflection prompt.
- [x] First experience linked from homepage; remaining catalogue items remain Coming soon.
- [x] User revised `products/unfiltered-you.ts` and reports that `npm run build` now passes.
- [x] User reports the complete experience has been tested and works correctly, including the assessment flow.
- [ ] Confirm the latest GitHub changes are pulled into the local workspace if not already done.
- [ ] Review the experience on mobile and desktop at final responsive sizes.
- [ ] Deploy to Vercel.

## Latest user-confirmed status
On 2026-12-23, the user confirmed that they made changes to `products/unfiltered-you.ts`, fixed the production build, and tested the experience successfully. The current GitHub version of that file was inspected during handoff maintenance. Treat the current `main` branch as the source of truth. Do not revert the user's revised questions, archetype copy, or scoring implementation.

The user works in VS Code on Windows / PowerShell. Project path:
`C:\Users\ayomi\Documents\Code Projects\curioMax\curiomax`.

## Product and technical decisions
- Brand/repository: curioMax / titusayomide18/curiomax.
- Audience: global.
- Positioning: polished, curiosity-driven, shareable digital experiences; AI is an implementation detail.
- Commercial model: low-cost one-time purchase per experience. Catalogue NGN prices are placeholders, not final international pricing.
- Funnel: complete experience first, then show a clear unlock offer; verify payment server-side before releasing a paid report.
- Accounts: no forced account creation in the initial anonymous flow.
- Isolation: each browser/device receives its own independent server-managed session; no invasive fingerprinting.
- AI: hybrid approach. Deterministic scoring for structured assessments; AI for useful narrative and personalization.
- AI keys: separate per-product key references can help attribution and revocation, but do not guarantee independent provider rate limits. Keep keys server-side and enforce application-level quotas/backpressure.
- Payments: Flutterwave is the current candidate; verify current API and webhook documentation before integration.
- Hosting: Vercel.
- Database: Supabase.
- First experience: The Unfiltered You, an entertainment/self-reflection snapshot, not a clinical or validated psychological assessment.
- Product roadmap is in `docs/PRODUCT-STRATEGY.md`; architecture and security boundaries are in `docs/ARCHITECTURE.md`.

## Current implementation boundaries
The Unfiltered You assessment now creates an anonymous server-managed session and persists validated answers plus the deterministic result snapshot. It does not yet call an AI provider, accept payment, or generate a paid report. The UI transparently states that extended reports and payment are not available yet. Do not imply those integrations exist.

## Key files
- `products/catalog.ts` — catalogue metadata and starter prices.
- `products/unfiltered-you.ts` — questions, dimensions, deterministic scoring and archetype copy.
- `app/experiences/the-unfiltered-you/page.tsx` — route metadata and page entry.
- `app/experiences/the-unfiltered-you/unfiltered-you.tsx` — client-side assessment flow and result UI.
- `app/page.tsx` — homepage and catalogue.
- `app/globals.css` — global and experience styling.
- `docs/PRODUCT-STRATEGY.md` — product positioning, monetization and roadmap.
- `docs/ARCHITECTURE.md` — sessions, AI, payment and data architecture.
- `docs/BUILD-LOG.md` — this handoff.

## Coding-session rules
1. Inspect the current repository before editing; never assume old chat context is more current than GitHub.
2. Read this file, `docs/PRODUCT-STRATEGY.md`, and `docs/ARCHITECTURE.md` before significant implementation.
3. Work in small, coherent milestones.
4. Preserve user changes; inspect diffs before overwriting files.
5. Run lint, typecheck and production build where available. Distinguish user-reported verification from checks independently run.
6. Never claim deployment or integration succeeded without verification.
7. Keep secrets out of source control and client bundles.
8. Update this log at the end of every milestone with changed files, decisions, verification, known issues and the next exact task.
9. Keep user instructions practical and sequential for Windows PowerShell / VS Code.

## Current milestone
**Milestone 3A — The Unfiltered You paid report specification: DRAFT COMPLETE**

- [x] Inspected the latest `main` versions of the assessment engine, client flow, catalogue, product strategy and architecture.
- [x] Confirmed the current assessment has 12 questions, four dimensions and four deterministic archetypes.
- [x] Created `docs/UNFILTERED-YOU-REPORT-SPEC.md` with the paid deliverable, report structure, structured output contract, AI/deterministic boundaries, validation, safety, lifecycle, failure handling and unresolved privacy decisions.
- [ ] User review/approval of report content, privacy/retention and pricing.
- [ ] After approval, begin Milestone 3B: anonymous sessions and answer persistence.

## Latest repository observations
- The current `products/catalog.ts` on GitHub marks `the-unfiltered-you` as `live`; preserve this current user-authored state unless the user directs otherwise.
- The current assessment UI still says payment and extended reports are not available yet. The `live` catalogue status and this UI copy should be reconciled before public launch; do not silently change either during report-spec work.
- The current client assessment keeps answers in local React state and does not persist them server-side.
- The latest `products/unfiltered-you.ts` on `main` is the source of truth. Preserve its questions, scoring and archetype copy.

## Current milestone handoff
Milestone 3A specification is committed in `docs/UNFILTERED-YOU-REPORT-SPEC.md`. It defines a roughly 700–1,000 word report with seven sections, a structured JSON contract, runtime validation requirements, deterministic score ownership, AI generation constraints, idempotent payment/generation lifecycle and failure handling.

Important unresolved product decisions:
1. Approve or revise the seven paid report sections and depth.
2. Set anonymous session, raw-answer and report retention periods; decide deletion and recovery behaviour.
3. Confirm launch pricing and international currency approach. Existing NGN catalogue values are placeholders.
4. Reconcile the catalogue's current `live` status with the assessment UI's “payment and extended reports are not available yet” notice before public launch.

## Product and technical decisions
- Brand/repository: curioMax / titusayomide18/curiomax.
- Audience: global.
- Positioning: polished, curiosity-driven, shareable digital experiences; AI is an implementation detail.
- Commercial model: low-cost one-time purchase per experience. Catalogue NGN prices are placeholders, not final international pricing.
- Funnel: complete experience first, then show a clear unlock offer; verify payment server-side before releasing a paid report.
- Accounts: no forced account creation in the initial anonymous flow.
- Isolation: each browser/device receives its own independent server-managed session; no invasive fingerprinting.
- AI: hybrid approach. Deterministic scoring for structured assessments; AI for useful narrative and personalization.
- AI keys: separate per-product key references can help attribution and revocation, but do not guarantee independent provider rate limits. Keep keys server-side and enforce application-level quotas/backpressure.
- Payments: Flutterwave is the current candidate; verify current API and webhook documentation before integration.
- Hosting: Vercel.
- Database: Supabase.
- First experience: The Unfiltered You, an entertainment/self-reflection snapshot, not a clinical or validated psychological assessment.
- Product roadmap is in `docs/PRODUCT-STRATEGY.md`; architecture and security boundaries are in `docs/ARCHITECTURE.md`.

## Current implementation boundaries
The Unfiltered You assessment currently runs client-side and produces a free deterministic snapshot. It does not yet persist answers, create anonymous server sessions, call an AI provider, accept payment, or generate a paid report. Do not imply those integrations exist.

## Key files
- `products/catalog.ts` — catalogue metadata and starter prices.
- `products/unfiltered-you.ts` — questions, dimensions, deterministic scoring and archetype copy.
- `app/experiences/the-unfiltered-you/page.tsx` — route metadata and page entry.
- `app/experiences/the-unfiltered-you/unfiltered-you.tsx` — client-side assessment flow and result UI.
- `app/page.tsx` — homepage and catalogue.
- `app/globals.css` — global and experience styling.
- `docs/PRODUCT-STRATEGY.md` — product positioning, monetization and roadmap.
- `docs/ARCHITECTURE.md` — sessions, AI, payment and data architecture.
- `docs/UNFILTERED-YOU-REPORT-SPEC.md` — paid report product and generation contract.
- `docs/BUILD-LOG.md` — this handoff.

## Coding-session rules
1. Inspect the current repository before editing; never assume old chat context is more current than GitHub.
2. Read this file, `docs/PRODUCT-STRATEGY.md`, and `docs/ARCHITECTURE.md` before significant implementation.
3. Work in small, coherent milestones.
4. Preserve user changes; inspect diffs before overwriting files.
5. Run lint, typecheck and production build where available. Distinguish user-reported verification from checks independently run.
6. Never claim deployment or integration succeeded without verification.
7. Keep secrets out of source control and client bundles.
8. Update this log at the end of every coding session with changed files, decisions, verification, known issues and the next exact task.
9. Keep user instructions practical and sequential for Windows PowerShell / VS Code.



## Milestone 3C — Flutterwave checkout integration: IMPLEMENTED, LOCAL VERIFICATION PENDING
- Added server-only Flutterwave checkout creation, provider transaction verification, webhook hash verification, callback handling and report generation/retrieval endpoints.
- Added customer email capture and hosted checkout/report delivery UI to The Unfiltered You result screen.
- Added pending checkout URL and customer email fields plus a unique pending-payment guard to the schema source; matching SQL has been applied to the Supabase project.
- Checkout price comes from the server-side product catalogue (currently NGN 300 placeholder). Do not use live credentials or enable production checkout until pricing and launch policies are approved.
- Local lint, typecheck, production build and Flutterwave sandbox tests are still required.
