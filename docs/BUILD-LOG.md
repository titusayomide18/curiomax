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
- [x] User confirmed an isolated local session could save a complete 12-answer assessment and retrieve it successfully.
- [x] User confirmed an oversized answer request was rejected with HTTP 413.
- [x] Database rate-limit RPC allow/deny/retry behaviour was verified directly; no request flood was used to force a 429.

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

**Historical next-step list:** superseded by the completed Milestones 3G–3J and the current launch-readiness checklist in docs/LAUNCH-READINESS.md.



**Milestone 3H — Paid-entitlement recovery and SQL regression coverage: LIVE SANDBOX RECOVERY VERIFIED.**

- [x] Investigated a sandbox payment marked `paid` that had no corresponding `paid_reports` entitlement; confirmed the provider transaction ID was recorded.
- [x] Identified the database failure: `ON CONFLICT (session_id)` was ambiguous because `session_id` is also an output variable in the PL/pgSQL function's `RETURNS TABLE` declaration.
- [x] Applied the Supabase function fix using the explicit `paid_reports_session_id_key` constraint. The verified paid attempt then created its missing entitlement with status `pending`; no second payment was required.
- [x] Triggered report generation from the original browser session and confirmed HTTP 200.
- [x] Re-read the report endpoint from that session and confirmed HTTP 200.
- [x] Updated `supabase/schema.sql` and added a reproducible migration plus a manual SQL regression script that checks entitlement creation and idempotency.
- [x] User pulled the repository changes and confirmed typecheck, lint and production build passed.

**Regression-test scope:** `supabase/tests/ensure_paid_report_entitlement.sql` creates isolated fixture rows inside a transaction, calls the entitlement RPC twice for the same verified payment, asserts both calls return the same entitlement and asserts exactly one entitlement exists. It rolls back all fixture data. Run against a non-production project or during a controlled maintenance window.

## Milestone 3G — Checkout retry and duplicate-purchase safeguards: IMPLEMENTED; LOCAL CHECKS PASSED

- [x] Checkout initiation now refuses to create a new attempt when the anonymous session already has a paid report or paid payment attempt.
- [x] Ambiguous Flutterwave create-link failures/timeouts no longer mark the attempt failed. The original pending attempt and reference are retained.
- [x] A retry with an unresolved pending attempt first checks the same transaction reference with Flutterwave. A replacement reference is not created while provider status remains unknown or pending.
- [x] A verified successful reconciliation stops checkout retry and directs the customer back to the existing report.
- [x] Confirmed failed/cancelled attempts with a stored hosted link have that link disabled through Flutterwave before the attempt is marked closed and a replacement checkout can be created.
- [x] Hosted checkout sessions now have a 30-minute provider-side duration and a maximum of three failed payment retries.
- [x] Architecture documentation records the new payment safety behaviour and the manual-reconciliation limitation for unresolved provider states.
- [x] Checkout failure logging contains no payment-attempt identifier or provider response body.
- [x] Signed non-success webhook events are acknowledged without entering the paid-entitlement path.
- [x] Implementation commits: `06c24d2`, `81279fa`, `c0b9539`, `dc9bb87`, `0495553`, `59dbb8f`, `dfdde46`, `3060e34`, `6e8270c`; documentation commits: `43b31c6`, `80c8180`, `5f27c83`, `759c439`.
- [x] User pulled the changes and confirmed typecheck, lint and production build passed.
- [ ] If needed before production, run a focused sandbox regression of paid-session checkout blocking and unresolved/failed checkout reconciliation. Do not create extra paid transactions solely for this test.
- [ ] Do not create extra paid transactions solely to test duplicate-payment scenarios.

**Important operational limitation:** if Flutterwave accepted a checkout-link request but the response was lost and the transaction lookup remains inconclusive, the attempt intentionally stays pending. This prevents an unsafe second charge but may require manual provider-dashboard reconciliation. Do not manually change that attempt to failed until its provider state and hosted link are confirmed closed.


## Working directory

`C:\Users\ayomi\Documents\Code Projects\curioMax\curiomax`


## Milestone 3I — privacy retention and customer data deletion
- Added the `/privacy` policy page and visible retention notice on The Unfiltered You.
- Added a session-cookie-authenticated DELETE endpoint and **Delete my data** controls. A service-role-only, security-invoker RPC atomically removes assessment answers, free snapshot and paid report, clears the anonymous cookie, and scrubs customer email/checkout URL from retained paid transaction records.
- Payment-integrity guard: before deletion, pending Flutterwave attempts are verified; active checkout links are disabled and checked again. If provider state remains pending or ambiguous, deletion is safely deferred rather than risking an orphaned charge.
- Updated the payment-attempt session foreign key to `ON DELETE SET NULL`, preserving verified transaction evidence after assessment deletion.
- Preserved paid report access for the full 30-day post-payment window: unpaid sessions still expire after 24 hours, while a returning verified purchaser can renew access based on the paid transaction timestamp.
- Enabled Supabase Cron with daily jobs: scrub paid email/checkout metadata after 30 days, remove stale non-paid attempts after 37 days, and delete unpaid expired sessions after 7 days or paid session data after 30 days from verified payment.
- Verified the three scheduled jobs are present in `cron.job`, and confirmed the payment-attempt session foreign key is nullable with `ON DELETE SET NULL`.
- Supabase transaction regression test passed: assessment responses and paid reports cascade away while verified transaction evidence survives with session/email/checkout metadata removed. The three scheduled jobs and `ON DELETE SET NULL` relationship were also verified. A follow-up migration aligns paid-session cleanup with the exact 30-day post-payment window. User confirmed local typecheck, lint, production build and the disposable unpaid-session deletion flow.

- [x] User completed a disposable unpaid-session browser test and confirmed the data deletion action.
- [x] Replaced the browser-native confirmation prompt with a branded, accessible curioMax dialog. The dialog clearly distinguishes keeping data from permanent deletion and explains the limited payment-record retention.
- [x] User confirmed the custom dialog flow and local typecheck, lint and production build succeeded.



## Milestone 3J — spoiler-safe sharing (IMPLEMENTED; USER-VERIFIED)

- Added a branded 1200×630 Open Graph share-card image for The Unfiltered You.
- The card is deliberately generic: it promotes the experience without exposing the user's archetype, answers, dimension scores, email or report.
- Added Share experience and Download card actions to the completed free snapshot.
- On browsers that support file sharing, the share action attaches the PNG to the native share sheet with a short curiosity-led message and the public experience URL.
- On browsers without file sharing, it shares the link where possible; on browsers without the Web Share API, it copies the link and downloads the card.
- No answer data or session identifier is placed in the share URL or image.
- [x] User confirmed implementation checks and browser testing are complete, including the share experience.


## Milestone 3K — Launch-readiness audit (DOCUMENTED; BUSINESS/PRODUCTION GATES OPEN)

- [x] Reviewed the repository environment template, catalogue, homepage, metadata, privacy page, checkout initiation and Flutterwave verification path.
- [x] Corrected README stack descriptions that still called implemented Supabase, Groq and Flutterwave integrations planned.
- [x] Added docs/LAUNCH-READINESS.md to distinguish engineering work from commercial/legal/production decisions.
- [x] Recorded the user's approved initial public price of NGN 200 and updated the live product catalogue.
- [x] Identified missing customer-facing operator/support contact and unapproved refund/cancellation terms as live-payment blockers.
- [ ] Owner to decide supported markets/currencies, operator identity/contact and refund policy.
- [ ] Configure and verify Vercel production environment and Flutterwave production webhook only after those decisions are approved.
- [ ] Complete final production-domain metadata, mobile/desktop QA and controlled live-payment smoke test.

**Release rule:** do not enable live payments or publicly promote checkout until all P0 items in docs/LAUNCH-READINESS.md are resolved.


## Milestone 3L — Initial price decision (APPROVED; CATALOGUE UPDATED)

- [x] User approved NGN 200 as the initial public price for The Unfiltered You.
- [x] Updated `products/catalog.ts`; checkout amount is sourced from the product catalogue, so the server-side checkout amount follows the approved price.
- [x] Updated the launch-readiness checklist and removed price from the outstanding owner decisions.
- [ ] Verify NGN 200 is displayed consistently in the customer UI and in a controlled production payment smoke test before public promotion.
