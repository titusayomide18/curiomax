# curioMax — Build Log & Handoff

This is the durable project handoff. Update it at the end of every coding session so work can continue in a fresh chat or with another coding assistant.

## Current milestone
**Milestone 1 — Initial application foundation (scaffold committed; local verification pending)**
- [x] Fresh GitHub repository created.
- [x] Product strategy and product sequence documented.
- [x] Architecture and trust boundaries documented.
- [x] Next.js App Router + TypeScript scaffold committed.
- [x] Responsive dark editorial homepage and experience catalogue committed.
- [x] Product catalogue separated from page presentation.
- [x] Environment-variable template and secret exclusions committed.
- [ ] Install dependencies and run local typecheck/lint/build.
- [ ] Review visual result in desktop and mobile browsers.
- [ ] Deploy to Vercel.

## Locked decisions
- Brand/repository: curioMax / titusayomide18/curiomax.
- Audience: global.
- Primary appeal: viral entertainment and curiosity.
- Monetization: low-cost one-time purchase per experience.
- Flow: complete first; then honest unlock offer; verify payment before full report.
- Accounts: not required for initial anonymous flow.
- Isolation: independent server-managed session per browser/device.
- AI: hybrid; deterministic scoring plus server-side AI report writing where useful.
- Initial AI candidate: Groq; verify model availability and limits at implementation time.
- API keys: separate per-product key references where practical for attribution/revocation; do not assume separate keys provide separate rate limits.
- Payments: Flutterwave, verified server-side.
- Hosting: Vercel.
- Database: Supabase.

## Files added
- README.md
- docs/PRODUCT-STRATEGY.md
- docs/ARCHITECTURE.md
- docs/BUILD-LOG.md
- .gitignore
- .env.example
- package.json
- tsconfig.json
- postcss.config.mjs
- eslint.config.mjs
- next-env.d.ts
- products/catalog.ts
- app/layout.tsx
- app/page.tsx
- app/globals.css

## Verification status
The files have been committed to GitHub. A local dependency install, typecheck, lint, production build, browser review, and deployment have **not** yet been run. Do not describe the app as tested or deployed until those checks pass.

## Coding-session rules
1. Inspect the repository before editing.
2. Read this file and ARCHITECTURE.md first.
3. Work in small, coherent milestones.
4. Do not overwrite user changes without inspecting them.
5. Run lint/typecheck/build where available; report exactly what was and was not tested.
6. Never claim a deployment or integration succeeded without verification.
7. Keep secrets out of source control.
8. Update this log with changed files, verification, issues, and the next exact task.

## Next task
User clones/pulls the repository and runs npm install, then npm run dev. Review the initial UI and fix any install, type, lint, or build errors. Next implement the first experience route and reusable quiz flow, initially without payments or AI so the interaction can be tested deterministically.
