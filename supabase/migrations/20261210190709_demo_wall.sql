create table public.posts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  author text not null default (auth.jwt() ->> 'email'),
  content text not null check (char_length(content) between 1 and 500),
  image_path text,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy "Anyone can read posts" on public.posts
  for select to anon, authenticated using (true);

create policy "Users can create their own posts" on public.posts
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users can delete their own posts" on public.posts
  for delete to authenticated using ((select auth.uid()) = user_id);

alter publication supabase_realtime add table public.posts;

insert into storage.buckets (id, name, public) values ('wall', 'wall', true);

create policy "Users upload into their own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'wall' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users delete their own files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'wall' and (storage.foldername(name))[1] = (select auth.uid())::text);
