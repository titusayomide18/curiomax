-- Privacy retention and customer-requested deletion support.
-- Keep verified payment evidence while removing assessment/report content.

alter table public.payment_attempts
  alter column session_id drop not null;

alter table public.payment_attempts
  drop constraint payment_attempts_session_id_fkey;

alter table public.payment_attempts
  add constraint payment_attempts_session_id_fkey
  foreign key (session_id)
  references public.experience_sessions(id)
  on delete set null;

create index if not exists payment_attempts_paid_retention_idx
  on public.payment_attempts (verified_at)
  where status = 'paid';

create extension if not exists pg_cron with schema pg_catalog;

do $$
begin
  if exists (select 1 from cron.job where jobname = 'curiomax-scrub-expired-payment-metadata') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'curiomax-scrub-expired-payment-metadata';
  end if;
  if exists (select 1 from cron.job where jobname = 'curiomax-delete-expired-unpaid-attempts') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'curiomax-delete-expired-unpaid-attempts';
  end if;
  if exists (select 1 from cron.job where jobname = 'curiomax-delete-expired-sessions') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'curiomax-delete-expired-sessions';
  end if;
end;
$$;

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
    where session.expires_at < now() - interval '7 days'
      and not exists (
        select 1
        from public.payment_attempts as payment
        where payment.session_id = session.id
          and payment.status = 'paid'
          and payment.verified_at >= now() - interval '30 days'
      );
  $job$
);
