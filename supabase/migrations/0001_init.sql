-- MOD/ARC database schema
-- Run via `supabase db push`, the Supabase SQL editor, or the setup script.

-- ============ Categories ============
create table if not exists public.categories (
  id text primary key,
  label text not null,
  short text not null,
  description text not null,
  icon text not null default 'gamepad',
  sort integer not null default 0
);

-- ============ Mods ============
create table if not exists public.mods (
  slug text primary key,
  title text not null,
  creator text not null,
  category_id text not null references public.categories(id),
  version text not null default '1.0.0',
  size_mb numeric not null default 0,
  downloads integer not null default 0,
  platforms text[] not null default '{}',
  tags text[] not null default '{}',
  summary text not null default '',
  description text not null default '',
  features jsonb not null default '[]',
  requirements jsonb not null default '[]',
  install_steps jsonb not null default '[]',
  versions jsonb not null default '[]',
  cover jsonb not null default '{}',
  download_url text,
  manifest_url text,
  featured boolean not null default false,
  is_new boolean not null default false,
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mods_category_idx on public.mods(category_id);
create index if not exists mods_status_idx on public.mods(status);
create index if not exists mods_downloads_idx on public.mods(downloads desc);

-- ============ Collections ============
create table if not exists public.collections (
  slug text primary key,
  title text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.collection_mods (
  collection_slug text not null references public.collections(slug) on delete cascade,
  mod_slug text not null references public.mods(slug) on delete cascade,
  position integer not null default 0,
  primary key (collection_slug, mod_slug)
);

-- ============ Submissions ============
create table if not exists public.submissions (
  id text primary key,
  title text not null,
  creator text not null,
  category_id text not null references public.categories(id),
  platforms text[] not null default '{}',
  size_mb numeric not null default 0,
  download_url text,
  status text not null default 'pending' check (status in ('pending', 'reviewing', 'approved', 'rejected')),
  note text not null default '',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- ============ Reports ============
create table if not exists public.reports (
  id text primary key,
  mod_slug text not null references public.mods(slug) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'triaged', 'closed')),
  opened_at timestamptz not null default now()
);

-- ============ Activity ============
create table if not exists public.activity (
  id text primary key,
  kind text not null check (kind in ('upload', 'approve', 'reject', 'report', 'hide', 'publish')),
  message text not null,
  meta text not null default '',
  actor text not null default 'system',
  created_at timestamptz not null default now()
);

-- ============ Download events (for trend charts) ============
create table if not exists public.download_events (
  id bigint generated always as identity primary key,
  mod_slug text not null references public.mods(slug) on delete cascade,
  occurred_at timestamptz not null default now()
);
create index if not exists download_events_mod_idx on public.download_events(mod_slug);
create index if not exists download_events_time_idx on public.download_events(occurred_at);

-- ============ Profiles (auth) ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now()
);

-- ============ Helpers ============
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists mods_set_updated_at on public.mods;
create trigger mods_set_updated_at
  before update on public.mods
  for each row execute function public.set_updated_at();

-- Automatically create a profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, coalesce(new.email, ''), 'member')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ RLS ============
alter table public.categories enable row level security;
alter table public.collections enable row level security;
alter table public.collection_mods enable row level security;
alter table public.mods enable row level security;
alter table public.submissions enable row level security;
alter table public.reports enable row level security;
alter table public.activity enable row level security;
alter table public.download_events enable row level security;
alter table public.profiles enable row level security;

-- Public read
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);

drop policy if exists "public read collections" on public.collections;
create policy "public read collections" on public.collections for select using (true);

drop policy if exists "public read collection_mods" on public.collection_mods;
create policy "public read collection_mods" on public.collection_mods for select using (true);

drop policy if exists "public read published mods" on public.mods;
create policy "public read published mods" on public.mods for select using (status = 'published');

drop policy if exists "admin manage categories" on public.categories;
create policy "admin manage categories" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manage collections" on public.collections;
create policy "admin manage collections" on public.collections for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manage collection_mods" on public.collection_mods;
create policy "admin manage collection_mods" on public.collection_mods for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manage mods" on public.mods;
create policy "admin manage mods" on public.mods for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manage submissions" on public.submissions;
create policy "admin manage submissions" on public.submissions for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manage reports" on public.reports;
create policy "admin manage reports" on public.reports for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manage activity" on public.activity;
create policy "admin manage activity" on public.activity for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin manage download_events" on public.download_events;
create policy "admin manage download_events" on public.download_events for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "admin read profiles" on public.profiles;
create policy "admin read profiles" on public.profiles for select
  using (public.is_admin());
