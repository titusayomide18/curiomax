# curioMax

A global collection of interactive, AI-assisted micro-experiences. Each experience is independently priced and can be completed before a one-time payment unlocks its full report.

## Product principles

- **Experience first, payment second:** users complete the interactive experience before seeing the unlock offer.
- **Anonymous by default:** each browser gets an isolated, server-managed session; no account is required for a basic purchase.
- **Pay to unlock:** full AI reports are generated or revealed only after verified payment.
- **Shareable outcomes:** results are designed to be useful, attractive, and easy to share.
- **Modular products:** each experience owns its questions, scoring, price, AI configuration, and report presentation.
- **Cost-aware AI:** deterministic scoring wherever possible; model inference only where it adds meaningful value.

## Planned stack

- Next.js + TypeScript
- Tailwind CSS + custom CSS
- Supabase (database and server-side session persistence)
- Groq (server-side AI inference)
- Flutterwave (one-time payments)
- Vercel (deployment)

## Repository status

The initial foundation is being built in milestones. See:

- [Product strategy](docs/PRODUCT-STRATEGY.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Build log and handoff](docs/BUILD-LOG.md)
- [Environment variables](.env.example)

## Local development

The application scaffold and exact commands will be documented as the foundation is implemented. Never commit real API keys or payment secrets.
