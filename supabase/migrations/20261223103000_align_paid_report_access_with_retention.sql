do $$
declare
  existing_job_id bigint;
begin
  select jobid into existing_job_id
  from cron.job
  where jobname = 'curiomax-delete-expired-sessions';

  if existing_job_id is not null then
    perform cron.unschedule(existing_job_id);
  end if;
end;
$$;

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
