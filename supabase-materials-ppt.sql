-- Rankholder: run this ONCE in Supabase > SQL Editor > New query > Run.
-- Adds the "PPT" section (kind 'ppt') to the allowed sections.
alter table public.materials drop constraint if exists materials_kind_check;
alter table public.materials add constraint materials_kind_check
  check (kind in ('notes','pyq','qbank','answerkey','ppt'));
