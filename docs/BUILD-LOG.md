# curioMax — Build Log & Handoff

This is the durable project handoff. Update it at the end of every coding session so work can continue in a fresh chat or with another coding assistant.

## Current milestone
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
The Unfiltered You assessment currently runs client-side and produces a free deterministic snapshot. It does not yet persist answers, create anonymous server sessions, call an AI provider, accept payment, or generate a paid report. The UI transparently states that extended reports and payment are not available yet. Do not imply those integrations exist.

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

## Next milestone — turn the free snapshot into a complete paid product
Before implementing backend integrations, define and review the paid deliverable for The Unfiltered You:
- What the buyer receives beyond the free snapshot.
- The report structure, level of specificity and useful recommendations.
- How answers and deterministic dimension scores feed the report.
- What AI may interpret or write, and what must remain deterministic.
- Price/currency presentation for a global audience.
- What data must be retained, for how long, and how users can discard it.

Then implement the paid journey in separate testable slices: anonymous session and answer persistence, unlock/checkout creation, verified payment/webhooks, paid report generation, and report retrieval. Keep the first release narrow and secure; do not integrate all providers in one untestable jump.
