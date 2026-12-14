drop trigger if exists on_auth_user_created_grant_first_admin on auth.users;
drop function if exists public.grant_first_admin();

alter table public.sermons
  add column if not exists audio_url text,
  add column if not exists bible_reference text not null default '',
  add column if not exists category text not null default '';

alter table public.ministries
  add column if not exists leader_id uuid references public.leaders(id) on delete set null;

alter table public.gallery_images
  add column if not exists media_type text not null default 'image',
  add column if not exists album text not null default 'General';

alter table public.announcements
  add column if not exists published_at timestamptz,
  add column if not exists expires_at timestamptz;

alter table public.prayer_requests
  add column if not exists status text not null default 'pending';

update public.prayer_requests
set status = case when handled then 'handled' else 'pending' end;

alter table public.prayer_requests
  add constraint prayer_requests_status_check
  check (status in ('pending', 'in_progress', 'handled'));

create table if not exists public.site_pages (
  id uuid primary key default gen_random_uuid(),
  slug_en text not null default '',
  slug_om text not null default '',
  slug_am text not null default '',
  title_en text not null default '',
  title_om text not null default '',
  title_am text not null default '',
  body_en text not null default '',
  body_om text not null default '',
  body_am text not null default '',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists site_pages_slug_en_key on public.site_pages (slug_en) where slug_en <> '';
create unique index if not exists site_pages_slug_om_key on public.site_pages (slug_om) where slug_om <> '';
create unique index if not exists site_pages_slug_am_key on public.site_pages (slug_am) where slug_am <> '';
create trigger site_pages_touch before update on public.site_pages
  for each row execute function public.touch_updated_at();

create table if not exists public.admin_activity (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id text not null,
  action text not null check (action in ('insert', 'update', 'delete')),
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists admin_activity_created_idx on public.admin_activity (created_at desc);

create table if not exists public.donation_transactions (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_reference text not null unique,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'ETB',
  donor_name text,
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'failed', 'refunded')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.site_pages enable row level security;
grant select on public.site_pages to anon, authenticated;
grant insert, update, delete on public.site_pages to authenticated;
grant all on public.site_pages to service_role;
create policy "Public reads published pages" on public.site_pages
  for select to anon, authenticated using (published);
create policy "Content staff read all pages" on public.site_pages
  for select to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );
create policy "Content staff insert pages" on public.site_pages
  for insert to authenticated with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );
create policy "Content staff update pages" on public.site_pages
  for update to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  ) with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );
create policy "Content staff delete pages" on public.site_pages
  for delete to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

grant select, insert, update, delete on public.user_roles to authenticated;
create policy "Admins manage user roles" on public.user_roles
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.prevent_last_admin_removal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.role = 'admin' then
    if tg_op = 'DELETE' then
      if (select count(*) from public.user_roles where role = 'admin') <= 1 then
        raise exception 'The last administrator cannot be removed';
      end if;
      return old;
    end if;
    if (new.role <> 'admin' or new.user_id <> old.user_id)
       and (select count(*) from public.user_roles where role = 'admin') <= 1 then
      raise exception 'The last administrator cannot be removed';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.prevent_last_admin_removal() from public, anon, authenticated;
drop trigger if exists user_roles_prevent_last_admin_removal on public.user_roles;
create trigger user_roles_prevent_last_admin_removal
  before update or delete on public.user_roles
  for each row execute function public.prevent_last_admin_removal();

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'ministries', 'leaders', 'sermons', 'events', 'gallery_images', 'announcements', 'site_content'
  ] loop
    execute format('drop policy if exists "Signed-in reads published, admins read all" on public.%I', table_name);
    execute format('drop policy if exists "Admins insert" on public.%I', table_name);
    execute format('drop policy if exists "Admins update" on public.%I', table_name);
    execute format('drop policy if exists "Admins delete" on public.%I', table_name);
    if table_name <> 'site_content' then
      execute format(
        'create policy "Content staff read all" on public.%I for select to authenticated using (
          published or
          (select public.has_role((select auth.uid()), ''admin'')) or
          (select public.has_role((select auth.uid()), ''editor''))
        )',
        table_name
      );
      execute format(
        'create policy "Content staff insert" on public.%I for insert to authenticated with check (
          (select public.has_role((select auth.uid()), ''admin'')) or
          (select public.has_role((select auth.uid()), ''editor''))
        )',
        table_name
      );
      execute format(
        'create policy "Content staff update" on public.%I for update to authenticated using (
          (select public.has_role((select auth.uid()), ''admin'')) or
          (select public.has_role((select auth.uid()), ''editor''))
        ) with check (
          (select public.has_role((select auth.uid()), ''admin'')) or
          (select public.has_role((select auth.uid()), ''editor''))
        )',
        table_name
      );
      execute format(
        'create policy "Content staff delete" on public.%I for delete to authenticated using (
          (select public.has_role((select auth.uid()), ''admin'')) or
          (select public.has_role((select auth.uid()), ''editor''))
        )',
        table_name
      );
    end if;
  end loop;
end;
$$;

drop policy if exists "Admins update site content" on public.site_content;
create policy "Content staff update site content" on public.site_content
  for update to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  ) with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

drop policy if exists "Admins read" on public.prayer_requests;
create policy "Admins read prayer requests" on public.prayer_requests
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "Admins update" on public.prayer_requests;
create policy "Admins update prayer requests" on public.prayer_requests
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "Admins delete" on public.prayer_requests;
create policy "Admins delete prayer requests" on public.prayer_requests
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

alter table public.admin_activity enable row level security;
grant select on public.admin_activity to authenticated;
grant all on public.admin_activity to service_role;
create policy "Content staff read activity" on public.admin_activity
  for select to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

alter table public.donation_transactions enable row level security;
grant select on public.donation_transactions to authenticated;
grant all on public.donation_transactions to service_role;
create policy "Admins read donation transactions" on public.donation_transactions
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.log_admin_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  row_data jsonb;
  record_key text;
begin
  row_data := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  record_key := coalesce(row_data ->> 'id', row_data ->> 'key', 'unknown');
  insert into public.admin_activity (table_name, record_id, action, actor_id)
  values (tg_table_name, record_key, lower(tg_op), auth.uid());
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

revoke execute on function public.log_admin_activity() from public, anon, authenticated;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'site_content', 'site_pages', 'ministries', 'leaders', 'sermons', 'events',
    'gallery_images', 'announcements', 'prayer_requests', 'user_roles'
  ] loop
    execute format('drop trigger if exists audit_admin_changes on public.%I', table_name);
    execute format(
      'create trigger audit_admin_changes after insert or update or delete on public.%I
       for each row execute function public.log_admin_activity()',
      table_name
    );
  end loop;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  104857600,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'audio/mpeg', 'audio/mp4', 'audio/wav']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins read media" on storage.objects;
drop policy if exists "Admins upload media" on storage.objects;
drop policy if exists "Admins update media" on storage.objects;
drop policy if exists "Admins delete media" on storage.objects;

create policy "Public reads media" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');
create policy "Content staff upload media" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'media' and (
      (select public.has_role((select auth.uid()), 'admin'))
      or (select public.has_role((select auth.uid()), 'editor'))
    )
  );
create policy "Content staff update media" on storage.objects
  for update to authenticated using (
    bucket_id = 'media' and (
      (select public.has_role((select auth.uid()), 'admin'))
      or (select public.has_role((select auth.uid()), 'editor'))
    )
  ) with check (
    bucket_id = 'media' and (
      (select public.has_role((select auth.uid()), 'admin'))
      or (select public.has_role((select auth.uid()), 'editor'))
    )
  );
create policy "Content staff delete media" on storage.objects
  for delete to authenticated using (
    bucket_id = 'media' and (
      (select public.has_role((select auth.uid()), 'admin'))
      or (select public.has_role((select auth.uid()), 'editor'))
    )
  );
