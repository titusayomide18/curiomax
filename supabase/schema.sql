-- curioMax — current database schema
-- Applied to the dedicated curioMax Supabase project.
-- Application access is server-only through the Supabase service role.
-- Never expose SUPABASE_SERVICE_ROLE_KEY to the browser.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.experience_sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash bytea not null unique,
  product_slug text not null,
  status text not null default 'active'
    check (status in ('active', 'revoked')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  constraint experience_sessions_token_hash_length
    check (octet_length(token_hash) = 32),
  constraint experience_sessions_revocation_consistency
    check ((status = 'revoked' and revoked_at is not null)
        or (status = 'active' and revoked_at is null))
);

create index if not exists experience_sessions_expiry_idx
  on public.experience_sessions (expires_at);

create table if not exists public.experience_responses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique
    references public.experience_sessions (id) on delete cascade,
  product_slug text not null,
  schema_version text not null default '1.0',
  answers jsonb not null,
  deterministic_result jsonb,
  is_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint experience_responses_answers_object
    check (jsonb_typeof(answers) = 'object'),
  constraint experience_responses_result_object
    check (deterministic_result is null or jsonb_typeof(deterministic_result) = 'object'),
  constraint experience_responses_completion_consistency
    check ((is_complete = false and completed_at is null)
        or (is_complete = true and completed_at is not null))
);

create index if not exists experience_responses_product_idx
  on public.experience_responses (product_slug);

-- These tables contain private session and answer data. They are not exposed
-- to browser roles. RLS remains enabled as defense in depth.
alter table public.experience_sessions enable row level security;
alter table public.experience_responses enable row level security;

revoke all on table public.experience_sessions from anon, authenticated;
revoke all on table public.experience_responses from anon, authenticated;

grant select, insert, update, delete
  on table public.experience_sessions to service_role;
grant select, insert, update, delete
  on table public.experience_responses to service_role;

-- No policies are created for anon/authenticated: those roles have no table
-- privileges. Trusted server operations use service_role, which bypasses RLS.


-- Paid-report lifecycle foundation. Payment amounts/currencies are snapshots
-- fixed at checkout creation; never trust browser-supplied amounts or status.
create table if not exists public.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid
    references public.experience_sessions (id) on delete set null,
  product_slug text not null,
  provider text not null default 'flutterwave'
    check (provider = 'flutterwave'),
  provider_reference text not null unique,
  provider_transaction_id text unique,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'cancelled', 'expired')),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payment_attempts_paid_verification_consistency
    check ((status = 'paid' and verified_at is not null and provider_transaction_id is not null)
        or (status <> 'paid' and verified_at is null))
);

create index if not exists payment_attempts_session_created_idx
  on public.payment_attempts (session_id, created_at desc);

create table if not exists public.paid_reports (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique
    references public.experience_sessions (id) on delete cascade,
  payment_attempt_id uuid not null unique
    references public.payment_attempts (id) on delete restrict,
  product_slug text not null,
  schema_version text not null default '1.0',
  status text not null default 'pending'
    check (status in ('pending', 'generating', 'completed', 'failed')),
  content jsonb,
  generation_attempts integer not null default 0
    check (generation_attempts >= 0),
  last_error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint paid_reports_content_object
    check (content is null or jsonb_typeof(content) = 'object'),
  constraint paid_reports_completion_consistency
    check ((status = 'completed' and content is not null and completed_at is not null)
        or (status <> 'completed' and completed_at is null))
);

create index if not exists paid_reports_status_updated_idx
  on public.paid_reports (status, updated_at);

alter table public.payment_attempts enable row level security;
alter table public.paid_reports enable row level security;

revoke all on table public.payment_attempts from anon, authenticated;
revoke all on table public.paid_reports from anon, authenticated;

grant select, insert, update, delete
  on table public.payment_attempts to service_role;
grant select, insert, update, delete
  on table public.paid_reports to service_role;


-- Checkout metadata and duplicate pending-attempt protection.
alter table public.payment_attempts
  add column if not exists customer_email text;
alter table public.payment_attempts
  add column if not exists checkout_url text;
create unique index if not exists payment_attempts_one_pending_per_session_idx
  on public.payment_attempts (session_id) where status = 'pending';


-- Atomic paid-report entitlement creation. Only a verified paid attempt can
-- create an entitlement; repeated calls are safe and return the same row.
create or replace function public.ensure_paid_report_entitlement(
  p_payment_attempt_id uuid
)
returns table (
  id uuid,
  session_id uuid,
  payment_attempt_id uuid,
  status text
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  payment public.payment_attempts%rowtype;
  report public.paid_reports%rowtype;
begin
  select * into payment
  from public.payment_attempts
  where public.payment_attempts.id = p_payment_attempt_id
    and public.payment_attempts.status = 'paid'
  for update;

  if not found then
    raise exception 'Verified paid payment attempt required';
  end if;

  insert into public.paid_reports (
    session_id, payment_attempt_id, product_slug, status
  )
  values (
    payment.session_id, payment.id, payment.product_slug, 'pending'
  )
  on conflict on constraint paid_reports_session_id_key do nothing;

  select * into report
  from public.paid_reports
  where public.paid_reports.session_id = payment.session_id;

  if report.payment_attempt_id <> payment.id then
    raise exception 'Session already has a different paid report entitlement';
  end if;

  return query select report.id, report.session_id,
    report.payment_attempt_id, report.status;
end;
$$;

revoke all on function public.ensure_paid_report_entitlement(uuid)
  from public, anon, authenticated;
grant execute on function public.ensure_paid_report_entitlement(uuid)
  to service_role;

-- Atomic generation claim with a five-minute stale-worker lease.
create or replace function public.claim_paid_report_generation(
  p_report_id uuid,
  p_stale_before timestamptz
)
returns table (
  id uuid,
  status text,
  payment_attempt_id uuid,
  generation_attempts integer
)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  return query
  update public.paid_reports as report
  set
    status = 'generating',
    generation_attempts = report.generation_attempts + 1,
    updated_at = pg_catalog.now(),
    last_error_code = null
  where report.id = p_report_id
    and (
      report.status in ('pending', 'failed')
      or (
        report.status = 'generating'
        and report.updated_at < p_stale_before
      )
    )
  returning
    report.id,
    report.status,
    report.payment_attempt_id,
    report.generation_attempts;
end;
$$;

revoke all on function public.claim_paid_report_generation(uuid, timestamptz)
  from public, anon, authenticated;
grant execute on function public.claim_paid_report_generation(uuid, timestamptz)
  to service_role;

-- Distributed API rate limiting. Bucket keys are HMAC-SHA256 digests generated
-- by the server; raw IP addresses and session IDs are never stored here.
create table if not exists public.rate_limit_buckets (
  bucket_key text primary key
    check (bucket_key ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  updated_at timestamptz not null default now()
);

create index if not exists rate_limit_buckets_updated_idx
  on public.rate_limit_buckets (updated_at);

alter table public.rate_limit_buckets enable row level security;
revoke all on table public.rate_limit_buckets from public, anon, authenticated;
grant select, insert, update, delete
  on table public.rate_limit_buckets to service_role;

-- Atomic fixed-window counter. The upsert serializes concurrent requests for
-- one bucket. Only the trusted server role may invoke this RPC.
create or replace function public.check_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer
)
returns table (
  allowed boolean,
  retry_after_seconds integer,
  current_count integer
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_started timestamptz;
  v_count integer;
begin
  if p_bucket_key !~ '^[0-9a-f]{64}$'
    or p_limit < 1 or p_limit > 10000
    or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'Invalid rate limit arguments';
  end if;

  insert into public.rate_limit_buckets as bucket (
    bucket_key, window_started_at, request_count, updated_at
  )
  values (p_bucket_key, v_now, 1, v_now)
  on conflict (bucket_key) do update
  set
    window_started_at = case
      when bucket.window_started_at
        + pg_catalog.make_interval(secs => p_window_seconds) <= v_now
      then v_now
      else bucket.window_started_at
    end,
    request_count = case
      when bucket.window_started_at
        + pg_catalog.make_interval(secs => p_window_seconds) <= v_now
      then 1
      else bucket.request_count + 1
    end,
    updated_at = v_now
  returning bucket.window_started_at, bucket.request_count
  into v_started, v_count;

  -- Opportunistic cleanup keeps expired rate-limit state bounded without a
  -- scheduled job. Only HMAC digests are present in this table.
  if pg_catalog.random() < 0.01 then
    delete from public.rate_limit_buckets
    where updated_at < v_now - interval '48 hours';
  end if;

  return query
  select
    v_count <= p_limit,
    greatest(
      1,
      pg_catalog.ceil(pg_catalog.date_part(
        'epoch',
        v_started + pg_catalog.make_interval(secs => p_window_seconds) - v_now
      ))::integer
    ),
    v_count;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer)
  to service_role;


-- Privacy retention. Paid transaction evidence survives deletion of its
-- anonymous session; assessment responses and report content cascade away.
create index if not exists payment_attempts_paid_retention_idx
  on public.payment_attempts (verified_at)
  where status = 'paid';

-- Enable Supabase Cron and schedule daily retention tasks (UTC).
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'curiomax-scrub-expired-payment-metadata',
  '0 3 * * *',
  $job$
    update public.payment_attempts
    set customer_email = null,
        checkout_url = null,
        updated_at = now()
    where status = 'paid'
      and verified_at < now() - interval '30 days'
      and (customer_email is not null or checkout_url is not null);
  $job$
);

select cron.schedule(
  'curiomax-delete-expired-unpaid-attempts',
  '5 3 * * *',
  $job$
    delete from public.payment_attempts
    where status <> 'paid'
      and created_at < now() - interval '37 days';
  $job$
);

select cron.schedule(
  'curiomax-delete-expired-sessions',
  '10 3 * * *',
  $job$
    delete from public.experience_sessions as session
    where (
      (
        session.expires_at < now() - interval '7 days'
        and not exists (
          select 1
          from public.payment_attempts as payment
          where payment.session_id = session.id
            and payment.status = 'paid'
        )
      )
      or exists (
        select 1
        from public.payment_attempts as payment
        where payment.session_id = session.id
          and payment.status = 'paid'
          and payment.verified_at < now() - interval '30 days'
      )
    );
  $job$
);


-- Atomic customer-requested deletion. Paid transaction evidence remains
-- detached from the deleted anonymous session; report/answer rows cascade.
create or replace function public.delete_experience_session_data(
  p_session_id uuid
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  deleted_count integer;
begin
  update public.payment_attempts
  set customer_email = null,
      checkout_url = null,
      updated_at = pg_catalog.now()
  where session_id = p_session_id
    and status = 'paid';

  delete from public.experience_sessions
  where id = p_session_id;

  get diagnostics deleted_count = row_count;
  return deleted_count > 0;
end;
$$;

revoke all on function public.delete_experience_session_data(uuid)
  from public, anon, authenticated;
grant execute on function public.delete_experience_session_data(uuid)
  to service_role;
