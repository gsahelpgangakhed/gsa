-- Rankholder Test Series + staff dashboards. Run ONCE in Supabase > SQL Editor.
-- Needs the tables profiles, purchases and materials from the earlier SQL files.

create or replace function public.is_staff() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'staff')
$$;

create table if not exists public.test_series (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'general',
  class text,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.test_series(id) on delete cascade,
  title text not null,
  question_count int not null default 50,
  marks_per_question numeric not null default 1,
  duration_minutes int not null default 60,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.test_questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  subject text,
  question text not null,
  options jsonb not null,            -- ["option A","option B","option C","option D"]
  correct int not null,              -- 0 = first option, 1 = second, ...
  explanation text,
  sort int not null default 0
);
create index if not exists test_questions_test on public.test_questions(test_id);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null default 'testseries',
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  payment_ref text unique,
  created_at timestamptz not null default now()
);
create index if not exists subscriptions_user on public.subscriptions(user_id, ends_at desc);

create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_id uuid not null references public.tests(id) on delete cascade,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  day_ist date not null,
  score numeric, total numeric, correct int, wrong int, skipped int,
  time_taken_seconds int,
  answers jsonb,
  question_ids jsonb,
  subject_scores jsonb
);
create index if not exists test_attempts_user_day on public.test_attempts(user_id, day_ist);

-- Hard stop at 2 tests per student per Indian day, even if two requests arrive together.
create or replace function public.enforce_daily_limit() returns trigger
language plpgsql as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  if (select count(*) from public.test_attempts where user_id = new.user_id and day_ist = new.day_ist) >= 2 then
    raise exception 'DAILY_LIMIT';
  end if;
  return new;
end $$;
drop trigger if exists test_attempts_daily_limit on public.test_attempts;
create trigger test_attempts_daily_limit before insert on public.test_attempts
  for each row execute function public.enforce_daily_limit();

-- Row level security. The server (service role) writes attempts and subscriptions; browsers only read.
alter table public.test_series    enable row level security;
alter table public.tests          enable row level security;
alter table public.test_questions enable row level security;
alter table public.subscriptions  enable row level security;
alter table public.test_attempts  enable row level security;

drop policy if exists "series read"   on public.test_series;
drop policy if exists "series staff"  on public.test_series;
create policy "series read"  on public.test_series for select using (active or public.is_staff());
create policy "series staff" on public.test_series for all using (public.is_staff()) with check (public.is_staff());

drop policy if exists "tests read"  on public.tests;
drop policy if exists "tests staff" on public.tests;
create policy "tests read"  on public.tests for select using (active or public.is_staff());
create policy "tests staff" on public.tests for all using (public.is_staff()) with check (public.is_staff());

-- Questions (with answers): staff only. Students get them through api/test-start.js, without answers.
drop policy if exists "questions staff" on public.test_questions;
create policy "questions staff" on public.test_questions for all using (public.is_staff()) with check (public.is_staff());

drop policy if exists "subs own or staff" on public.subscriptions;
create policy "subs own or staff" on public.subscriptions for select using (user_id = auth.uid() or public.is_staff());

drop policy if exists "attempts own or staff" on public.test_attempts;
create policy "attempts own or staff" on public.test_attempts for select using (user_id = auth.uid() or public.is_staff());

-- Staff Panel "Students" tab: staff may read every profile and every purchase.
drop policy if exists "staff read all profiles" on public.profiles;
create policy "staff read all profiles" on public.profiles for select using (public.is_staff());
drop policy if exists "staff read purchases" on public.purchases;
create policy "staff read purchases" on public.purchases for select using (public.is_staff());

-- First series
insert into public.test_series (title, category, class, sort)
select 'Homi Bhabha Test Series', 'homi-bhabha', '9', 1
where not exists (select 1 from public.test_series where category = 'homi-bhabha');
