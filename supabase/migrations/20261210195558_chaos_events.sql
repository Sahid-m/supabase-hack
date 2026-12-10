-- Real internet chatter (HN / Reddit) per scenario, used as LLM inspiration for chaos events.
create table public.source_posts (
  id bigint generated always as identity primary key,
  scenario_id text not null check (char_length(scenario_id) <= 64),
  source text not null check (source in ('reddit', 'hn')),
  external_id text not null check (char_length(external_id) <= 100),
  title text not null check (char_length(title) <= 500),
  body text check (char_length(body) <= 4000),
  url text check (char_length(url) <= 2000),
  score int not null default 0,
  created_at timestamptz,
  fetched_at timestamptz not null default now(),
  unique (scenario_id, source, external_id)
);

create index source_posts_scenario_fetched_idx on public.source_posts (scenario_id, fetched_at desc);

alter table public.source_posts enable row level security;

create policy "Anyone can read source posts" on public.source_posts
  for select to anon, authenticated using (true);

-- Generated chaos events (Dialogue payloads). Inserted only by the server with the secret key.
create table public.chaos_events (
  id bigint generated always as identity primary key,
  scenario_id text not null check (char_length(scenario_id) <= 64),
  day int not null check (day between 0 and 100),
  payload jsonb not null,
  source_ids bigint[] not null default '{}',
  created_at timestamptz not null default now()
);

create index chaos_events_scenario_idx on public.chaos_events (scenario_id, created_at desc);

alter table public.chaos_events enable row level security;

create policy "Anyone can read chaos events" on public.chaos_events
  for select to anon, authenticated using (true);
