-- Member engagement: sign-in required to react/comment, admin replies on posts.

-- ── Reactions: tie rows to signed-in users ──────────────────────────────
alter table public.post_reactions
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- Old anonymous rows cannot be attributed; start clean for member reactions.
delete from public.post_reactions where user_id is null;

alter table public.post_reactions alter column user_id set not null;
alter table public.post_reactions drop column if exists visitor_token;
alter table public.post_reactions drop constraint if exists post_reactions_post_id_visitor_token_key;
alter table public.post_reactions drop constraint if exists post_reactions_post_user_unique;
alter table public.post_reactions add constraint post_reactions_post_user_unique unique (post_id, user_id);

grant insert, delete on public.post_reactions to authenticated;

drop policy if exists "Members react" on public.post_reactions;
drop policy if exists "Members undo own reaction" on public.post_reactions;
create policy "Members react" on public.post_reactions
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Members undo own reaction" on public.post_reactions
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- ── Comments: author identity + staff replies ──────────────────────────
alter table public.post_comments
  add column if not exists user_id uuid references auth.users(id) on delete cascade,
  add column if not exists user_email text not null default '',
  add column if not exists parent_comment_id uuid references public.post_comments(id) on delete cascade,
  add column if not exists is_admin_reply boolean not null default false;

grant insert, update, delete on public.post_comments to authenticated;

drop policy if exists "Members comment" on public.post_comments;
drop policy if exists "Staff reply to comments" on public.post_comments;
drop policy if exists "Staff update comments" on public.post_comments;
drop policy if exists "Staff delete comments" on public.post_comments;

create policy "Members comment" on public.post_comments
  for insert to authenticated
  with check (user_id = (select auth.uid()) and is_admin_reply = false);

create policy "Staff reply to comments" on public.post_comments
  for insert to authenticated
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Staff update comments" on public.post_comments
  for update to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  ) with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

create policy "Staff delete comments" on public.post_comments
  for delete to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or (select public.has_role((select auth.uid()), 'editor'))
  );

-- Audit staff moderation of comments.
drop trigger if exists audit_admin_changes on public.post_comments;
create trigger audit_admin_changes after insert or update or delete on public.post_comments
  for each row execute function public.log_admin_activity();
