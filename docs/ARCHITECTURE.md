# curioMax — Architecture

## Core journey
1. Visitor selects a product.
2. Server creates an anonymous session and sets an opaque, random, HTTP-only cookie.
3. Answers are stored against that session.
4. Deterministic scoring/summary runs where possible.
5. Unlock page shows price, honest preview, and the paid deliverable.
6. Server creates a payment attempt tied to session and product.
7. Flutterwave checkout opens.
8. Server verifies transaction status, amount, currency, and reference; webhook signatures are validated.
9. Verified payment is idempotently marked paid.
10. Server generates the full report using that product's configured AI provider/key and stores it.
11. Result is accessible only to the owning session; sharing is opt-in.

## Session isolation
- No account required for the initial flow.
- Use a cryptographically random opaque token in a Secure (production), HttpOnly, SameSite cookie.
- Store session state server-side; store only a hash of the token where practical.
- Enforce session ownership on every read/write.
- Never use sequential IDs or trust a client-supplied session ID as authorization.
- A different browser/device gets a different session. Do not use invasive device fingerprinting.
- Define expiry and cleanup for abandoned sessions.
- Cross-device recovery can be optional later.

## AI
- All provider calls are server-side. Never expose keys in client bundles, NEXT_PUBLIC variables, logs, or Git.
- Product configuration selects provider/model and a dedicated key reference.
- Separate keys help attribution and revocation but do not guarantee independent provider/model rate limits. Enforce per-product application quotas and global backpressure.
- Use deterministic TypeScript scoring for quizzes; use AI for language generation and nuanced interpretation.
- Generate the Unfiltered You report with Groq structured JSON output using a model that supports strict JSON Schema; validate output again in application code.\n- Keep model ID configurable server-side; current default is `openai/gpt-oss-120b`.
- Set token limits, timeouts, retries with backoff, and generation idempotency.
- Do not generate expensive full reports before verified payment unless justified.

## Payments
- One payment attempt per session/product/purchase intent.
- Store amount, currency, provider reference, product, session, and status server-side.
- Verify amount, currency, status, and reference with Flutterwave server-side.
- Validate webhook signatures using current provider documentation.
- Make webhook processing idempotent.
- Browser redirects never prove payment and must not unlock content.

## Paid report lifecycle\n- `payment_attempts` stores a server-created provider reference and immutable amount/currency snapshot. The browser cannot set price, currency, payment status or entitlement.\n- A payment becomes `paid` only after the server verifies provider reference, transaction ID, successful status, amount and currency. Webhook signature validation is required, and the webhook handler must re-verify with Flutterwave before granting value.\n- `paid_reports` stores one report per anonymous session and one report per payment attempt. A report is not generated or retrievable until its linked payment attempt is verified as paid.\n- Report generation state is persisted separately from payment state. A generation failure never reverses a verified payment or requires another charge; retries reuse the same entitlement.\n- Both tables have RLS enabled, no privileges for `anon` or `authenticated`, and server-only `service_role` access.\n\n## Suggested data entities
- products: slug, title, status, price, currency, product config, AI key reference.
- sessions: token hash, product slug, status, created_at, expires_at.
- responses: session_id, answer payload, completion state.
- payment_attempts: session_id, product_slug, provider_reference, amount, currency, status, verified_at.
- reports: session_id, product_slug, structured result, generated_at.
- usage_events: product_slug, provider, model, token usage, cost estimate, status.

## Implementation boundary
First ship a polished responsive product-discovery frontend and maintainable Next.js scaffold. Add database, AI, and payment integrations in separate tested milestones.


## Checkout implementation notes
- Customer email is collected immediately before hosted checkout for the provider receipt; it does not create an account.
- The server creates the amount/currency from the product catalogue, creates a unique transaction reference, and requests a Flutterwave Standard hosted checkout link.
- The checkout URL is stored on the pending payment attempt so the same browser can resume an existing pending checkout rather than creating another one.
- Checkout creation errors/timeouts are treated as ambiguous, not as proof of failure. The attempt remains pending and its original reference is reconciled with Flutterwave before any replacement attempt is allowed. If provider state cannot be confirmed, checkout remains blocked rather than risking a duplicate charge; this requires operational reconciliation.
- Checkout links are configured to expire after 30 minutes and allow at most three failed payment retries. Once Flutterwave confirms a failed/cancelled transaction, the stored hosted link is disabled before the attempt is marked closed and a replacement can be created. Flutterwave's explicit “currently inactive” response is treated as confirmation that the link is already closed.
- A session with an existing paid report or paid payment attempt cannot initiate another checkout.
- Redirect callbacks and signed webhooks both re-verify the transaction with Flutterwave before recording payment. Signed webhook notifications for non-successful payment attempts are acknowledged without granting value; successful events are verified server-side.
- Browser callbacks must match the anonymous session that owns the payment reference; failed/cancelled callback updates are session-scoped too.
- Report generation is requested only after a verified payment has created a paid-report entitlement. The report API is session-cookie protected.
- Initial checkout amount is the catalogue's NGN 300 placeholder. This is for sandbox integration only; do not enable live payments until price, fees, refunds, support and retention terms are approved.

## API abuse protection
- Public API routes use a Postgres-backed fixed-window rate limiter, so counters are shared across Vercel serverless instances.
- Rate-limit bucket identifiers are HMAC-SHA256 digests keyed with the server-only Supabase service key. Raw IP addresses and session IDs are not written to the rate-limit table.
- Vercel's `x-real-ip` / `x-forwarded-for` request headers supply the client IP. If production requests lack a trusted client IP or the limiter database is unavailable, protected routes fail closed.
- Current initial limits:
  - Session creation: 8 per IP per 10 minutes.
  - Answer reads: 90 per IP and 60 per session per minute.
  - Answer writes: 45 per IP and 30 per session per minute.
  - Checkout initiation: 5 per IP and 3 per session per 15 minutes.
  - Report reads: 60 per IP and 30 per session per minute.
  - Report generation: 10 per IP and 5 per session per 10 minutes.
  - Payment callback verification: 10 per IP per 5 minutes.
- JSON request bodies are streamed with explicit byte ceilings: 2 KiB for checkout, 8 KiB for answer updates and 16 KiB for Flutterwave webhooks. Content-Length is checked early, but the stream is also capped when the header is absent or inaccurate.
- Flutterwave webhooks are not IP-rate-limited because provider retries must remain reliable; the handler requires the configured webhook hash, caps payload size and re-verifies transactions with Flutterwave before granting value.
- Rate-limit rows older than 48 hours are opportunistically pruned. The limiter is an abuse-control layer, not a replacement for provider quotas, WAF controls or CAPTCHA if abuse patterns justify them.

## Operational logging
- Never log raw session cookies/tokens, email addresses, answer payloads, report content, payment references or provider response bodies/messages.
- Database/provider failures may log the service name and HTTP status only. Report-generation failures log a generic status, not generated content or prompt data.


## Privacy, deletion and retention
- The Unfiltered You uses an anonymous, HttpOnly session cookie; customers can request deletion through the experience's **Delete my data** control.
- Deletion first reconciles pending Flutterwave attempts. If a payment is unresolved, deletion is held until the provider state can be safely confirmed; active hosted checkout links are disabled and re-verified before proceeding.
- Deleting a session uses the service-role-only, security-invoker `delete_experience_session_data` RPC as one database transaction. Assessment answers and paid report cascade away; verified payment attempts survive with their session association, customer email and checkout URL removed.
- Free sessions expire after 24 hours; a verified purchaser can recover access to their paid report for 30 days from payment. The session cookie is retained long enough to support that paid access window, but expired unpaid sessions cannot be used to read or write assessment data.
- Incomplete sessions and answers are removed 7 days after session expiry. Paid assessment data and report content are removed 30 days after verified payment.
- Minimal paid transaction evidence (provider reference/transaction ID, amount, currency and verification timestamp) is retained separately for financial reconciliation. Old non-paid attempts are deleted after 37 days; paid customer email and checkout URL are scrubbed after 30 days.
- Supabase Cron runs the metadata scrub, stale non-paid attempt deletion and expired-session cleanup daily at 03:00, 03:05 and 03:10 UTC respectively.
- The public privacy policy is available at `/privacy`. Do not launch live payments until the final legal/contact details and commercial terms have been reviewed.
