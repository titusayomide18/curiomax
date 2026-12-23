# curioMax — Build Log & Handoff

This is the durable project handoff. Update it at the end of every coding session so work can continue in a fresh chat or with another coding assistant.

## Current milestone
**Milestone 1 — Initial application foundation (local development and production build verified)**
- [x] Fresh GitHub repository created.
- [x] Product strategy and product sequence documented.
- [x] Architecture and trust boundaries documented.
- [x] Next.js App Router + TypeScript scaffold committed.
- [x] Responsive dark editorial homepage and experience catalogue committed.
- [x] Product catalogue separated from page presentation.
- [x] Environment-variable template and secret exclusions committed.
- [x] Dependencies installed locally with npm (367 packages added; audit reported 0 vulnerabilities).
- [x] Development server started successfully using Next.js 16.5.3.
- [x] Homepage returned HTTP 200 at /.
- [x] Desktop visual review completed from user-provided screenshots; hero and experience catalogue render as intended.
- [x] Run local typecheck (`npm run typecheck`) successfully.
- [x] Run local lint (`npm run lint`) successfully.
- [x] Run production build (`npm run build`) successfully; `/` and `/_not-found` prerendered as static content.
- [ ] Review mobile layout and interactions.
- [ ] Deploy to Vercel.

## Latest local environment observations
- User is developing in VS Code on Windows / PowerShell.
- Project path used: `C:\Users\ayomi\Documents\Code Projects\curioMax\curiomax`.
- `npm install` completed successfully. npm reported 0 vulnerabilities. It emitted a deprecation warning for eslint 9.39.5; this did not block installation or startup.
- `npm run dev` started successfully at `http://localhost:3000`; Next.js reported version 16.5.3 (Turbopack), ready in 704ms.
- First request: `GET / 200`.
- Next.js automatically adjusted `tsconfig.json` (set `jsx: react-jsx` and added `.next/dev/types/**/*.ts` to include) and generated a local `AGENTS.md`.
- Local `git status` on 2026-12-23 showed the branch one commit behind `origin/main`; modified `next-env.d.ts` and `tsconfig.json`; untracked `AGENTS.md`, `package-lock.json`, and `tsconfig.tsbuildinfo`. These local changes have not yet been inspected, synchronized, or committed. Preserve them while syncing.
- User supplied desktop screenshots of the hero and experience catalogue on 2026-12-23. Visual baseline: dark background, centered hero with lavender/pink gradient headline, top navigation, six visible catalogue cards with coloured orb artwork and “COMING SOON” labels. Screenshots are in the original conversation; this description preserves the review context if the images are not available in a later chat.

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

## Files added in initial scaffold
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
The initial dependency installation, development-server startup, HTTP response, desktop visual review, TypeScript typecheck, ESLint run, and production build have passed based on the user's local terminal output and screenshots. Mobile review, interaction testing, and deployment have **not** yet been verified. Do not describe those checks as passed.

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
Safely synchronize the local branch with the one remote build-log commit while preserving local changes. Inspect the generated `AGENTS.md`, `package-lock.json`, and diffs to `next-env.d.ts` / `tsconfig.json`; decide which belong in source control. Then implement the first experience route and reusable quiz flow for **The Unfiltered You**, initially without payments or AI so the interaction and deterministic scoring can be tested independently.
