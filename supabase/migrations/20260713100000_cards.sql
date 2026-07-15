create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  deck_id uuid not null references public.decks(id) on delete cascade,
  front text not null check (char_length(trim(front)) between 1 and 1000),
  back text not null check (char_length(trim(back)) between 1 and 2000),
  hint text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create index if not exists cards_deck_id_created_at_idx
on public.cards (deck_id, created_at desc)
where archived_at is null;

create index if not exists cards_user_id_archived_at_idx
on public.cards (user_id, archived_at);

alter table public.cards enable row level security;

grant select, insert, update, delete on public.cards to authenticated;

drop policy if exists "Cards are viewable by their owner" on public.cards;
create policy "Cards are viewable by their owner"
on public.cards
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Cards are insertable by their owner" on public.cards;
create policy "Cards are insertable by their owner"
on public.cards
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.decks
    where decks.id = deck_id
      and decks.user_id = (select auth.uid())
  )
);

drop policy if exists "Cards are updatable by their owner" on public.cards;
create policy "Cards are updatable by their owner"
on public.cards
for update
to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.decks
    where decks.id = deck_id
      and decks.user_id = (select auth.uid())
  )
);

drop policy if exists "Cards are deletable by their owner" on public.cards;
create policy "Cards are deletable by their owner"
on public.cards
for delete
to authenticated
using ((select auth.uid()) = user_id);

drop trigger if exists set_cards_updated_at on public.cards;
create trigger set_cards_updated_at
before update on public.cards
for each row
execute function public.set_updated_at();
