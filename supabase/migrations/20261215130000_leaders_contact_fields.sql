-- Add phone and email contact fields to leaders
alter table public.leaders
  add column if not exists phone text not null default '',
  add column if not exists email text not null default '';
