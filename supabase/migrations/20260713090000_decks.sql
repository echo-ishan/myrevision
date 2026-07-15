create table if not exists public.decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 80),
  description text not null default '',
  color text not null default '#208AEF' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists decks_user_id_created_at_idx
on public.decks (user_id, created_at desc);

alter table public.decks enable row level security;

grant select, insert, update, delete on public.decks to authenticated;

drop policy if exists "Decks are viewable by their owner" on public.decks;
create policy "Decks are viewable by their owner"
on public.decks
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Decks are insertable by their owner" on public.decks;
create policy "Decks are insertable by their owner"
on public.decks
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Decks are updatable by their owner" on public.decks;
create policy "Decks are updatable by their owner"
on public.decks
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Decks are deletable by their owner" on public.decks;
create policy "Decks are deletable by their owner"
on public.decks
for delete
to authenticated
using ((select auth.uid()) = user_id);

drop trigger if exists set_decks_updated_at on public.decks;
create trigger set_decks_updated_at
before update on public.decks
for each row
execute function public.set_updated_at();
