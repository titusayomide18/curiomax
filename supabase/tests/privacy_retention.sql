-- Manual regression test for customer deletion and retention relationships.
-- Run in a transaction; all fixtures are rolled back.

begin;

do $$
declare
  v_session uuid;
  v_attempt uuid;
  v_deleted boolean;
begin
  insert into public.experience_sessions (
    token_hash, product_slug, expires_at
  ) values (
    extensions.digest(gen_random_uuid()::text, 'sha256'),
    'the-unfiltered-you',
    now() - interval '31 days'
  ) returning id into v_session;

  insert into public.payment_attempts (
    session_id, product_slug, provider, provider_reference,
    provider_transaction_id, amount, currency, status,
    verified_at, customer_email, checkout_url
  ) values (
    v_session, 'the-unfiltered-you', 'flutterwave',
    'privacy_test_' || gen_random_uuid()::text,
    'privacy_tx_' || gen_random_uuid()::text,
    300, 'NGN', 'paid', now() - interval '31 days',
    'privacy-test@example.com', 'https://checkout.invalid/test'
  ) returning id into v_attempt;

  insert into public.experience_responses (
    session_id, product_slug, schema_version, answers, is_complete
  ) values (
    v_session, 'the-unfiltered-you', '1.0', '{}'::jsonb, false
  );

  insert into public.paid_reports (
    session_id, payment_attempt_id, product_slug, schema_version,
    status, content, generation_attempts, completed_at
  ) values (
    v_session, v_attempt, 'the-unfiltered-you', '1.0',
    'completed', '{}'::jsonb, 1, now() - interval '31 days'
  );

  v_deleted := public.delete_experience_session_data(v_session);
  if not v_deleted then
    raise exception 'Session deletion RPC did not report deletion';
  end if;

  if exists (select 1 from public.experience_responses where session_id = v_session) then
    raise exception 'Assessment response was not cascaded';
  end if;
  if exists (select 1 from public.paid_reports where session_id = v_session) then
    raise exception 'Paid report was not cascaded';
  end if;
  if not exists (
    select 1 from public.payment_attempts
    where id = v_attempt and session_id is null
      and status = 'paid' and provider_transaction_id is not null
      and customer_email is null and checkout_url is null
  ) then
    raise exception 'Paid transaction evidence was not preserved';
  end if;

  update public.payment_attempts
  set customer_email = null, checkout_url = null
  where id = v_attempt;

  if exists (
    select 1 from public.payment_attempts
    where id = v_attempt and (customer_email is not null or checkout_url is not null)
  ) then
    raise exception 'Payment metadata was not scrubbed';
  end if;
end;
$$;

rollback;
