-- Atomic brute-force protection for username login.
-- Counters are private: RLS is enabled, client roles have no grants, and only
-- the Edge Function (service_role) may consume or reset attempts.

create table if not exists public.username_login_rate_limits (
  bucket_kind text not null,
  bucket_key text not null,
  window_started_at timestamptz not null default now(),
  attempt_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (bucket_kind, bucket_key),
  constraint username_login_rate_limits_kind_check
    check (bucket_kind in ('username', 'ip')),
  constraint username_login_rate_limits_count_check
    check (attempt_count >= 0),
  constraint username_login_rate_limits_key_check
    check (
      (
        bucket_kind = 'username'
        and bucket_key ~ '^[a-z0-9][a-z0-9._-]{2,19}$'
      )
      or (
        bucket_kind = 'ip'
        and bucket_key ~ '^[a-f0-9]{64}$'
      )
    )
);

create index if not exists username_login_rate_limits_updated_at_idx
  on public.username_login_rate_limits (updated_at);

alter table public.username_login_rate_limits enable row level security;
revoke all on table public.username_login_rate_limits from public, anon, authenticated;

create or replace function public.consume_username_login_attempt(
  p_username text,
  p_ip_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_now timestamptz := now();
  v_window interval := interval '15 minutes';
  v_username_limit integer := 5;
  v_ip_limit integer := 25;
  v_username_count integer;
  v_ip_count integer;
  v_username_started timestamptz;
  v_ip_started timestamptz;
  v_allowed boolean := false;
  v_retry_at timestamptz;
begin
  if p_username is null or p_username !~ '^[a-z0-9][a-z0-9._-]{2,19}$' then
    raise exception 'invalid_username' using errcode = '22023';
  end if;
  if p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid_ip_hash' using errcode = '22023';
  end if;

  delete from public.username_login_rate_limits
   where updated_at < v_now - interval '1 day';

  -- Insert missing buckets, then lock IP before username to keep a stable order.
  insert into public.username_login_rate_limits (
    bucket_kind, bucket_key, window_started_at, attempt_count, updated_at
  )
  values ('ip', p_ip_hash, v_now, 0, v_now)
  on conflict (bucket_kind, bucket_key) do nothing;

  insert into public.username_login_rate_limits (
    bucket_kind, bucket_key, window_started_at, attempt_count, updated_at
  )
  values ('username', p_username, v_now, 0, v_now)
  on conflict (bucket_kind, bucket_key) do nothing;

  select window_started_at, attempt_count
    into v_ip_started, v_ip_count
    from public.username_login_rate_limits
   where bucket_kind = 'ip' and bucket_key = p_ip_hash
   for update;

  select window_started_at, attempt_count
    into v_username_started, v_username_count
    from public.username_login_rate_limits
   where bucket_kind = 'username' and bucket_key = p_username
   for update;

  if v_ip_started <= v_now - v_window then
    v_ip_started := v_now;
    v_ip_count := 0;
  end if;
  if v_username_started <= v_now - v_window then
    v_username_started := v_now;
    v_username_count := 0;
  end if;

  if v_username_count >= v_username_limit or v_ip_count >= v_ip_limit then
    v_allowed := false;
  else
    v_username_count := v_username_count + 1;
    v_ip_count := v_ip_count + 1;
    v_allowed := true;
  end if;

  update public.username_login_rate_limits
     set window_started_at = v_username_started,
         attempt_count = v_username_count,
         updated_at = v_now
   where bucket_kind = 'username' and bucket_key = p_username;

  update public.username_login_rate_limits
     set window_started_at = v_ip_started,
         attempt_count = v_ip_count,
         updated_at = v_now
   where bucket_kind = 'ip' and bucket_key = p_ip_hash;

  if v_allowed then
    v_retry_at := v_now;
  else
    v_retry_at := greatest(
      case
        when v_username_count >= v_username_limit then v_username_started + v_window
        else v_now
      end,
      case
        when v_ip_count >= v_ip_limit then v_ip_started + v_window
        else v_now
      end
    );
  end if;

  return jsonb_build_object(
    'allowed', v_allowed,
    'retry_at', v_retry_at,
    'username_limit', v_username_limit,
    'ip_limit', v_ip_limit,
    'window_seconds', 900
  );
end;
$$;

create or replace function public.reset_username_login_attempts(p_username text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if p_username is null or p_username !~ '^[a-z0-9][a-z0-9._-]{2,19}$' then
    raise exception 'invalid_username' using errcode = '22023';
  end if;

  delete from public.username_login_rate_limits
   where bucket_kind = 'username'
     and bucket_key = p_username;
end;
$$;

revoke all on function public.consume_username_login_attempt(text, text) from public, anon, authenticated;
grant execute on function public.consume_username_login_attempt(text, text) to service_role;

revoke all on function public.reset_username_login_attempts(text) from public, anon, authenticated;
grant execute on function public.reset_username_login_attempts(text) to service_role;
