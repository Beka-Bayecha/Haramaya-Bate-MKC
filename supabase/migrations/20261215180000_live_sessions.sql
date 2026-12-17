-- Live stream sessions created and managed by the admin.
create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  title_en text not null default '',
  title_om text not null default '',
  title_am text not null default '',
  description_en text not null default '',
  description_om text not null default '',
  description_am text not null default '',
  stream_url text not null default '',       -- Google Meet, YouTube, or any URL
  scheduled_at timestamptz,                  -- optional: when the session starts
  is_live boolean not null default false,    -- admin toggles this to mark as "on air"
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select on public.live_sessions to anon;
grant select, insert, update, delete on public.live_sessions to authenticated;
grant all on public.live_sessions to service_role;

alter table public.live_sessions enable row level security;

-- Drop old policies if they exist to avoid conflicts
drop policy if exists "Public reads published live_sessions" on public.live_sessions;
drop policy if exists "Staff reads live_sessions" on public.live_sessions;
drop policy if exists "Staff insert live_sessions" on public.live_sessions;
drop policy if exists "Staff update live_sessions" on public.live_sessions;
drop policy if exists "Staff delete live_sessions" on public.live_sessions;

-- Create policies fresh
create policy "Public reads published live_sessions" on public.live_sessions
  for select to anon using (published);

create policy "Staff reads live_sessions" on public.live_sessions
  for select to authenticated using (
    published
    or (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Staff insert live_sessions" on public.live_sessions
  for insert to authenticated with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Staff update live_sessions" on public.live_sessions
  for update to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  )
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Staff delete live_sessions" on public.live_sessions
  for delete to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

drop trigger if exists live_sessions_touch on public.live_sessions;
create trigger live_sessions_touch
  before update on public.live_sessions
  for each row execute function public.touch_updated_at();

drop index if exists live_sessions_scheduled_idx;
drop index if exists live_sessions_live_idx;
create index live_sessions_scheduled_idx on public.live_sessions (scheduled_at desc);
create index live_sessions_live_idx on public.live_sessions (is_live) where is_live = true;
