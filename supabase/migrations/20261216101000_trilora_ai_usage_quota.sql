-- Private per-user quota for TRILORA Intelligence.
-- Research is served by the server-side Supabase Edge Function.
create table if not exists public.trilora_ai_usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null,
  requests_used smallint not null default 0 check (requests_used >= 0 and requests_used <= 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);

alter table public.trilora_ai_usage_daily enable row level security;
revoke all on table public.trilora_ai_usage_daily from anon, authenticated;
grant select on table public.trilora_ai_usage_daily to authenticated;
drop policy if exists "Users can read their own TRILORA daily quota" on public.trilora_ai_usage_daily;
create policy "Users can read their own TRILORA daily quota"
on public.trilora_ai_usage_daily
for select
to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.trilora_ai_quota_status()
returns jsonb
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  v_user_id uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_used integer := 0;
  v_reset timestamptz := ((v_today + 1)::timestamp at time zone 'utc');
begin
  if v_user_id is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select coalesce(max(requests_used), 0)
    into v_used
    from public.trilora_ai_usage_daily
   where user_id = v_user_id and usage_date = v_today;

  return jsonb_build_object(
    'used', v_used,
    'daily_limit', 5,
    'remaining', greatest(5 - v_used, 0),
    'resets_at', v_reset,
    'timezone', 'UTC'
  );
end;
$$;

-- Only a trusted server-side function (service_role) may consume quota.
-- The caller must authenticate the student before passing that user's UUID.
create or replace function public.consume_trilora_ai_request(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_used integer;
  v_allowed boolean := false;
  v_reset timestamptz := (((now() at time zone 'utc')::date + 1)::timestamp at time zone 'utc');
begin
  if p_user_id is null then
    raise exception 'user_id_required' using errcode = '22004';
  end if;

  insert into public.trilora_ai_usage_daily (user_id, usage_date, requests_used)
  values (p_user_id, v_today, 1)
  on conflict (user_id, usage_date)
  do update
     set requests_used = public.trilora_ai_usage_daily.requests_used + 1,
         updated_at = now()
   where public.trilora_ai_usage_daily.requests_used < 5
  returning requests_used into v_used;

  if v_used is not null then
    v_allowed := true;
  else
    select requests_used into v_used
      from public.trilora_ai_usage_daily
     where user_id = p_user_id and usage_date = v_today;
    v_allowed := false;
  end if;

  return jsonb_build_object(
    'allowed', v_allowed,
    'used', v_used,
    'daily_limit', 5,
    'remaining', greatest(5 - v_used, 0),
    'resets_at', v_reset,
    'timezone', 'UTC'
  );
end;
$$;

revoke all on function public.trilora_ai_quota_status() from public, anon;
grant execute on function public.trilora_ai_quota_status() to authenticated;

revoke all on function public.consume_trilora_ai_request(uuid) from public, anon, authenticated;
grant execute on function public.consume_trilora_ai_request(uuid) to service_role;
