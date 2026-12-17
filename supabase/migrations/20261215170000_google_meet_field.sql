-- Add Google Meet link to site_content
insert into public.site_content (key, section, label, kind, translatable, sort_order, value_en, value_om, value_am)
values ('google_meet_url', 'live', 'Google Meet link (paste the meeting link here)', 'url', false, 62, '', '', '')
on conflict (key) do nothing;
