-- Store one reviewed rationale per alternative without replacing the existing general explanation.
-- Nullable by design: existing questions remain valid until their A-E rationales are authored and reviewed.
alter table public.questions
  add column if not exists option_explanations jsonb;

alter table public.questions
  add constraint questions_option_explanations_valid
  check (
    option_explanations is null
    or (
      jsonb_typeof(option_explanations) = 'object'
      and option_explanations - array['A', 'B', 'C', 'D', 'E'] = '{}'::jsonb
      and (not (option_explanations ? 'A') or (jsonb_typeof(option_explanations->'A') = 'string' and length(btrim(option_explanations->>'A')) > 0))
      and (not (option_explanations ? 'B') or (jsonb_typeof(option_explanations->'B') = 'string' and length(btrim(option_explanations->>'B')) > 0))
      and (not (option_explanations ? 'C') or (jsonb_typeof(option_explanations->'C') = 'string' and length(btrim(option_explanations->>'C')) > 0))
      and (not (option_explanations ? 'D') or (jsonb_typeof(option_explanations->'D') = 'string' and length(btrim(option_explanations->>'D')) > 0))
      and (not (option_explanations ? 'E') or (jsonb_typeof(option_explanations->'E') = 'string' and length(btrim(option_explanations->>'E')) > 0))
    )
  );
