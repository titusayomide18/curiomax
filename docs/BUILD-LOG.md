# curioMax — Build Log & Handoff

This is the durable project handoff. Update it at the end of every coding session so work can continue in a fresh chat or with another coding assistant.

## Current status — 2026-12-23

**Milestone 3B — Anonymous sessions and answer persistence: COMPLETE and user-verified.**

- [x] Anonymous server-managed session creation and HTTP-only cookie.
- [x] Validated answer persistence and deterministic result snapshot.
- [x] Refresh recovery and “Continue your experience” flow.
- [x] User confirmed persistence and resume work. Do not repeat these tests without a relevant code change.

**Milestone 3C — Paid report and payment lifecycle: FIRST END-TO-END SANDBOX TEST PASSED.**

- [x] Supabase `payment_attempts` and `paid_reports` tables created with RLS and service-role-only access.
- [x] Groq structured-output report generator implemented with runtime validation and a repair attempt.
- [x] Flutterwave hosted checkout, callback verification and webhook verification implemented.
- [x] Verified payment creates a report entitlement; report generation can be retried without another charge.
- [x] User completed a sandbox checkout and confirmed the full report displayed successfully on 2026-12-23.
- [x] User feedback: the report was too long and could overwhelm some readers.
- [ ] Latest report-readability changes below still require local typecheck, lint, build and browser review.

**Milestone 3D — Report readability: IMPLEMENTATION PUSHED, LOCAL VERIFICATION PENDING.**

- [x] Reworked the report page into a summary-first experience.
- [x] Added the four dimension indicators and surfaced the four practical playbook actions near the top.
- [x] Moved communication, decision-making, strengths and friction-point explanations into collapsed-by-default sections.
- [x] Reduced the generation target from 700–1,000 words to approximately 400–550 words and tightened runtime field limits.
- [x] Updated the report specification to reflect progressive disclosure.
- [ ] User to pull latest main, run checks, and inspect the report on desktop and mobile.
- [ ] If the layout feels right, test a newly generated report. Existing stored reports retain their old content and will not be regenerated automatically.

**Latest commits for Milestone 3D**
- `166f0dc` — summary-first report layout and expandable detail sections.
- `69c6219` — concise Groq output target and stricter field limits.
- `e4be206` — report presentation styles.
- `ccb2ef7` — report specification update.

**Milestone 3E — Payment entitlement and report-generation resilience: IMPLEMENTED; LOCAL VERIFICATION PENDING.**

- [x] Added an atomic, server-role-only database function that creates/returns a paid-report entitlement only for a payment attempt already marked paid.
- [x] Payment verification now ensures entitlement even when the attempt was marked paid by an earlier callback/webhook but entitlement creation previously failed.
- [x] Concurrent callback/webhook verification converges on the same paid attempt and entitlement.
- [x] Provider states such as pending no longer get incorrectly recorded as failed; only explicit failed/cancelled states are finalized as such.
- [x] Added an atomic report-generation claim function with incrementing attempt counts and a five-minute stale-generation lease.
- [x] Completion/failure updates are tied to the generation attempt number so an expired worker cannot overwrite a newer attempt.
- [x] Verified both database functions are SECURITY INVOKER; anon/authenticated cannot execute them; service_role can.
- [x] Supabase project security/performance/health issue checks returned no warning-or-higher findings.
- [ ] User to pull and run typecheck, lint and production build.
- [ ] Re-test existing paid report retrieval and a fresh sandbox payment after local checks. No new charge is needed to validate already-paid report access.

**Milestone 3E commits**
- `d1f3783` — payment entitlement idempotency and report generation lease logic.
- `2e6c58c` — stale report generation recovery and attempt-scoped completion.
- `ac9c4bb` — document database RPC functions in schema source.

**Next after readability**
1. Fix report-generation concurrency/idempotency edge cases and stale `generating` recovery.
2. Reconcile payment verification idempotency so a verified payment always has a report entitlement, including after partial database failure.
3. Add rate limiting, abuse protection and operational logging that never records secrets or raw answers.
4. Decide retention/deletion, production price/currency and refund/support terms before live payments.
5. Configure Vercel production environment and complete production smoke tests.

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
