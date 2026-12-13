create type public.app_role as enum ('admin', 'editor');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- The first account ever created becomes the admin.
create or replace function public.grant_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.grant_first_admin() from public, anon, authenticated;
create trigger on_auth_user_created_grant_first_admin
  after insert on auth.users for each row execute function public.grant_first_admin();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- Editable site text and settings
create table public.site_content (
  key text primary key,
  section text not null,
  label text not null,
  kind text not null default 'text',
  translatable boolean not null default true,
  value_en text not null default '',
  value_om text not null default '',
  value_am text not null default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon, authenticated;
grant update on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
create policy "Anyone reads site content" on public.site_content for select to anon, authenticated using (true);
create policy "Admins update site content" on public.site_content for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger site_content_touch before update on public.site_content for each row execute function public.touch_updated_at();

-- Collections share the same multilingual shape
do $$
declare t text;
begin
  foreach t in array array['ministries','leaders','sermons','events','gallery_images','announcements'] loop
    execute format($f$
      create table public.%1$I (
        id uuid primary key default gen_random_uuid(),
        title_en text not null default '',
        title_om text not null default '',
        title_am text not null default '',
        description_en text not null default '',
        description_om text not null default '',
        description_am text not null default '',
        image_url text,
        sort_order integer not null default 0,
        published boolean not null default true,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      );
      grant select on public.%1$I to anon;
      grant select, insert, update, delete on public.%1$I to authenticated;
      grant all on public.%1$I to service_role;
      alter table public.%1$I enable row level security;
      create policy "Public reads published" on public.%1$I for select to anon using (published);
      create policy "Signed-in reads published, admins read all" on public.%1$I for select to authenticated
        using (published or (select public.has_role((select auth.uid()), 'admin')));
      create policy "Admins insert" on public.%1$I for insert to authenticated
        with check ((select public.has_role((select auth.uid()), 'admin')));
      create policy "Admins update" on public.%1$I for update to authenticated
        using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
      create policy "Admins delete" on public.%1$I for delete to authenticated
        using ((select public.has_role((select auth.uid()), 'admin')));
      create trigger %1$s_touch before update on public.%1$I for each row execute function public.touch_updated_at();
      create index %1$s_sort_idx on public.%1$I (sort_order, created_at desc);
    $f$, t);
  end loop;
end $$;

alter table public.leaders add column role_en text not null default '', add column role_om text not null default '', add column role_am text not null default '';
alter table public.sermons add column speaker text not null default '', add column video_url text, add column sermon_date date;
alter table public.events add column location text not null default '', add column starts_at timestamptz, add column ends_at timestamptz;
create index sermons_date_idx on public.sermons (sermon_date desc);
create index events_starts_idx on public.events (starts_at);

-- Form submissions: written by server code only, read by admins only
create table public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  message text not null,
  is_confidential boolean not null default false,
  lang text not null default 'en',
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null default '',
  phone text not null default '',
  subject text not null default '',
  message text not null,
  lang text not null default 'en',
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  lang text not null default 'en',
  created_at timestamptz not null default now()
);
do $$
declare t text;
begin
  foreach t in array array['prayer_requests','contact_messages','newsletter_subscribers'] loop
    execute format($f$
      grant select, update, delete on public.%1$I to authenticated;
      grant all on public.%1$I to service_role;
      alter table public.%1$I enable row level security;
      create policy "Admins read" on public.%1$I for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
      create policy "Admins update" on public.%1$I for update to authenticated
        using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
      create policy "Admins delete" on public.%1$I for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
      create index %1$s_created_idx on public.%1$I (created_at desc);
    $f$, t);
  end loop;
end $$;

-- Photo uploads: admins only (photos are served to visitors by the site itself)
create policy "Admins read media" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.has_role((select auth.uid()), 'admin')));

-- Seed: editable text slots (empty until the church provides the real wording)
insert into public.site_content (key, section, label, kind, translatable, sort_order, value_en, value_om, value_am) values
  ('church_name', 'general', 'Church name', 'text', true, 1, 'Harayama Bate MKC Church', 'Harayama Bate MKC Church', 'Harayama Bate MKC Church'),
  ('church_tagline', 'general', 'Short tagline under the name', 'text', true, 2, 'Masarata Kristoos Church', 'Masarata Kristoos Church', 'Masarata Kristoos Church'),
  ('hero_title', 'home', 'Home: main welcome heading', 'text', true, 10, '', '', ''),
  ('hero_subtitle', 'home', 'Home: welcome sentence', 'longtext', true, 11, '', '', ''),
  ('welcome_body', 'home', 'Home: welcome paragraph', 'longtext', true, 12, '', '', ''),
  ('about_intro', 'about', 'About: introduction', 'longtext', true, 20, '', '', ''),
  ('about_history', 'about', 'About: our history', 'longtext', true, 21, '', '', ''),
  ('vision_text', 'vision', 'Vision', 'longtext', true, 30, '', '', ''),
  ('mission_text', 'vision', 'Mission', 'longtext', true, 31, '', '', ''),
  ('values_text', 'vision', 'Core values (one per line)', 'longtext', true, 32, '', '', ''),
  ('faith_intro', 'faith', 'Statement of faith: introduction', 'longtext', true, 40, '', '', ''),
  ('faith_body', 'faith', 'Statement of faith: articles (one per line)', 'longtext', true, 41, '', '', ''),
  ('address', 'contact', 'Church address', 'longtext', true, 50, '', '', ''),
  ('service_times', 'contact', 'Service times (one per line)', 'longtext', true, 51, '', '', ''),
  ('phone', 'contact', 'Phone number', 'text', false, 52, '', '', ''),
  ('email', 'contact', 'Email address', 'text', false, 53, '', '', ''),
  ('map_embed_url', 'contact', 'Google Maps embed link', 'url', false, 54, '', '', ''),
  ('live_embed_url', 'live', 'Live stream link (YouTube or Facebook video link)', 'url', false, 60, '', '', ''),
  ('live_schedule', 'live', 'Live stream schedule (one per line)', 'longtext', true, 61, '', '', ''),
  ('giving_intro', 'giving', 'Giving: introduction', 'longtext', true, 70, '', '', ''),
  ('bank_name', 'giving', 'Bank name', 'text', false, 71, '', '', ''),
  ('bank_account_name', 'giving', 'Bank account name', 'text', false, 72, '', '', ''),
  ('bank_account_number', 'giving', 'Bank account number', 'text', false, 73, '', '', ''),
  ('mobile_money_name', 'giving', 'Mobile money service (e.g. Telebirr)', 'text', false, 74, '', '', ''),
  ('mobile_money_number', 'giving', 'Mobile money number', 'text', false, 75, '', '', ''),
  ('giving_note', 'giving', 'Giving: extra note', 'longtext', true, 76, '', '', ''),
  ('facebook_url', 'social', 'Facebook page link', 'url', false, 80, '', '', ''),
  ('youtube_url', 'social', 'YouTube channel link', 'url', false, 81, '', '', ''),
  ('telegram_url', 'social', 'Telegram channel link', 'url', false, 82, '', '', ''),
  ('instagram_url', 'social', 'Instagram link', 'url', false, 83, '', '', '');

-- Seed: sample ministries and gallery photos (replace from the admin area)
insert into public.ministries (title_en, title_om, title_am, image_url, sort_order) values
  ('Worship & Choir', 'Waaqeffannaa fi Faarfannaa', 'አምልኮና መዘምራን', '/__l5e/assets-v1/c6515aed-6df4-4302-ac27-13b69e9a174b/choir.jpg', 1),
  ('Children', 'Tajaajila Daa''immanii', 'የልጆች አገልግሎት', '/__l5e/assets-v1/927882e1-d5c2-439d-a704-9d50b5d1f5f7/children.jpg', 2),
  ('Youth', 'Tajaajila Dargaggootaa', 'የወጣቶች አገልግሎት', '/__l5e/assets-v1/50c9ec9d-a438-401e-8869-78428c3585d9/youth.jpg', 3),
  ('Prayer', 'Tajaajila Kadhannaa', 'የጸሎት አገልግሎት', '/__l5e/assets-v1/b1640bf5-76f2-476e-996d-1599819539e1/prayer.jpg', 4),
  ('Bible Study', 'Qo''annoo Macaafa Qulqulluu', 'የመጽሐፍ ቅዱስ ጥናት', '/__l5e/assets-v1/eccd0fb9-52d0-4aef-984f-fb3ccb003ef7/bible-study.jpg', 5),
  ('Community Outreach', 'Tajaajila Hawaasaa', 'የማኅበረሰብ አገልግሎት', '/__l5e/assets-v1/b702ef36-4b91-4c94-8f98-f567774d5c6e/outreach.jpg', 6);

insert into public.gallery_images (title_en, title_om, title_am, image_url, sort_order) values
  ('Worship', 'Waaqeffannaa', 'አምልኮ', '/__l5e/assets-v1/5ea62091-30cb-414a-a1c6-306adf26798c/hero-worship.jpg', 1),
  ('Choir', 'Faarfattoota', 'መዘምራን', '/__l5e/assets-v1/c6515aed-6df4-4302-ac27-13b69e9a174b/choir.jpg', 2),
  ('Fellowship', 'Tokkummaa Obbolummaa', 'ኅብረት', '/__l5e/assets-v1/7c91d6ca-4b36-47cb-a642-4b9699c6aac3/fellowship.jpg', 3),
  ('Children', 'Daa''imman', 'ልጆች', '/__l5e/assets-v1/927882e1-d5c2-439d-a704-9d50b5d1f5f7/children.jpg', 4),
  ('Youth', 'Dargaggoota', 'ወጣቶች', '/__l5e/assets-v1/50c9ec9d-a438-401e-8869-78428c3585d9/youth.jpg', 5),
  ('Prayer', 'Kadhannaa', 'ጸሎት', '/__l5e/assets-v1/b1640bf5-76f2-476e-996d-1599819539e1/prayer.jpg', 6),
  ('Bible Study', 'Qo''annoo Macaafa Qulqulluu', 'የመጽሐፍ ቅዱስ ጥናት', '/__l5e/assets-v1/eccd0fb9-52d0-4aef-984f-fb3ccb003ef7/bible-study.jpg', 7),
  ('Serving our community', 'Hawaasa keenya tajaajiluu', 'ማኅበረሰባችንን ማገልገል', '/__l5e/assets-v1/b702ef36-4b91-4c94-8f98-f567774d5c6e/outreach.jpg', 8);