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
