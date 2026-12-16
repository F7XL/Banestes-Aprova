-- Add indexes for the five foreign keys flagged by Supabase's database linter.
-- Safe and idempotent; does not change rows, constraints, or RLS policies.
create index if not exists questions_source_material_id_idx
  on public.questions (source_material_id);

create index if not exists source_materials_owner_id_idx
  on public.source_materials (owner_id);

create index if not exists study_sessions_subject_id_idx
  on public.study_sessions (subject_id);

create index if not exists topic_progress_topic_id_idx
  on public.topic_progress (topic_id);

create index if not exists topics_parent_id_idx
  on public.topics (parent_id);
