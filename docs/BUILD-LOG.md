# curioMax — Build Log & Handoff

This is the durable project handoff. Update it at the end of every coding session so work can continue in a fresh chat or with another coding assistant.

## Current milestone
**Milestone 0 — Repository and product definition**
- [x] Fresh GitHub repository created.
- [x] Product strategy documented.
- [x] Architecture and trust boundaries documented.
- [ ] Next.js application scaffold.
- [ ] Responsive homepage and experience catalogue.
- [ ] Local build verification.
- [ ] Deployment.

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

## Coding-session rules
1. Inspect the repository before editing.
2. Read this file and ARCHITECTURE.md first.
3. Work in small, coherent milestones.
4. Do not overwrite user changes without inspecting them.
5. Run lint/typecheck/build where available; report exactly what was and was not tested.
6. Never claim a deployment or integration succeeded without verification.
7. Keep secrets out of source control.
8. Update this log with changed files, verification, issues, and the next exact task.

## Current state
Repository was initially empty. README and product/architecture/handoff documentation have been committed. No API credentials are configured. No payment or database integration is active.

## Next task
Implement the Next.js + TypeScript + Tailwind app shell and first polished homepage/catalogue. Keep product data separate so new experiences can be added without rewriting the homepage.
