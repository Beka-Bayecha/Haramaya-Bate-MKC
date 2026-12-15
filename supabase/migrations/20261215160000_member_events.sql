-- Admin notifications for member activity: signups, sign-in/out, reactions, comments, replies.

create table if not exists public.member_events (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  user_id uuid,
  user_email text not null default '',
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists member_events_created_idx on public.member_events (created_at desc);

grant select on public.member_events to authenticated;
grant all on public.member_events to service_role;
alter table public.member_events enable row level security;
create policy "Staff reads member events" on public.member_events
  for select to authenticated using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

-- Generic logger used by triggers below.
create or replace function public.log_member_activity()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  row_data jsonb;
  event_kind text;
  event_detail text;
  actor uuid;
begin
  row_data := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;

  if tg_table_name = 'users' then
    event_kind := 'member_signup';
    actor := (row_data ->> 'id')::uuid;
  elsif tg_table_name = 'post_reactions' then
    event_kind := 'member_reaction';
    actor := (row_data ->> 'user_id')::uuid;
    event_detail := coalesce(row_data ->> 'emoji', '') || ' on post ' || coalesce(row_data ->> 'post_id', '');
  elsif tg_table_name = 'post_comments' then
    if coalesce((row_data ->> 'is_admin_reply')::boolean, false) then
      event_kind := 'staff_reply';
    else
      event_kind := 'member_comment';
    end if;
    actor := nullif(row_data ->> 'user_id', '')::uuid;
    event_detail := left(coalesce(row_data ->> 'body', ''), 120);
  else
    return coalesce(new, old);
  end if;

  insert into public.member_events (kind, user_id, user_email, detail)
  values (
    event_kind,
    actor,
    coalesce(
      nullif(row_data ->> 'user_email', ''),
      (select email from auth.users where id = actor)
    ),
    coalesce(event_detail, '')
  );
  return coalesce(new, old);
end $$;
revoke execute on function public.log_member_activity() from public, anon, authenticated;

drop trigger if exists member_events_signup on auth.users;
create trigger member_events_signup after insert on auth.users
  for each row execute function public.log_member_activity();

drop trigger if exists member_events_reaction on public.post_reactions;
create trigger member_events_reaction after insert on public.post_reactions
  for each row execute function public.log_member_activity();

drop trigger if exists member_events_comment on public.post_comments;
create trigger member_events_comment after insert on public.post_comments
  for each row execute function public.log_member_activity();
