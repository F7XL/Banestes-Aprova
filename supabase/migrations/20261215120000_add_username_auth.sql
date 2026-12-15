-- Add a unique, normalized username to Supabase Auth profiles.
alter table public.profiles
  add column if not exists username text;

alter table public.profiles
  drop constraint if exists profiles_username_format_check;

alter table public.profiles
  add constraint profiles_username_format_check
  check (
    username is null
    or username ~ '^[a-z0-9][a-z0-9._-]{2,19}$'
  );

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username))
  where username is not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.profiles (id, display_name, username)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), ''),
    nullif(lower(trim(coalesce(new.raw_user_meta_data ->> 'username', ''))), '')
  )
  on conflict (id) do update
    set display_name = excluded.display_name,
        username = excluded.username;
  return new;
end;
$function$;
