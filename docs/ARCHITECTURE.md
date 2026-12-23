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
- Redirect callbacks and signed webhooks both re-verify the transaction with Flutterwave before recording payment.
- Report generation is requested only after a verified payment has created a paid-report entitlement. The report API is session-cookie protected.
- Initial checkout amount is the catalogue's NGN 300 placeholder. This is for sandbox integration only; do not enable live payments until price, fees, refunds, support and retention terms are approved.
