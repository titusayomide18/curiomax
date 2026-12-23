# curioMax — Build Log & Handoff

This is the durable project handoff. Update it at the end of every coding session so work can continue in a fresh chat or with another coding assistant.

## Current milestone
**Milestone 3B — Anonymous sessions and answer persistence: COMPLETE**

- [x] Fixed Supabase REST response handling so successful empty `return=minimal` responses are not incorrectly parsed as JSON.
- [x] User verified that answer persistence succeeds (`PUT 200`) and saved answers can be retrieved after refresh (`GET 200`).
- [x] Improved the intro state to wait for session restoration and show “Continue your experience” when saved progress exists.
- [x] User verified the returning-user button and resume flow work correctly.
- [ ] Run final lint, typecheck and production build after the latest changes; deeper session isolation, expiry and abuse tests remain pre-launch work.
- [ ] Configure production Vercel environment variables before deployment.

- [x] Inspected the current repository and the latest assessment/product contracts.
- [x] Created dedicated `curioMax` Supabase project in `titusayomide18's Org` on the Free plan (London / `eu-west-2`); paused `locallobby` with user approval to free the project slot.
- [x] Reviewed current Supabase anonymous-auth, SSR, RLS and security guidance. Chose application-managed opaque sessions rather than Supabase anonymous Auth users to preserve the existing HTTP-only-cookie architecture.
- [x] Added `docs/SESSION-PERSISTENCE-DESIGN.md`.
- [x] Added reviewable SQL draft at `supabase/schema.sql`.
- [x] Applied `supabase/schema.sql`; verified both tables, RLS and role privileges.
- [x] Added server-only REST helper, opaque cookie/session creation route, answer GET/PUT routes and client-side save/restore integration.
- [ ] Configure local and Vercel `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] Run lint, typecheck, production build and end-to-end tests for session isolation, expiry, answer validation and unauthorized access.

## Milestone 3C — Paid report and payment foundation: IN PROGRESS\n\n- [x] Added `payment_attempts` and `paid_reports` tables to the Supabase project.\n- [x] Verified both tables have RLS enabled; `anon` and `authenticated` cannot select; `service_role` can select.\n- [x] Added a server-only Groq report generator using strict JSON Schema output, application-level validation, one repair attempt and deterministic identity attachment.\n- [x] Added unique provider references, unique transaction IDs, one report per session, and one report per payment attempt.\n- [x] Added status and completion consistency constraints.\n- [ ] Implement server-side Flutterwave checkout creation, webhook signature verification and transaction verification.\n- [ ] Configure `GROQ_API_KEY` locally and test report generation against representative answer patterns.\n- [ ] Connect report generation to the verified-payment lifecycle with persisted idempotency and report retrieval.\n- [ ] Confirm launch price/currency and retention/deletion policy before enabling checkout publicly.\n\n## Latest Milestone 3B notes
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
