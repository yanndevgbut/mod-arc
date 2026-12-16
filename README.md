# MOD/ARC

A catalog for game mods, app patches, and modding tools. Built with Next.js, React, TypeScript, and Supabase (Postgres + Auth).

The archive ships empty: files, collections, and categories are managed from the admin panel or directly in the Supabase dashboard.

## Stack

- Next.js 16 (App Router, Cache Components)
- React 19 + TypeScript
- Tailwind CSS 4
- Supabase: Postgres, Row Level Security, email/password + Google auth
- Deploy target: Vercel

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the env template and fill in your Supabase project values:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Where to find it |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (server-only, never commit) |

3. Apply the database schema. Run `supabase/migrations/0001_init.sql` then `supabase/migrations/0002_categories.sql` in the Supabase SQL editor.

4. Start the dev server:

   ```bash
   npm run dev
   ```

## Admin access

1. Create a user from `/admin/login` (email/password) or sign in with Google.
2. Promote the first user to admin in the Supabase SQL editor:

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

3. Sign in again and open `/admin`.

New signups are created as `member` by the `handle_new_user` trigger. Only admins can read or write unpublished rows, submissions, reports, and activity.

## Google sign-in

Enable the Google provider in Supabase → Authentication → Providers, then add the redirect URLs:

- `http://localhost:3000/auth/callback`
- `https://<your-vercel-domain>/auth/callback`

## Deploy to Vercel

Set the same environment variables in the Vercel project settings. `SUPABASE_SERVICE_ROLE_KEY` is required only for privileged server jobs; the current admin flows use the anon key plus RLS.

## Scripts

```bash
npm run dev     # dev server
npm run build   # production build
npm start       # serve the build
npm run lint    # eslint
```

## Notes

- Public pages read Supabase through a cookie-free anon client and are cached with `use cache` + tag revalidation.
- Admin mutations are server actions that call `revalidateTag` after writing.
- Files are hosted externally (MediaFire or any other host); the database stores the download URL and manifest metadata only.
