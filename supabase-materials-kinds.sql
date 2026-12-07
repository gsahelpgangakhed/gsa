-- Rankholder: run this ONCE in Supabase > SQL Editor > New query > Run.
-- Study Material now has 4 sections: Notes, PYQs, Question Bank, Answer Bank.
alter table public.materials drop constraint if exists materials_kind_check;
alter table public.materials add constraint materials_kind_check
  check (kind in ('notes','pyq','qbank','answerkey'));
