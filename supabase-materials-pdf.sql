-- Rankholder: run this ONCE in Supabase > SQL Editor > New query > Run.
-- (Run after supabase-materials.sql.) Adds PDF lock: free or paid PDFs, and a purchases list.
-- Payment is NOT connected yet, so every paid PDF stays locked for now.
-- Later, the payment webhook only has to insert one row into public.purchases to unlock a PDF for a student.

alter table public.materials add column if not exists is_free boolean not null default true;
alter table public.materials add column if not exists price_inr integer not null default 50 check (price_inr between 1 and 5000);

create table if not exists public.purchases (
  user_id uuid not null references auth.users(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  payment_ref text,
  created_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

alter table public.purchases enable row level security;

drop policy if exists "read own purchases" on public.purchases;
create policy "read own purchases" on public.purchases
  for select to authenticated using (auth.uid() = user_id);
-- No insert, update or delete policy on purpose: only the server (service role) writes purchases.
