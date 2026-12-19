-- Rankholder: run this ONCE in Supabase > SQL Editor > New query > Run.
-- Adds the "PPT" section and the "NEET" standard to the allowed values.
alter table public.materials drop constraint if exists materials_kind_check;
alter table public.materials add constraint materials_kind_check
  check (kind in ('notes','pyq','qbank','answerkey','ppt'));

alter table public.materials drop constraint if exists materials_std_check;
alter table public.materials add constraint materials_std_check
  check (std in ('8','9','10','11','12','CET','NEET'));
