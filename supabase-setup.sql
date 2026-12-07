-- Rankholder: run this ONCE in Supabase > SQL Editor > New query > Run.
-- It creates the profiles table. Every new sign-up becomes a STUDENT automatically.
-- Browsers can only read their own row. Nobody can change a role from the website.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student','staff')),
  full_name text,
  mobile text,
  standard text,
  board text,
  stream text default 'Science',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
-- No insert, update or delete policy on purpose.

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, full_name, mobile, standard, board, stream)
  values (
    new.id, 'student',
    left(new.raw_user_meta_data->>'full_name', 80),
    left(new.raw_user_meta_data->>'mobile', 15),
    left(new.raw_user_meta_data->>'standard', 10),
    left(new.raw_user_meta_data->>'board', 20),
    'Science'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles for accounts that already exist:
insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

-- STAFF ACCOUNTS
-- 1) Supabase > Authentication > Users > Add user > Create new user (tick "Auto Confirm User").
-- 2) Then run this, with that staff email:
--    update public.profiles set role = 'staff'
--    where id = (select id from auth.users where email = 'staff1@example.com');
