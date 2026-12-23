-- Manual SQL regression test for ensure_paid_report_entitlement.
-- Run in the Supabase SQL editor against a non-production project, or during
-- a controlled maintenance window. All fixture rows are rolled back.

begin;

do $$
declare
  v_session_id uuid;
  v_payment_id uuid;
  v_first_report_id uuid;
  v_second_report_id uuid;
begin
  insert into public.experience_sessions (
    token_hash, product_slug, expires_at
  )
  values (
    extensions.digest(gen_random_uuid()::text, 'sha256'),
    'the-unfiltered-you',
    now() + interval '1 day'
  )
  returning id into v_session_id;

  insert into public.payment_attempts (
    session_id,
    product_slug,
    provider_reference,
    provider_transaction_id,
    amount,
    currency,
    status,
    verified_at
  )
  values (
    v_session_id,
    'the-unfiltered-you',
    'regression_' || gen_random_uuid()::text,
    'regression_tx_' || gen_random_uuid()::text,
    300,
    'NGN',
    'paid',
    now()
  )
  returning id into v_payment_id;

  select entitlement.id
  into v_first_report_id
  from public.ensure_paid_report_entitlement(v_payment_id) as entitlement;

  select entitlement.id
  into v_second_report_id
  from public.ensure_paid_report_entitlement(v_payment_id) as entitlement;

  if v_first_report_id is null
    or v_second_report_id is distinct from v_first_report_id then
    raise exception 'Entitlement RPC is not idempotent';
  end if;

  if (
    select count(*)
    from public.paid_reports
    where session_id = v_session_id
  ) <> 1 then
    raise exception 'Expected exactly one paid-report entitlement';
  end if;
end;
$$;

rollback;
