-- Emoji reactions and comments on community posts.
-- Writes go only through server functions (service role); visitors never write directly.

create table if not exists public.post_reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.community_posts(id) on delete cascade not null,
  emoji text not null,
  visitor_token text not null,
  created_at timestamptz not null default now(),
  unique (post_id, visitor_token)
);
create index if not exists post_reactions_post_idx on public.post_reactions (post_id);

create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.community_posts(id) on delete cascade not null,
  author text not null default '',
  body text not null,
  lang text not null default 'en',
  created_at timestamptz not null default now()
);
create index if not exists post_comments_post_idx on public.post_comments (post_id, created_at);

grant select on public.post_reactions to anon, authenticated;
grant all on public.post_reactions to service_role;
alter table public.post_reactions enable row level security;
create policy "Anyone reads post reactions" on public.post_reactions
  for select to anon, authenticated using (true);

grant select on public.post_comments to anon, authenticated;
grant all on public.post_comments to service_role;
alter table public.post_comments enable row level security;
create policy "Anyone reads post comments" on public.post_comments
  for select to anon, authenticated using (true);
