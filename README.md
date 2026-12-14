# Haramaya Bate MKC

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Administration setup

The dashboard is available at `/admin`. For a new Supabase project, apply
`drizzle/migrations/0000_church_site_schema.sql` first to create the base tables,
then apply the newest migration in `supabase/migrations`. Existing projects
that already have the base schema can apply only the newer migration. These
migrations are required for content, prayer-request management, team access,
and giving reports.

Copy `.env.example` to `.env` and configure the matching Supabase project URL,
publishable key, and server-only service-role key. Set the same URL and
publishable key in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for
the browser client. Never expose the service-role key as a `VITE_` variable or
commit it.

Apply both migrations before creating Auth users; the newer migration removes
the base schema's automatic first-user administrator assignment. Then create
the first trusted Supabase Auth account and promote it in the Supabase SQL
editor:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users
where lower(email) = lower('ADMIN_EMAIL_HERE')
on conflict (user_id, role) do nothing;
```

Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only; it is used to invite users
and manage roles. Editors can manage website content and media. Only
administrators can read prayer requests, donation records, and change team
roles. Verified donation reports require a payment provider webhook to write
verified transactions; no payment provider is configured by this project.

Dashboard media uploads use Cloudinary. Set `VITE_CLOUDINARY_CLOUD_NAME` and
`VITE_CLOUDINARY_UPLOAD_PRESET` to your Cloudinary cloud name and an unsigned
upload preset. Configure allowed formats and upload limits in that preset.
Uploads use the preset directly; do not put a Cloudinary API secret in the
browser or in a `VITE_` variable.

## Bundled photos

The site keeps its photos in `public/images` for reliable local and production delivery.
These Unsplash photos are used under the Unsplash License:

- Hero worship — [Terren Hurst](https://unsplash.com/@terrenhurst), [photo](https://unsplash.com/photos/KU66acygwIY)
- Choir — [Green Liu](https://unsplash.com/@greenliustudio), [photo](https://unsplash.com/photos/ZaZcvU_WuF8)
- Fellowship — [Matthew de Livera](https://unsplash.com/@matthewdelivera), [photo](https://unsplash.com/photos/dKSDr8ho3hc)
- Prayer — [Ismael Paramo](https://unsplash.com/@ismaelparamo), [photo](https://unsplash.com/photos/vw-k5BXDVGY)
- Bible study — [Rod Long](https://unsplash.com/@rodlong), [photo](https://unsplash.com/photos/DRgrzQQsJDA)
- Outreach — [Ismael Paramo](https://unsplash.com/@ismaelparamo), [photo](https://unsplash.com/photos/Cns0h4ypRyA)
- Youth — [Nicolas Lobos](https://unsplash.com/@lobosnico), [photo](https://unsplash.com/photos/KTfAuP8gtYM)
- Children — [Elianna Gill](https://unsplash.com/@elianna_gill03), [photo](https://unsplash.com/photos/Ha3hcQ46xFI)

The homepage hero background video is stored in `public/videos/hero-background.mp4`.
