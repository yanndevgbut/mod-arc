-- Members, bans, and site settings.
-- Apply after 0001_init.sql and 0002_categories.sql.

-- ============ Bans ============
alter table public.profiles add column if not exists banned boolean not null default false;

-- Admins can read every profile (policy exists in 0001) and update roles.
drop policy if exists "admin update profiles" on public.profiles;
create policy "admin update profiles" on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());

-- ============ Settings ============
create table if not exists public.settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;

drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);

drop policy if exists "admin manage settings" on public.settings;
create policy "admin manage settings" on public.settings for all
  using (public.is_admin()) with check (public.is_admin());

insert into public.settings (key, value)
values ('maintenance', 'off')
on conflict (key) do nothing;

-- ============ Activity kinds ============
-- The admin panel also records category, user, and settings changes.
alter table public.activity drop constraint if exists activity_kind_check;
alter table public.activity add constraint activity_kind_check
  check (kind in ('upload', 'approve', 'reject', 'report', 'hide', 'publish', 'user', 'category', 'settings'));

-- Members may log their own download events.
drop policy if exists "members insert download events" on public.download_events;
create policy "members insert download events" on public.download_events for insert
  to authenticated with check (true);

-- Backfill profiles for accounts created before this migration.
insert into public.profiles (id, email, role)
select id, coalesce(email, ''), 'member' from auth.users
on conflict (id) do nothing;

