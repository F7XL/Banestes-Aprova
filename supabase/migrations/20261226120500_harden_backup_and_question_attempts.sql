-- Harden the leftover questions backup table and recompute question_attempts.is_correct
-- on the server. Frontend inserts use:
--   question_id (uuid), selected_option (A-E or null), is_correct (boolean)
-- and, for mock exams, time_spent_seconds. Local/static questions stay on-device
-- unless a UUID is present; if that UUID is absent from public.questions the
-- trigger leaves the client is_correct value unchanged.

do $$
begin
  if to_regclass('public.questions_backup_20261224') is not null then
    revoke all on table public.questions_backup_20261224 from public, anon, authenticated;
    alter table public.questions_backup_20261224 enable row level security;
  end if;
end $$;

do $$
declare
  v_questions_ready boolean;
  v_attempts_ready boolean;
  v_id_type text;
  v_question_id_type text;
  v_lookup text;
begin
  select
    to_regclass('public.questions') is not null
    and exists (
      select 1
        from information_schema.columns
       where table_schema = 'public'
         and table_name = 'questions'
         and column_name = 'id'
    )
    and exists (
      select 1
        from information_schema.columns
       where table_schema = 'public'
         and table_name = 'questions'
         and column_name = 'correct_option'
    )
  into v_questions_ready;

  select
    to_regclass('public.question_attempts') is not null
    and exists (
      select 1
        from information_schema.columns
       where table_schema = 'public'
         and table_name = 'question_attempts'
         and column_name = 'question_id'
    )
    and exists (
      select 1
        from information_schema.columns
       where table_schema = 'public'
         and table_name = 'question_attempts'
         and column_name = 'selected_option'
    )
    and exists (
      select 1
        from information_schema.columns
       where table_schema = 'public'
         and table_name = 'question_attempts'
         and column_name = 'is_correct'
    )
  into v_attempts_ready;

  if not (v_questions_ready and v_attempts_ready) then
    return;
  end if;

  select data_type
    into v_id_type
    from information_schema.columns
   where table_schema = 'public'
     and table_name = 'questions'
     and column_name = 'id';

  select data_type
    into v_question_id_type
    from information_schema.columns
   where table_schema = 'public'
     and table_name = 'question_attempts'
     and column_name = 'question_id';

  if v_id_type = v_question_id_type then
    v_lookup := 'q.id = new.question_id';
  else
    v_lookup := 'q.id::text = new.question_id::text';
  end if;

  execute format($fn$
    create or replace function public.enforce_question_attempt_integrity()
    returns trigger
    language plpgsql
    security invoker
    set search_path = pg_catalog, public
    as $body$
    declare
      v_correct_option text;
    begin
      select q.correct_option::text
        into v_correct_option
        from public.questions q
       where %s;

      -- Keep inserts working for local/static question ids that are not in public.questions.
      if not found then
        return new;
      end if;

      -- selected_option is A-E or null. Unanswered mock items must store false, not null.
      new.is_correct := coalesce(new.selected_option::text = v_correct_option, false);
      return new;
    end;
    $body$;
  $fn$, v_lookup);

  execute 'drop trigger if exists enforce_question_attempt_integrity on public.question_attempts';
  execute $trg$
    create trigger enforce_question_attempt_integrity
      before insert or update on public.question_attempts
      for each row
      execute function public.enforce_question_attempt_integrity()
  $trg$;
end $$;
