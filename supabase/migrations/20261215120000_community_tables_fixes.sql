-- Migration: community_posts and weekly_programs
-- Fixes: editor RLS, admin_activity audit triggers, correct policies matching the existing pattern

-- ───────────────────────────────────────────────
-- community_posts
-- ───────────────────────────────────────────────
create table if not exists public.community_posts (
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

drop policy if exists "Public reads published community_posts" on public.community_posts;
drop policy if exists "Signed-in reads community_posts" on public.community_posts;
drop policy if exists "Admins insert community_posts" on public.community_posts;
drop policy if exists "Admins update community_posts" on public.community_posts;
drop policy if exists "Admins delete community_posts" on public.community_posts;

create policy "Public reads published community_posts" on public.community_posts
  for select to anon using (published);

create policy "Content staff reads community_posts" on public.community_posts
  for select to authenticated using (
    published
    or (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Content staff insert community_posts" on public.community_posts
  for insert to authenticated with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Content staff update community_posts" on public.community_posts
  for update to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  ) with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Content staff delete community_posts" on public.community_posts
  for delete to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

drop trigger if exists community_posts_touch on public.community_posts;
create trigger community_posts_touch
  before update on public.community_posts
  for each row execute function public.touch_updated_at();

create index if not exists community_posts_sort_idx on public.community_posts (sort_order, created_at desc);

-- ───────────────────────────────────────────────
-- weekly_programs
-- ───────────────────────────────────────────────
create table if not exists public.weekly_programs (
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

drop policy if exists "Public reads published weekly_programs" on public.weekly_programs;
drop policy if exists "Signed-in reads weekly_programs" on public.weekly_programs;
drop policy if exists "Admins insert weekly_programs" on public.weekly_programs;
drop policy if exists "Admins update weekly_programs" on public.weekly_programs;
drop policy if exists "Admins delete weekly_programs" on public.weekly_programs;

create policy "Public reads published weekly_programs" on public.weekly_programs
  for select to anon using (published);

create policy "Content staff reads weekly_programs" on public.weekly_programs
  for select to authenticated using (
    published
    or (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Content staff insert weekly_programs" on public.weekly_programs
  for insert to authenticated with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Content staff update weekly_programs" on public.weekly_programs
  for update to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  ) with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Content staff delete weekly_programs" on public.weekly_programs
  for delete to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

drop trigger if exists weekly_programs_touch on public.weekly_programs;
create trigger weekly_programs_touch
  before update on public.weekly_programs
  for each row execute function public.touch_updated_at();

create index if not exists weekly_programs_sort_idx on public.weekly_programs (sort_order, day_of_week);

-- ───────────────────────────────────────────────
-- Audit triggers for admin_activity
-- ───────────────────────────────────────────────
do $$
declare
  tbl text;
begin
  foreach tbl in array array['community_posts', 'weekly_programs'] loop
    execute format('drop trigger if exists audit_admin_changes on public.%I', tbl);
    execute format(
      'create trigger audit_admin_changes after insert or update or delete on public.%I
       for each row execute function public.log_admin_activity()',
      tbl
    );
  end loop;
end;
$$;
