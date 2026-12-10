alter table public.posts
  add column author_name text default coalesce(auth.jwt() -> 'user_metadata' ->> 'full_name', auth.jwt() ->> 'email'),
  add column avatar_url text default (auth.jwt() -> 'user_metadata' ->> 'avatar_url');
