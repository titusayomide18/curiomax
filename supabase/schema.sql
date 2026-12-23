-- curioMax — Milestone 3B schema draft
-- Reviewable source SQL only. Not yet applied to a Supabase project.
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
