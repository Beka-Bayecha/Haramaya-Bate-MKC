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

The dashboard is available at `/admin`. Apply the newest SQL migration in
`supabase/migrations` before using content modules, media uploads, prayer-request
management, team access, or giving reports. The migration enables RLS, limits
content changes to authenticated admins/editors, and restricts prayer and
donation records to admins.

The migration removes automatic first-user administrator assignment. After
creating the first trusted Supabase Auth account, promote it once in the
Supabase SQL editor:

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
