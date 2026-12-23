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
- `675921b`, `6756550`, `9482712`, `d3dee42` — update limits, architecture and handoff documentation.

**Historical next-step list:** superseded by the completed Milestones 3G–3J and the current launch-readiness checklist in docs/LAUNCH-READINESS.md.

## Working directory

`C:\Users\ayomi\Documents\Code Projects\curioMax\curiomax`

## Milestone 3I — Privacy retention and customer data deletion

- Added the `/privacy` policy page and visible retention notice.
- Added a session-cookie-authenticated DELETE endpoint and **Delete my data** controls. A service-role-only RPC atomically removes assessment answers, free snapshot and paid report, clears the anonymous cookie, and scrubs customer email/checkout URL from retained paid transaction records.
- Before deletion, pending Flutterwave attempts are verified; active checkout links are disabled and checked again. Ambiguous provider states safely defer deletion.
- Verified payment evidence survives assessment deletion with session/email/checkout metadata scrubbed.
- Paid report access is preserved for 30 days after payment; unpaid sessions expire after 24 hours and are deleted after the retention window.
- Supabase Cron daily jobs handle cleanup and metadata scrubbing.
- [x] User completed a disposable unpaid-session browser test and confirmed data deletion.
- [x] User confirmed the branded accessible confirmation dialog and local typecheck, lint and production build.

## Milestone 3J — Spoiler-safe sharing (IMPLEMENTED; USER-VERIFIED)

- [x] Added a branded 1200×630 Open Graph share-card image.
- [x] Share card is generic and does not expose archetype, answers, scores, email or report.
- [x] Added Share experience and Download card actions to the completed free snapshot.
- [x] Uses native file sharing when supported; falls back to link sharing or copy-and-download.
- [x] User confirmed implementation checks and browser testing, including sharing.

## Milestone 3K — Launch-readiness audit (DOCUMENTED; BUSINESS/PRODUCTION GATES OPEN)

- [x] Reviewed repository environment template, catalogue, homepage, metadata, privacy page, checkout initiation and Flutterwave verification.
- [x] Corrected README stack descriptions and added docs/LAUNCH-READINESS.md.
- [x] Recorded the approved NGN 200 initial public price and updated the product catalogue.
- [x] Identified operator/support contact and refund/cancellation terms as live-payment blockers.
- [x] User approved Nigeria-first as the initial launch market on 2026-12-23.
- [ ] Confirm Flutterwave production eligibility, payment methods and settlement details for Nigeria.
- [ ] Resolve exact public operator name, support contact and final refund wording/process.
- [ ] Configure Vercel production environment and Flutterwave production webhook after the remaining decisions are approved.
- [ ] Complete production-domain metadata, mobile/desktop QA and controlled live-payment smoke test.

## Milestone 3L — Initial price decision (APPROVED; CATALOGUE UPDATED)

- [x] User approved NGN 200 as the initial public price for The Unfiltered You.
- [x] `products/catalog.ts` uses the approved price; the customer checkout button and server-side Flutterwave amount both derive from the catalogue.
- [x] Launch-readiness checklist records the approved price and removes it from outstanding owner decisions.
- [ ] Verify the amount/currency in a controlled production payment smoke test before public promotion.

## Milestone 3M — Initial launch market (APPROVED; DOCUMENTED)

- [x] User approved a Nigeria-first initial launch on 2026-12-23.
- [x] Initial pricing and checkout currency remain NGN; the product must not claim international payment availability at launch.
- [x] Launch-readiness checklist records Nigeria-first and adds production-provider eligibility, payment-method and settlement verification as a P0 gate.
- [ ] Reassess international expansion only after Nigerian payment conversion, provider reliability, fees and support load are understood.

## Milestone 3N — Refund-policy baseline (APPROVED; LEGAL/OPERATIONAL WORDING PENDING)

- [x] User approved the proposed refund-policy baseline on 2026-12-23, subject to legal review.
- [x] Refund verified payments if the purchased report cannot be delivered after reasonable recovery attempts.
- [x] Refund duplicate successful charges.
- [x] Do not promise a blanket change-of-mind refund for a successfully delivered digital report; preserve all rights required by applicable consumer law.
- [ ] Define what constitutes reasonable recovery attempts, customer support/refund request channel, evidence/reconciliation steps and processing expectations.
- [ ] Review and publish customer-facing refund/cancellation terms only after operator identity and support contact are established and applicable legal requirements are checked.

## Milestone 3O — Initial operating identity (DECIDED; PUBLIC DETAILS PENDING)

- [x] User chose to operate curioMax initially under their existing personal identity rather than a separate registered business identity.
- [x] User selected **MaxFlow Codes** as the public-facing operating/brand name.
- [x] MaxFlow Codes is recorded as a trading/brand name, not represented as a separately registered legal entity.
- [x] This is an initial operating choice, not a representation that all legal, tax, consumer-protection or payment-provider requirements have been satisfied.
- [ ] Confirm legally required operator details for customer-facing policies and a monitored customer-support contact.
- [ ] Verify applicable Nigerian requirements and Flutterwave production onboarding/merchant-display requirements before enabling live payments.


## Milestone 3P — Customer-support contact selected (ACCESS AND MONITORING CONFIRMED)

- [x] User provided **maxflowcodes@gmail.com** as the intended customer-support contact for curioMax / MaxFlow Codes.
- [x] User confirmed full access to the inbox and ability to monitor it regularly.
- [x] Support contact is approved for customer-facing use; publish it consistently in the site, Terms, Privacy Policy and refund/support instructions when those pages are finalized.
- [x] Keep legally required operator identity details separate from the public-facing MaxFlow Codes brand name.


## Milestone 3Q — Customer policy drafting (INTERNAL DRAFTS PREPARED; PUBLICATION BLOCKED)

- [x] Prepared internal draft Privacy Policy, Terms of Service and Refund/Cancellation Policy in `docs/POLICY-DRAFTS.md`.
- [x] Drafts reflect the selected MaxFlow Codes operating brand, confirmed support inbox, Nigeria-first market, NGN 200 initial price, Flutterwave hosted checkout, anonymous sessions, AI report generation and currently implemented retention/deletion design.
- [x] Refund wording preserves mandatory consumer rights and does not make a blanket claim that all digital purchases are non-refundable.
- [x] User confirmed the legal operator name as **Titus Ayomide**; policy drafts now identify him as operator.
- [x] MaxFlow Codes remains the public-facing operating brand, not a separate registered entity.
- [ ] Confirm the appropriate residence/place-of-business disclosure before publication.
- [x] Flagged provider contracting entities, processing locations/international transfers, age eligibility and actual refund processing workflow for verification.
- [ ] Confirm the appropriate residence/place-of-business disclosure and obtain Nigerian legal review.
- [ ] Verify provider processing/transfer information and actual production retention/backups/log behaviour.
- [ ] Implement and publish the approved Terms and Refund pages; update the existing Privacy page only after all required disclosures are complete.
- [ ] Do not enable live payments until the P0 legal, commercial and production gates in `docs/LAUNCH-READINESS.md` are closed.
