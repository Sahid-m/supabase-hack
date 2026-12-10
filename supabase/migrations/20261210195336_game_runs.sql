create table public.game_runs (
  id bigint generated always as identity primary key,
  scenario_id text not null check (char_length(scenario_id) <= 64),
  ending_id text not null check (char_length(ending_id) <= 200),
  ending_title text not null check (char_length(ending_title) <= 120),
  score int not null check (score between 0 and 1000),
  player_name text check (char_length(player_name) <= 60),
  user_id uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);

create index game_runs_scenario_idx on public.game_runs (scenario_id, ending_id);
create index game_runs_score_idx on public.game_runs (scenario_id, score desc);

alter table public.game_runs enable row level security;

create policy "Anyone can log a finished run" on public.game_runs
  for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

create policy "Anyone can read runs" on public.game_runs
  for select to anon, authenticated using (true);

create or replace function public.ending_stats(p_scenario text, p_ending text)
returns table (total_runs bigint, ending_runs bigint, distinct_endings bigint)
language sql stable security invoker set search_path = ''
as $$
  select count(*),
         count(*) filter (where ending_id = p_ending),
         count(distinct ending_id)
  from public.game_runs
  where scenario_id = p_scenario;
$$;

alter publication supabase_realtime add table public.game_runs;
