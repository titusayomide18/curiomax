# curioMax — Launch Readiness

Last reviewed: 23 December 2026

This checklist separates engineering completion from decisions that must be made by the product owner. A passing sandbox test is not permission to accept live payments.

## Current release position

The Unfiltered You is functionally implemented through anonymous sessions, saved answers, deterministic free results, paid AI reports, Flutterwave sandbox checkout, report recovery, abuse controls, deletion/retention, and spoiler-safe sharing.

**Release status: NOT READY FOR LIVE PAYMENTS.** The remaining blockers are primarily commercial, operational, legal/contact, and production-environment decisions—not another experience build.

## P0 — Must resolve before enabling live payments

- [x] Approve the initial launch market: Nigeria-first. Initial customer-facing pricing and checkout currency are NGN; do not advertise international payment availability at launch.
- [x] Approve the initial public price for The Unfiltered You: NGN 200. The catalogue uses this amount; verify the displayed amount and currency in the controlled production smoke test.
- [x] Approve the refund-policy baseline, subject to legal review: refund verified payments when the purchased report cannot be delivered after reasonable recovery attempts; refund duplicate successful charges; do not promise refunds merely because a successfully delivered digital report is no longer wanted, subject always to applicable consumer law and statutory rights.
- [x] Decide the initial operating identity: curioMax will initially operate under the owner's existing personal identity, not a separate registered business identity. **MaxFlow Codes** is the chosen public-facing operating/brand name; do not represent it as a separately registered legal entity.
- [ ] Confirm Flutterwave's current production eligibility, supported customer/payment methods and settlement arrangements for the Nigerian launch. Do not imply payment methods are available until verified in the production account.
- [ ] Turn the approved refund baseline into clear customer-facing terms, including how customers request help/refunds, the monitored support channel, processing expectations and treatment of pending/unconfirmed payments.
- [x] Confirm legal operator name: **Titus Ayomide**. Use **MaxFlow Codes** as the operating/brand name; do not represent it as a separate registered entity.
- [ ] Confirm whether the working location descriptor Gwarimpa 1, Abuja, FCT, Nigeria is legally sufficient, or obtain an appropriate more precise public business address without exposing a private residential address unnecessarily.
- [x] User confirmed full access to **maxflowcodes@gmail.com** and availability to monitor it; approved as the intended public customer-support/refund contact. Publish it consistently across the site and policies after the final policy wording is approved.
- [ ] Complete and legally review the internal policy drafts in `docs/POLICY-DRAFTS.md`; do not publish them yet. The legal operator name is confirmed as Titus Ayomide; the legal sufficiency of the working location descriptor (Gwarimpa 1, Abuja, FCT, Nigeria) and provider processing/transfer details still require verification.
- [ ] Implement the approved Terms of Service and customer-facing refund policy pages, and revise `/privacy` with the completed controller identity, contact details, data-subject rights, AI processing disclosure and verified provider/retention details.
- [ ] Configure the production domain and NEXT_PUBLIC_APP_URL to the exact HTTPS origin.
- [ ] Configure production Supabase, Groq and Flutterwave credentials in Vercel. Keep all secrets server-side; never put service-role, Groq or Flutterwave secret keys in NEXT_PUBLIC_* variables.
- [ ] Configure the Flutterwave production webhook URL and secret hash, then verify webhook delivery and server-side transaction verification using the production account's supported process.
- [ ] Confirm the curioMax Vercel project is on a plan permitted for commercial use. The currently surfaced Vercel team is Hobby and no curiomax project appeared in the connected project listing; verify the actual deployment/account scope. Vercel's Hobby terms restrict use to personal/non-commercial use.
- [ ] Confirm Vercel production deployment uses the intended branch and environment scopes; preview and development must not accidentally use live payment credentials.
- [ ] Run the final production smoke test with a deliberately low-value controlled purchase, and verify the transaction in Flutterwave before public promotion.

## P1 — Must pass before public promotion

- [ ] Run typecheck, lint and production build on the final commit.
- [ ] Verify the Open Graph image renders at the production URL and social preview metadata resolves against the production domain.
- [ ] Test the full journey on a current Android browser and iPhone Safari: start, answer, refresh/resume, free result, checkout, return, paid report, share and delete.
- [ ] Test desktop share/download fallback and mobile native share sheet.
- [ ] Verify the checkout amount/currency, customer receipt email, merchant display name and statement descriptor shown by Flutterwave.
- [ ] Verify the privacy page, retention language and deletion control are accessible before and after purchase.
- [ ] Confirm production error monitoring and payment reconciliation ownership. Unresolved provider states intentionally block replacement checkout; someone must be responsible for dashboard reconciliation.
- [ ] Prepare a support runbook for: paid but report pending, duplicate webhook, customer closes checkout, ambiguous checkout creation, refund request, and deletion blocked by unresolved payment.
- [ ] Verify the public catalogue marks only genuinely available experiences as live. Keep future experiences clearly unavailable.

## P2 — After controlled launch

- [ ] Track funnel events without collecting answer content: experience start, completion, checkout opened, verified payment, report completed, share action and deletion.
- [ ] Track payment conversion, report-generation failure rate, provider fees, AI cost per completed paid report, refund rate and share rate.
- [ ] Set alert thresholds and a daily reconciliation routine before increasing traffic.
- [ ] Review the first real customer support cases and funnel data before changing price or building another experience.
- [ ] Reassess international expansion only after Nigerian payment conversion, provider reliability, fees and support load are understood.

## Current implementation facts

- First experience: The Unfiltered You; 12 questions and a non-clinical self-reflection snapshot.
- Initial launch market: Nigeria-first; NGN checkout/pricing. International availability is not promised at launch.
- Initial operating identity decision: use the owner's existing personal identity; no separate business identity is planned for the initial launch. Public-facing operating/brand name: **MaxFlow Codes** (not represented as a separately registered legal entity).
- Payment provider: Flutterwave hosted checkout; current tested integration is sandbox.
- Approved initial public price: NGN 200. Revisit only using real conversion, provider-fee and AI-cost data.
- Approved refund-policy baseline: refund a verified payment if the purchased report cannot be delivered after reasonable recovery attempts; refund duplicate successful charges; no blanket change-of-mind refund promise for a successfully delivered digital report, subject to applicable law and statutory rights. Customer-facing wording and operational process remain to be finalized.
- Customer-support contact selected and access/monitoring confirmed: maxflowcodes@gmail.com.
- Anonymous sessions; no customer account required.
- Free snapshot and paid report data retention/deletion are documented in the privacy page and architecture handoff.
- The report is generated only after server-side payment verification and is persisted for recovery.
- Share card and share URL contain no answer, archetype, score, email or session identifier.

## Owner decisions still needed

Engineering can prepare the deployment and test process, but must not invent these business choices:

1. Approved residence/place-of-business disclosure for customer-facing policies. Legal operator: Titus Ayomide; operating/brand name: MaxFlow Codes; support inbox: maxflowcodes@gmail.com.
2. Final customer-facing refund/cancellation wording and support process, based on the approved baseline and legal review.
3. Confirmation of Flutterwave production eligibility, available payment methods, refund workflow and settlement details for the Nigerian launch.


## Provider and hosting verification addendum — 23 December 2026

- **Vercel Hobby is not an acceptable production plan for curioMax's paid commercial service.** Current Vercel Terms of Service limit Hobby to personal/non-commercial use; current pricing guidance describes Pro as intended for professional developers, freelancers and businesses. User confirms curioMax has not been deployed. Do not create, deploy, upgrade, or incur charges without explicit approval. Before production, either choose a commercially permitted Vercel plan (currently listed Pro at USD 20/month before taxes; re-check at purchase) or evaluate a different host whose terms permit commercial use.
- **Groq ZDR remains unverified.** Groq's Trust Center says API inputs/outputs may be retained for 30 days unless ZDR is enabled or another exception applies. Inspect the account's Data Controls setting before stating ZDR is enabled. The Privacy Policy must accurately describe any provider retention that persists beyond curioMax's own deletion.
- **Flutterwave refund state must be reconciled to final disbursement.** An initiated refund is not the same as funds received by the customer. Track the refund ID and provider status/webhook or fetch status through final completion. Do not publish fixed refund timelines until the production account and payment-method-specific flow have been verified. Test-mode card refunds are not a reliable substitute for a controlled production test.
- **NDPA publication gate:** verify whether Gwarimpa 1, Abuja, FCT, Nigeria is a sufficient residence/place-of-business disclosure; verify provider entities, subprocessors, processing locations and documented cross-border transfer basis under NDPA sections 41–42. Do not invent a street address or publish a private address without an informed decision.
- **Policy publication remains blocked** pending legal review, age/eligibility decision, provider processing/transfer verification, Groq ZDR inspection, and an operational refund/support runbook. Internal drafts must not be represented as approved policies.
