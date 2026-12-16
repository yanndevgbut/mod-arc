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

3. Apply the database schema. Run these in order in the Supabase SQL editor:
   `supabase/migrations/0001_init.sql`, `0002_categories.sql`, then `0003_members.sql`.

4. Start the dev server:

   ```bash
   npm run dev
   ```

## Accounts and access

- `/login` has both **Sign in** and **Create account** (email/password or Google).
- New accounts are `member`: they can open file detail pages and download manifests. The public home and catalog show a sign-in dialog until a session exists.
- The first admin must be promoted manually after signing up:

  ```sql
  update public.profiles set role = 'admin' where email = 'you@example.com';
  ```

- `/admin` is protected twice: the proxy checks the session + `profiles.role`, and the admin layout re-checks the profile.
- Banned accounts are rejected by the proxy on their next request. Nothing is deleted when banning.
- Permanent account deletion uses the service-role key. Without `SUPABASE_SERVICE_ROLE_KEY`, the delete button stays disabled and ban still works.

## Admin panel

`/admin` includes:

- **Files** — add an app/tool/mod with an external download URL, publish or hide, feature, edit title/version.
- **Categories** — add shelves (id, label, short name, description, icon, sort) and delete empty ones.
- **Users** — promote/demote admins, ban or unban, delete accounts.
- **Settings** — turn site-wide maintenance mode on or off. Admins keep access; everyone else sees `/maintenance`.

## Google sign-in

Enable the Google provider in Supabase → Authentication → Providers, then add the redirect URLs:

- `http://localhost:3000/auth/callback`
- `https://<your-vercel-domain>/auth/callback`

Email confirmation links also land on `/auth/callback`, so keep the same URLs in the redirect allow list.

## Deploy to Vercel

Set the same environment variables in the Vercel project settings. `SUPABASE_SERVICE_ROLE_KEY` is required for permanent account deletion; the rest of the admin flows use the anon key plus RLS. After deploying, set the Supabase Site URL to the Vercel domain.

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
- Maintenance mode and bans are enforced in `src/proxy.ts`; server actions and the admin layout re-check the role server-side.
- Until the migrations are applied, the archive renders empty and the admin panel redirects to `/login` instead of failing the build.
