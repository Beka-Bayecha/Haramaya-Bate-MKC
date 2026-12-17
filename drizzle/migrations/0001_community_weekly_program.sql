-- Community Posts table
create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  title_en text not null default '',
  title_om text not null default '',
  title_am text not null default '',
  description_en text not null default '',
  description_om text not null default '',
  description_am text not null default '',
  author text not null default '',
  posted_date date,
  image_url text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.community_posts to anon;
grant select, insert, update, delete on public.community_posts to authenticated;
grant all on public.community_posts to service_role;
alter table public.community_posts enable row level security;
create policy "Public reads published community_posts" on public.community_posts for select to anon using (published);
create policy "Signed-in reads community_posts" on public.community_posts for select to authenticated
  using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert community_posts" on public.community_posts for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update community_posts" on public.community_posts for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete community_posts" on public.community_posts for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger community_posts_touch before update on public.community_posts for each row execute function public.touch_updated_at();
create index community_posts_sort_idx on public.community_posts (sort_order, created_at desc);

-- Weekly Programs table
create table public.weekly_programs (
  id uuid primary key default gen_random_uuid(),
  title_en text not null default '',
  title_om text not null default '',
  title_am text not null default '',
  description_en text not null default '',
  description_om text not null default '',
  description_am text not null default '',
  day_of_week text not null default '',
  program_time text not null default '',
  location text not null default '',
  image_url text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.weekly_programs to anon;
grant select, insert, update, delete on public.weekly_programs to authenticated;
grant all on public.weekly_programs to service_role;
alter table public.weekly_programs enable row level security;
create policy "Public reads published weekly_programs" on public.weekly_programs for select to anon using (published);
create policy "Signed-in reads weekly_programs" on public.weekly_programs for select to authenticated
  using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert weekly_programs" on public.weekly_programs for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update weekly_programs" on public.weekly_programs for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete weekly_programs" on public.weekly_programs for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger weekly_programs_touch before update on public.weekly_programs for each row execute function public.touch_updated_at();
create index weekly_programs_sort_idx on public.weekly_programs (sort_order, day_of_week);
