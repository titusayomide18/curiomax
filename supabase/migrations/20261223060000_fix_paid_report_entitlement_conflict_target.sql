-- Fix PL/pgSQL output-variable ambiguity in paid-report entitlement upsert.
-- The function returns a column named session_id, so the conflict target must
-- identify the table constraint rather than use an ambiguous column reference.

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
