-- Rankholder: run this ONCE in Supabase > SQL Editor > New query > Run.
-- (Run supabase-setup.sql first. This adds the "materials" list used by staff.html.)
-- Everyone can READ the list (class pages show it). Only STAFF can add or delete.

create or replace function public.is_staff()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'staff');
$$;
revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to authenticated;

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  std text not null check (std in ('8','9','10','11','12','CET')),
  subject text not null check (subject in ('Science','Mathematics','Physics','Chemistry','Biology')),
  kind text not null check (kind in ('notes','pyq','qbank','answerkey')),
  title text not null check (char_length(title) between 1 and 150),
  url text not null check (url like 'https://ik.imagekit.io/%'),
  file_id text not null,
  file_type text,
  size_bytes bigint,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists materials_std_idx on public.materials (std, subject, kind, created_at desc);

alter table public.materials enable row level security;

drop policy if exists "anyone reads materials" on public.materials;
create policy "anyone reads materials" on public.materials
  for select to anon, authenticated using (true);

drop policy if exists "staff adds materials" on public.materials;
create policy "staff adds materials" on public.materials
  for insert to authenticated with check (public.is_staff());

drop policy if exists "staff deletes materials" on public.materials;
create policy "staff deletes materials" on public.materials
  for delete to authenticated using (public.is_staff());
-- No update policy on purpose (delete and upload again to change a file).
