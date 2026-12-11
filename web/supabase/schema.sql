-- Leads table for the Infinite Journey website.
-- Run once in Supabase: SQL editor -> paste -> Run.
create table if not exists public.leads (
  id uuid primary key,
  created_at timestamptz not null default now(),
  kind text not null,
  page text not null,
  locale text not null default 'en',
  name text,
  phone text,
  email text,
  details jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'quoted', 'booked', 'travelled', 'lost'))
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_page_idx on public.leads (page);

-- The website uses the service-role key on the server only. Lock the table
-- for everyone else.
alter table public.leads enable row level security;

-- Site settings edited in /admin/settings, one row per group: keys 'business', 'contact', 'brand'.
-- The website falls back to the defaults in src/lib/site.ts while a row is missing.
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

-- Accounts that can sign in at /admin/login. Passwords are stored as scrypt hashes (src/lib/password.ts),
-- never as plain text. Add or change one with: node scripts/set-admin-user.mts (see that file).
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
