# curioMax

A global collection of interactive, AI-assisted micro-experiences. Each experience is independently priced and can be completed before a one-time payment unlocks its full report.

## Product principles

- **Experience first, payment second:** users complete the interactive experience before seeing the unlock offer.
- **Anonymous by default:** each browser gets an isolated, server-managed session; no account is required for a basic purchase.
- **Pay to unlock:** full AI reports are generated or revealed only after verified payment.
- **Shareable outcomes:** results are designed to be useful, attractive, and easy to share.
- **Modular products:** each experience owns its questions, scoring, price, AI configuration, and report presentation.
- **Cost-aware AI:** deterministic scoring wherever possible; model inference only where it adds meaningful value.

## Stack

- Next.js + TypeScript
- Tailwind CSS + custom CSS
- Supabase for anonymous sessions, answer persistence, paid-report entitlements and retention jobs
- Groq for server-side structured report generation
- Flutterwave hosted checkout with server-side transaction verification (sandbox integration currently tested)
- Vercel as the deployment target

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
git clone https://github.com/titusayomide18/curiomax.git
cd curiomax
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3000. The initial homepage does not require API credentials.

For PowerShell, the copy command above works. On macOS/Linux use: `cp .env.example .env.local`.

## Project handoff

- [Product strategy](docs/PRODUCT-STRATEGY.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Build log and handoff](docs/BUILD-LOG.md)
- [Launch readiness checklist](docs/LAUNCH-READINESS.md)
- [Environment variables](.env.example)

Read docs/BUILD-LOG.md first when continuing work in a new chat or with another coding assistant.

Never commit real API keys or payment secrets.
