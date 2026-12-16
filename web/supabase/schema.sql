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

-- Blog posts, edited in /admin/blog (src/lib/blog.ts). Shown on /blog, /blog/<slug> and /blog/category/<category>
-- while status is 'published'. The slug is the post's address: it cannot change once the post has been published.
-- content: HTML (cleaned with an allow-list when saved and when shown) or the plain "## heading / - item" format.
-- published_on: shown as "Published". revised_on: shown as "Updated" and used as the sitemap date; set when the
-- title or text of a published post changes (not for a minor fix). updated_at: any save, for admin only.
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  cover_image text not null default '',
  cover_alt text not null default '',
  author text not null default '',
  author_bio text not null default '',
  category text not null default 'tips',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_on date,
  revised_on date,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_status_published_idx on public.blog_posts (status, published_on desc);

alter table public.blog_posts enable row level security;

-- The site reads and writes these tables through the REST API with the service_role key. Tables created
-- over a direct psql connection (scripts/push-db-to-live.sh) do not get Supabase's usual grants, and the
-- API then answers "permission denied" for every settings read and lead.
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
