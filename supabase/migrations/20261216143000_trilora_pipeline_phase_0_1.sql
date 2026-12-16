-- TRILORA Intelligence Fase 0/1
-- Versioned only. This migration is NOT applied by this change.
begin;

create table if not exists public.perfis_concurso (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 2 and 120),
  banca text,
  cargo text,
  edital_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create index if not exists perfis_concurso_user_updated_idx
  on public.perfis_concurso(user_id, updated_at desc);

create table if not exists public.fontes_concurso (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  perfil_concurso_id uuid not null,
  url text not null check (url ~ '^https://'),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 300),
  tipo text not null check (tipo in ('edital','prova','gabarito','lei','outro')),
  status text not null default 'active' check (status in ('active','blocked','archived')),
  trecho text check (trecho is null or char_length(trecho) <= 12000),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (perfil_concurso_id, user_id)
    references public.perfis_concurso(id, user_id) on delete cascade,
  unique (id, user_id, perfil_concurso_id),
  unique (id, perfil_concurso_id),
  unique (id, user_id)
);
create index if not exists fontes_concurso_profile_idx
  on public.fontes_concurso(user_id, perfil_concurso_id, status);

create table if not exists public.topicos_edital (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  perfil_concurso_id uuid not null,
  parent_id uuid,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 300),
  descricao text check (descricao is null or char_length(descricao) <= 6000),
  ordem integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (perfil_concurso_id, user_id)
    references public.perfis_concurso(id, user_id) on delete cascade,
  foreign key (parent_id, user_id, perfil_concurso_id) references public.topicos_edital(id, user_id, perfil_concurso_id) on delete set null (parent_id),
  unique (id, user_id, perfil_concurso_id),
  unique (id, perfil_concurso_id)
);
create index if not exists topicos_edital_profile_idx
  on public.topicos_edital(user_id, perfil_concurso_id, ordem);

create table if not exists public.topico_fontes (
  user_id uuid not null,
  perfil_concurso_id uuid not null,
  topico_edital_id uuid not null,
  fonte_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (topico_edital_id, fonte_id),
  foreign key (topico_edital_id, user_id, perfil_concurso_id)
    references public.topicos_edital(id, user_id, perfil_concurso_id) on delete cascade,
  foreign key (fonte_id, user_id, perfil_concurso_id)
    references public.fontes_concurso(id, user_id, perfil_concurso_id) on delete cascade
);

create table if not exists public.aulas_topico (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  perfil_concurso_id uuid not null,
  topico_edital_id uuid not null,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 300),
  conteudo_md text not null check (char_length(conteudo_md) between 1 and 40000),
  schema_version integer not null default 1 check (schema_version > 0),
  status text not null default 'draft' check (status in ('draft','reviewed','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (topico_edital_id, user_id, perfil_concurso_id)
    references public.topicos_edital(id, user_id, perfil_concurso_id) on delete cascade,
  unique (id, user_id)
);

create table if not exists public.aula_fontes (
  aula_id uuid not null,
  fonte_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (aula_id, fonte_id),
  foreign key (aula_id, user_id) references public.aulas_topico(id, user_id) on delete cascade,
  foreign key (fonte_id, user_id) references public.fontes_concurso(id, user_id) on delete cascade
);

create table if not exists public.questao_fontes (
  question_id uuid not null references public.questions(id) on delete cascade,
  fonte_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (question_id, fonte_id),
  foreign key (fonte_id, user_id) references public.fontes_concurso(id, user_id) on delete cascade
);

create table if not exists public.trilora_pipeline_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  perfil_concurso_id uuid,
  usage_date date not null,
  idempotency_key text not null check (char_length(idempotency_key) between 8 and 200 and idempotency_key ~ '^[a-zA-Z0-9:_-]+$'),
  etapa text not null check (etapa in ('pesquisar_e_validar','mapear_edital','gerar_aula','gerar_questoes','executar_pipeline_topico')),
  status text not null default 'reserved' check (status in ('reserved','running','completed','failed_recoverable','failed_terminal')),
  tentativas smallint not null default 1 check (tentativas between 1 and 2),
  entrega_valida boolean not null default false,
  cota_consumida boolean not null default true,
  cota_estornada_em timestamptz,
  retry_expires_at timestamptz,
  lease_token uuid,
  lease_expires_at timestamptz,
  erro_codigo text,
  erro_detalhe text check (erro_detalhe is null or char_length(erro_detalhe) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key),
  foreign key (perfil_concurso_id, user_id)
    references public.perfis_concurso(id, user_id) on delete set null (perfil_concurso_id)
);
create index if not exists trilora_pipeline_runs_usage_idx
  on public.trilora_pipeline_runs(user_id, usage_date, status);

alter table public.questions
  add column if not exists perfil_concurso_id uuid,
  add column if not exists topico_edital_id uuid,
  add column if not exists base_legal text,
  add column if not exists justificativas jsonb;
alter table public.questions
  add constraint questions_perfil_concurso_owner_fk
  foreign key (perfil_concurso_id) references public.perfis_concurso(id) on delete set null;
alter table public.questions
  add constraint questions_topico_edital_fk
  foreign key (topico_edital_id, perfil_concurso_id) references public.topicos_edital(id, perfil_concurso_id) on delete set null (topico_edital_id);

create or replace function public.enforce_pipeline_run_immutability()
returns trigger language plpgsql set search_path = pg_catalog, public as $$
begin
  if old.usage_date is distinct from new.usage_date then
    raise exception 'usage_date is immutable for pipeline run %', old.id;
  end if;
  if old.entrega_valida and not new.entrega_valida then
    raise exception 'entrega_valida cannot regress for pipeline run %', old.id;
  end if;
  if old.cota_estornada_em is not null and new.cota_estornada_em is distinct from old.cota_estornada_em then
    raise exception 'quota refund timestamp is immutable for pipeline run %', old.id;
  end if;
  return new;
end $$;
drop trigger if exists trg_pipeline_run_immutability on public.trilora_pipeline_runs;
create trigger trg_pipeline_run_immutability before update on public.trilora_pipeline_runs
for each row execute function public.enforce_pipeline_run_immutability();

create or replace function public._consume_quota_atomic(p_user_id uuid, p_usage_date date)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  v_used integer;
  v_incremented boolean := false;
  v_reset timestamptz;
begin
  if p_user_id is null or p_usage_date is null then
    raise exception 'quota_user_and_date_required';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_user_id::text || ':' || p_usage_date::text));

  insert into public.trilora_ai_usage_daily(user_id, usage_date, requests_used)
  values (p_user_id, p_usage_date, 1)
  on conflict (user_id, usage_date) do update
    set requests_used = public.trilora_ai_usage_daily.requests_used + 1,
        updated_at = now()
    where public.trilora_ai_usage_daily.requests_used < 5
  returning requests_used into v_used;

  v_incremented := found;
  if not v_incremented then
    select requests_used into v_used
      from public.trilora_ai_usage_daily
      where user_id = p_user_id and usage_date = p_usage_date;
  end if;

  v_reset := ((p_usage_date + 1)::timestamp at time zone 'UTC');
  return jsonb_build_object(
    'allowed', v_incremented,
    'reason', case when v_incremented then null else 'daily_limit_reached' end,
    'used', coalesce(v_used, 0),
    'daily_limit', 5,
    'remaining', greatest(5 - coalesce(v_used, 0), 0),
    'resets_at', v_reset,
    'timezone', 'UTC'
  );
end $$;

create or replace function public.consume_trilora_ai_request(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
begin
  return public._consume_quota_atomic(p_user_id, (now() at time zone 'UTC')::date);
end $$;

create or replace function public.reserve_trilora_quota(
  p_user_id uuid, p_perfil_concurso_id uuid, p_idempotency_key text, p_etapa text
) returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  v_today date := (now() at time zone 'UTC')::date;
  v_key text := btrim(coalesce(p_idempotency_key,''));
  v_id uuid; v_date date; v_lock_date date; v_run public.trilora_pipeline_runs%rowtype;
  v_quota jsonb; v_reset timestamptz := (((now() at time zone 'UTC')::date + 1)::timestamp at time zone 'UTC');
begin
  if p_user_id is null then return jsonb_build_object('allowed',false,'reason','unauthorized'); end if;
  if p_etapa is null or p_etapa not in ('pesquisar_e_validar','mapear_edital','gerar_aula','gerar_questoes','executar_pipeline_topico') then
    return jsonb_build_object('allowed',false,'reason','invalid_etapa');
  end if;
  if char_length(v_key) < 8 or char_length(v_key) > 200 or v_key !~ '^[a-zA-Z0-9:_-]+$' then
    return jsonb_build_object('allowed',false,'reason','invalid_idempotency_key');
  end if;
  select id, usage_date into v_id, v_date from public.trilora_pipeline_runs
    where user_id=p_user_id and idempotency_key=v_key;
  v_lock_date := coalesce(v_date,v_today);
  perform pg_advisory_xact_lock(hashtext(p_user_id::text || ':' || v_lock_date::text));
  if p_perfil_concurso_id is not null and not exists (
    select 1 from public.perfis_concurso where id=p_perfil_concurso_id and user_id=p_user_id
  ) then return jsonb_build_object('allowed',false,'reason','perfil_invalido'); end if;
  select * into v_run from public.trilora_pipeline_runs
    where user_id=p_user_id and idempotency_key=v_key for update;
  if found then
    if v_run.usage_date is distinct from v_lock_date then raise exception 'usage_date_mismatch'; end if;
    if (v_run.status='reserved' and v_run.created_at < now()-interval '2 minutes') or
       (v_run.status='running' and v_run.lease_expires_at is not null and v_run.lease_expires_at <= now()) then
      if v_run.tentativas=1 and not v_run.entrega_valida then
        if v_run.cota_consumida and v_run.cota_estornada_em is null then
          update public.trilora_ai_usage_daily set requests_used=greatest(requests_used-1,0),updated_at=now()
            where user_id=p_user_id and usage_date=v_run.usage_date;
        end if;
        update public.trilora_pipeline_runs set status='failed_recoverable',
          cota_estornada_em=case when cota_consumida and cota_estornada_em is null then now() else cota_estornada_em end,
          retry_expires_at=now()+interval '15 minutes',lease_token=null,lease_expires_at=null,
          erro_codigo='STALE_EXECUTION_RECOVERED',
          erro_detalhe='A execução expirou sem concluir; a cota foi estornada quando aplicável.',updated_at=now()
          where id=v_run.id returning * into v_run;
      else
        update public.trilora_pipeline_runs set status='failed_terminal',lease_token=null,lease_expires_at=null,
          erro_codigo='STALE_RETRY_EXHAUSTED',
          erro_detalhe='A segunda tentativa expirou sem concluir.',updated_at=now()
          where id=v_run.id returning * into v_run;
      end if;
    end if;
    if v_run.perfil_concurso_id is distinct from p_perfil_concurso_id or v_run.etapa <> p_etapa then
      return jsonb_build_object('allowed',false,'reason','idempotency_mismatch','run_id',v_run.id);
    end if;
    if v_run.status='failed_recoverable' then
      if v_run.tentativas=1 and not v_run.entrega_valida and v_run.retry_expires_at >= now() then
        update public.trilora_pipeline_runs set status='running',tentativas=2,
          lease_token=gen_random_uuid(),lease_expires_at=now()+interval '2 minutes',updated_at=now()
          where id=v_run.id returning * into v_run;
        return jsonb_build_object('allowed',true,'is_retry',true,'run_id',v_run.id,
          'lease_token',v_run.lease_token,'daily_limit',5,'resets_at',v_reset);
      end if;
      update public.trilora_pipeline_runs set status='failed_terminal',
        erro_codigo=coalesce(erro_codigo,'RETRY_EXPIRED_OR_EXHAUSTED'),updated_at=now() where id=v_run.id;
      return jsonb_build_object('allowed',false,'reason','retry_expired_terminal','run_id',v_run.id);
    end if;
    return jsonb_build_object('allowed',false,'reason',case when v_run.status='completed' then 'already_completed' when v_run.status in ('reserved','running') then 'in_progress' else 'terminal_state' end,'run_id',v_run.id);
  end if;
  if p_perfil_concurso_id is not null and not exists (
    select 1 from public.perfis_concurso where id=p_perfil_concurso_id and user_id=p_user_id
  ) then return jsonb_build_object('allowed',false,'reason','perfil_invalido'); end if;
  v_quota := public._consume_quota_atomic(p_user_id,v_today);
  if not coalesce((v_quota->>'allowed')::boolean,false) then return v_quota; end if;
  insert into public.trilora_pipeline_runs(user_id,perfil_concurso_id,usage_date,idempotency_key,etapa,status)
    values(p_user_id,p_perfil_concurso_id,v_today,v_key,p_etapa,'reserved') returning * into v_run;
  return jsonb_build_object('allowed',true,'is_retry',false,'run_id',v_run.id,
    'used',(v_quota->>'used')::integer,'remaining',(v_quota->>'remaining')::integer,
    'daily_limit',5,'resets_at',v_reset,'lease_token',v_run.lease_token);
end $;

create or replace function public.transition_trilora_run(
  p_run_id uuid,p_user_id uuid,p_next_status text,p_entrega_valida boolean default false,
  p_erro_codigo text default null,p_erro_detalhe text default null,p_lease_token uuid default null
) returns public.trilora_pipeline_runs language plpgsql security definer
set search_path = pg_catalog, public as $$
declare v_date date; v_run public.trilora_pipeline_runs%rowtype;
  v_target text := p_next_status; v_valid boolean; v_refund timestamptz;
begin
  if p_next_status is null or p_next_status not in ('completed','failed_recoverable','failed_terminal') then
    raise exception 'invalid_pipeline_status';
  end if;
  if p_run_id is null or p_user_id is null then raise exception 'run_and_user_required'; end if;
  select usage_date into v_date from public.trilora_pipeline_runs where id=p_run_id and user_id=p_user_id;
  if not found then raise exception 'pipeline_run_not_found'; end if;
  perform pg_advisory_xact_lock(hashtext(p_user_id::text || ':' || v_date::text));
  select * into v_run from public.trilora_pipeline_runs where id=p_run_id and user_id=p_user_id for update;
  if not found or v_run.usage_date is distinct from v_date then raise exception 'pipeline_run_integrity_error'; end if;
  if v_run.status<>'running' or v_run.lease_token is distinct from p_lease_token or
     v_run.lease_expires_at is null or v_run.lease_expires_at<=now() then
    raise exception 'pipeline_lease_expired_or_superseded';
  end if;
  v_valid := v_run.entrega_valida or coalesce(p_entrega_valida,false);
  if v_target='completed' and not v_valid then raise exception 'completed_requires_valid_delivery'; end if;
  if v_target='failed_recoverable' and v_valid then raise exception 'valid_delivery_not_recoverable'; end if;
  if v_run.status='reserved' then raise exception 'reserved_must_transition_to_running'; end if;
  if v_run.status='failed_recoverable' and v_target='failed_terminal' then
    update public.trilora_pipeline_runs set status='failed_terminal',updated_at=now(),
      erro_codigo=coalesce(p_erro_codigo,erro_codigo,'RETRY_TERMINATED'),
      erro_detalhe=left(coalesce(p_erro_detalhe,erro_detalhe),1000)
      where id=p_run_id returning * into v_run;
    return v_run;
  end if;
  if v_run.status<>'running' then raise exception 'invalid_pipeline_transition'; end if;
  if v_target='failed_recoverable' and v_run.tentativas>=2 then v_target:='failed_terminal'; end if;
  if v_target='failed_recoverable' and v_run.tentativas=1 and not v_valid then
    if v_run.cota_consumida and v_run.cota_estornada_em is null then
      update public.trilora_ai_usage_daily set requests_used=greatest(requests_used-1,0),updated_at=now()
        where user_id=p_user_id and usage_date=v_run.usage_date;
      v_refund:=now();
    end if;
    update public.trilora_pipeline_runs set status='failed_recoverable',entrega_valida=v_valid,
      retry_expires_at=now()+interval '15 minutes',cota_estornada_em=coalesce(v_refund,cota_estornada_em),
      lease_token=null,lease_expires_at=null,
      erro_codigo=p_erro_codigo,erro_detalhe=left(p_erro_detalhe,1000),updated_at=now()
      where id=p_run_id returning * into v_run;
    return v_run;
  end if;
  update public.trilora_pipeline_runs set status=v_target,entrega_valida=v_valid,
    lease_token=null,lease_expires_at=null,
    erro_codigo=p_erro_codigo,erro_detalhe=left(p_erro_detalhe,1000),updated_at=now()
    where id=p_run_id returning * into v_run;
  return v_run;
end $$;

alter table public.perfis_concurso enable row level security;
alter table public.fontes_concurso enable row level security;
alter table public.topicos_edital enable row level security;
alter table public.topico_fontes enable row level security;
alter table public.aulas_topico enable row level security;
alter table public.aula_fontes enable row level security;
alter table public.questao_fontes enable row level security;
alter table public.trilora_pipeline_runs enable row level security;

grant select, insert, update, delete on public.perfis_concurso, public.fontes_concurso,
  public.topicos_edital, public.topico_fontes, public.aulas_topico to authenticated;

create policy perfis_concurso_owner_all on public.perfis_concurso for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy fontes_concurso_owner_all on public.fontes_concurso for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy topicos_edital_owner_all on public.topicos_edital for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy topico_fontes_owner_all on public.topico_fontes for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy aulas_topico_owner_all on public.aulas_topico for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy aula_fontes_owner_all on public.aula_fontes for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy questao_fontes_owner_all on public.questao_fontes for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy pipeline_runs_owner_read on public.trilora_pipeline_runs for select to authenticated
  using ((select auth.uid())=user_id);

revoke all on public.trilora_pipeline_runs from anon, authenticated;
grant select on public.trilora_pipeline_runs to authenticated;
revoke all on function public._consume_quota_atomic(uuid,date) from public,anon,authenticated;
revoke all on function public.consume_trilora_ai_request(uuid) from public,anon,authenticated;
revoke all on function public.reserve_trilora_quota(uuid,uuid,text,text) from public,anon,authenticated;
revoke all on function public.transition_trilora_run(uuid,uuid,text,boolean,text,text,uuid) from public,anon,authenticated;
grant execute on function public.consume_trilora_ai_request(uuid) to service_role;
grant execute on function public.reserve_trilora_quota(uuid,uuid,text,text) to service_role;
grant execute on function public.transition_trilora_run(uuid,uuid,text,boolean,text,text,uuid) to service_role;


create or replace function public.start_trilora_run(p_run_id uuid, p_user_id uuid)
returns public.trilora_pipeline_runs
language plpgsql security definer set search_path = pg_catalog, public as $$
declare v_date date; v_run public.trilora_pipeline_runs%rowtype;
begin
  select usage_date into v_date from public.trilora_pipeline_runs
    where id=p_run_id and user_id=p_user_id;
  if not found then raise exception 'pipeline_run_not_found'; end if;
  perform pg_advisory_xact_lock(hashtext(p_user_id::text || ':' || v_date::text));
  select * into v_run from public.trilora_pipeline_runs
    where id=p_run_id and user_id=p_user_id for update;
  if not found or v_run.usage_date is distinct from v_date then raise exception 'pipeline_run_integrity_error'; end if;
  if v_run.status<>'reserved' then raise exception 'pipeline_run_not_reserved'; end if;
  update public.trilora_pipeline_runs set status='running',lease_token=gen_random_uuid(),
    lease_expires_at=now()+interval '2 minutes',updated_at=now()
    where id=p_run_id returning * into v_run;
  return v_run;
end $$;

revoke all on function public.start_trilora_run(uuid,uuid) from public,anon,authenticated;
grant execute on function public.start_trilora_run(uuid,uuid) to service_role;

-- Association tables are writable only by trusted server code.
revoke all on public.aula_fontes, public.questao_fontes from anon, authenticated;
grant select on public.aula_fontes, public.questao_fontes to authenticated;
drop policy if exists aula_fontes_owner_all on public.aula_fontes;
drop policy if exists questao_fontes_owner_all on public.questao_fontes;
create policy aula_fontes_owner_read on public.aula_fontes for select to authenticated
  using ((select auth.uid())=user_id);
create policy questao_fontes_owner_read on public.questao_fontes for select to authenticated
  using ((select auth.uid())=user_id);

commit;
