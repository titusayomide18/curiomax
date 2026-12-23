# Milestone 3B — Anonymous Session & Answer Persistence Design

**Status:** Database schema applied to the dedicated curioMax Supabase project; Next.js session and persistence routes implemented. Local environment configuration and runtime verification remain pending.

## Decisions

- Use an application-managed anonymous session, not Supabase anonymous Auth users.
- Issue a cryptographically random 256-bit opaque token in an HTTP-only cookie.
- Cookie attributes: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production, and an explicit max age aligned with the chosen session retention policy.
- Store only SHA-256(token) as `bytea`; never store the raw cookie token.
- Resolve the cookie on the server, hash it, and query by the hash. Never accept a session ID supplied by the browser as authorization.
- Use a server-only Supabase client with a secret/service-role key. No browser Supabase client is needed for this data model.
- Keep session and answer tables inaccessible to `anon` and `authenticated` Data API roles. RLS is enabled as defense in depth; only the trusted server role receives table privileges.
- A new browser/device receives a different session. No device fingerprinting and no forced account creation.
- Store one answer record per session/product. Validate the exact 12 question IDs and integer scores 0–3 in application code before persistence; database JSON checks provide a second, coarse validation layer.
- Store the deterministic assessment result alongside answers so the paid report can be regenerated/retried without changing the scoring outcome.
- The AI report, payment and report tables are deliberately out of scope for this slice.

## Data model

### `public.experience_sessions`
- `id`: internal UUID primary key.
- `token_hash`: unique SHA-256 digest, exactly 32 bytes.
- `product_slug`: experience this session belongs to.
- `status`: `active` or `revoked`.
- `created_at`, `last_seen_at`, `expires_at`, `revoked_at`.

### `public.experience_responses`
- `id`: UUID primary key.
- `session_id`: one-to-one foreign key to session.
- `product_slug`: duplicated for explicit product scoping and future multi-experience support.
- `schema_version`: version of the question/answer contract.
- `answers`: JSON object mapping question IDs to numeric option scores.
- `deterministic_result`: JSON snapshot produced by the trusted TypeScript assessment engine.
- `is_complete`, `created_at`, `updated_at`, `completed_at`.

The application must verify that response and session product slugs match. A database trigger can be added later if direct SQL writers are introduced; for now, all writes are server-only.

## Request flow

1. Request arrives without a valid session cookie.
2. Server generates 32 random bytes using Node's cryptographic RNG.
3. Server hashes the token with SHA-256 and inserts the hash, product slug and expiry.
4. Server sets the raw token as an HTTP-only cookie. The raw token is never returned in JSON or rendered into HTML.
5. For subsequent requests, server reads the cookie, hashes it, and looks up an active, unexpired session.
6. The server validates answer payloads against the current product definition, computes the result with `calculateResult`, and upserts the response by session.
7. Every answer read/write is scoped by the server-resolved session ID. Browser-supplied session IDs are ignored.

## SQL and access controls

The companion `supabase/schema.sql` has been applied to the dedicated curioMax Supabase project in London (`eu-west-2`). Both tables enable RLS, revoke Data API access from `anon` and `authenticated`, and grant table privileges only to `service_role`. Keep the service-role key server-only and never prefix it with `NEXT_PUBLIC_`.

## Abuse and operational controls

- Add CAPTCHA/rate limiting at session creation before public launch.
- Limit request body size and reject unknown question IDs, missing answers, non-integers and scores outside 0–3.
- Do not log raw tokens, answer payloads or report contents.
- Do not return whether a supplied token hash exists; use a generic invalid/expired response.
- Use parameterized Supabase client queries; never build SQL from request values.
- Add scheduled cleanup for expired sessions and their dependent responses only after the retention period is agreed and implemented.
- Add a per-session request throttle to limit write amplification.

## Retention is not yet finalized

The previously suggested 30-day anonymous session and 90-day report availability are proposals only. Do not set production cookie expiry or automatic deletion schedules until the user approves a retention policy. The SQL stores an explicit `expires_at` and supports revocation without hard-coding a global retention duration.

## Implemented runtime slice

- `lib/experience-session.ts` creates 256-bit opaque tokens, stores only SHA-256 hashes, manages the HTTP-only cookie, and performs server-side Supabase REST operations.
- `POST /api/experiences/the-unfiltered-you/session` creates an anonymous session.
- `GET` and `PUT /api/experiences/the-unfiltered-you/answers` restore and persist validated answers; the server calculates and stores the deterministic result when all 12 answers are complete.
- The client restores saved progress and waits for each save to succeed before advancing.
- The session and cookie currently expire after 24 hours. This is an initial implementation default and should be revisited before public launch.

## Remaining setup

Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in local `.env.local` and the Vercel server environment. The service-role key must never be committed or exposed to the browser. Then run lint, typecheck, production build and an end-to-end session test. The connected Supabase project is `curioMax` in `titusayomide18's Org`; `locallobby` was paused to free the Free-plan project slot.
