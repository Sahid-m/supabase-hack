create table public.game_saves (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  scenario_id text not null check (char_length(scenario_id) <= 64),
  day int not null default 1,
  slot int not null default 0,
  room text not null,
  px int not null default 0,
  pz int not null default 0,
  stats jsonb not null,
  flags text[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique (user_id, scenario_id)
);

alter table public.game_saves enable row level security;

create policy "Users manage their own saves" on public.game_saves
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
