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

-- Travel insurance plans, edited in /admin/insurance-plans (src/lib/insurance.ts, insurance-data.ts). Shown on
-- /travel-insurance, its search and the country pages while is_active. regions: the price regions the plan covers
-- (schengen = Schengen countries & Turkey, world = rest of the world, usa = USA, Canada & Australia).
-- prices: [{ "duration": "7D", "individual": 3105, "family": 4830 }]; a missing or empty price = not sold.
-- age_loadings: percent added per person on individual plans, { "66-75": 50, "76-80": 75, "81-85": 100 }; null = not sold.
create table if not exists public.insurance_plans (
  id uuid primary key default gen_random_uuid(),
  insurer text not null,
  name text not null,
  regions text[] not null default '{}' check (regions <@ array['schengen', 'world', 'usa']::text[]),
  coverage text not null default '',
  currency text not null default 'PKR',
  prices jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  age_loadings jsonb not null default '{"66-75": 50, "76-80": 75, "81-85": 100}'::jsonb,
  discount_percent integer not null default 0 check (discount_percent between 0 and 90),
  insurer_logo text not null default '',
  insurer_logo_alt text not null default '',
  note text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.insurance_plans enable row level security;

-- Countries we sell travel insurance for, edited in /admin/insurance-countries. Each active country has a page at
-- /travel-insurance/<slug>; it is in Google and the sitemap only while indexable. region decides which plans it gets.
-- intro / requirements / details: plain text format (## heading, - item); empty intro and requirements are
-- generated from the country (src/lib/insurance-country-content.ts). faqs: [{ "q": "...", "a": "..." }].
-- revised_at: shown as "Last updated" and used as the sitemap date; moves only when the page's own text changes.
-- updated_at: any save, for admin and the push to live.
create table if not exists public.insurance_countries (
  code text primary key check (code ~ '^[A-Z]{2}$'),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  region text not null check (region in ('schengen', 'world', 'usa')),
  is_active boolean not null default true,
  indexable boolean not null default false,
  is_popular boolean not null default false,
  seo_title text not null default '',
  seo_description text not null default '',
  intro text not null default '',
  requirements text not null default '',
  details text not null default '',
  faqs jsonb not null default '[]'::jsonb,
  revised_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.insurance_countries enable row level security;

-- Visas, edited in /admin/visa (src/lib/visas.ts, visas-data.ts). Each active visa has a page at /visa/<slug>.
-- options: the visa types with their prices, [{ "name": "E-visa", "currency": "PKR", "rate": 10000, "service_charge": null }].
--   rate = our cost (B2B) and service_charge are for admin only and never reach the website: it shows their sum, the
--   customer price. While either is null, the page says the fee is on request.
-- documents, steps: ["...", "..."]. faqs: [{ "q": "...", "a": "..." }]. tour_slug: a tour in src/data/tours.ts.
-- checked_on: when the prices and processing time were last checked. revised_on: shown as "Last updated" and used as
-- the sitemap date; set when the visa is first shown, then moves only when the page's own text or prices change.
-- A visa with a revised_on has been live, so its slug no longer changes. updated_at: any save.
create table if not exists public.visas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  country text not null,
  label text not null,
  title_name text not null,
  region text not null check (region in ('gulf', 'europe', 'asia', 'americas', 'africa')),
  image text not null default '',
  image_alt text not null default '',
  summary text not null default '',
  documents jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  options jsonb not null default '[]'::jsonb,
  processing text not null default '',
  checked_on date,
  faqs jsonb not null default '[]'::jsonb,
  tour_slug text not null default '',
  is_active boolean not null default false,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  revised_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.visas enable row level security;

-- Umrah packages and the Hajj package, edited in /admin/umrah-packages (src/lib/umrah-packages.ts,
-- umrah-packages-data.ts). kind 'umrah': a page at /umrah-packages/<slug> while is_active. kind 'hajj': the one row
-- behind /hajj-packages; its title and description for Google are in Admin -> SEO.
-- title, badge, highlights: empty = made from the package (nights, star level, distance and first inclusions).
-- images: [{ "src": "...", "alt": "..." }], the first is the cover. hotels: [{ "city", "nights", "level" }].
-- itinerary: [{ "title", "text" }]. includes, excludes, highlights: ["..."]. departures: ["YYYY-MM-DD"]. faqs: [{ "q", "a" }].
-- price_pkr: per person for the stated sharing; null = "Price on request". checked_on: when it was last checked.
-- sharing 'none': no hotel in the price, e.g. the Umrah visa on its own.
-- was_live: the package has been on the website, so its slug no longer changes.
-- revised_on: shown as "Last updated" and used as the sitemap date; empty until the page's own text or price changes
-- (or a new package is first shown). updated_at: any save, for admin and the push to live.
create table if not exists public.umrah_packages (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'umrah' check (kind in ('umrah', 'hajj')),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  title text not null default '',
  badge text not null default '',
  stars integer check (stars between 1 and 5),
  distance text not null default '',
  summary text not null default '',
  images jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  nights integer not null check (nights between 1 and 90),
  hotels jsonb not null default '[]'::jsonb,
  includes jsonb not null default '[]'::jsonb,
  excludes jsonb not null default '[]'::jsonb,
  itinerary jsonb not null default '[]'::jsonb,
  departures jsonb not null default '[]'::jsonb,
  price_pkr integer check (price_pkr > 0),
  sharing text not null default 'quad' check (sharing in ('double', 'triple', 'quad', 'quoted', 'none')),
  checked_on date,
  faqs jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  was_live boolean not null default false,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  revised_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 'none' was added on 2026-12-24; a table created before that still has the old rule.
alter table public.umrah_packages drop constraint if exists umrah_packages_sharing_check;
alter table public.umrah_packages add constraint umrah_packages_sharing_check check (sharing in ('double', 'triple', 'quad', 'quoted', 'none'));

create unique index if not exists umrah_packages_one_hajj_idx on public.umrah_packages (kind) where kind = 'hajj';

alter table public.umrah_packages enable row level security;

-- Tour packages, edited in /admin/tour-packages (src/lib/tours.ts, tours-data.ts). kind 'abroad' and 'islamic' (Islamic
-- heritage): a page at /tours/<slug> while is_active; 'pakistan': at /tours/pakistan/<slug>.
-- title: empty = made from the name. visa_slug: the visa page linked from the tour, empty = none.
-- images, hotels, itinerary, includes, excludes, highlights, departures, faqs, price_pkr, checked_on, was_live, revised_on
-- and updated_at: as in umrah_packages.
create table if not exists public.tour_packages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('abroad', 'islamic', 'pakistan')),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug <> 'pakistan'),
  name text not null,
  title text not null default '',
  summary text not null default '',
  images jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  best_time text not null default '',
  nights integer not null check (nights between 1 and 90),
  hotels jsonb not null default '[]'::jsonb,
  includes jsonb not null default '[]'::jsonb,
  excludes jsonb not null default '[]'::jsonb,
  itinerary jsonb not null default '[]'::jsonb,
  departures jsonb not null default '[]'::jsonb,
  price_pkr integer check (price_pkr > 0),
  sharing text not null default 'twin' check (sharing in ('twin', 'triple', 'quad')),
  checked_on date,
  visa_slug text not null default '',
  faqs jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  was_live boolean not null default false,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  revised_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tour_packages enable row level security;

-- ---------------------------------------------------------------------------------------------------------------------
-- The ten sections of src/lib/catalog.ts, all edited with one screen (src/app/admin/(panel)/catalog).
-- In each: is_active = shown on the website; sort_order = the order staff chose; updated_at = last save, used by
-- scripts/push-db-to-live.sh. In those with pages: was_live = has been on the website, so its address is locked;
-- revised_on = "Last updated" and the sitemap date, moved only when what visitors read changes.
-- ---------------------------------------------------------------------------------------------------------------------

-- Airlines (/admin/airline-partners): a page at /airlines/<slug>. Without an intro the page is noindex.
-- grounded: why it is not flying; the airline then leaves every list. baggage [{fare, allowance}], sections [{title, text}].
create table if not exists public.airlines (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  iata text not null unique check (iata ~ '^[A-Z0-9]{2}$'),
  logo text not null default '',
  hub text not null default '',
  cities_from text not null default '',
  baggage_url text not null default '',
  grounded text not null default '',
  intro jsonb not null default '[]'::jsonb,
  baggage jsonb not null default '[]'::jsonb,
  sections jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  was_live boolean not null default false,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  revised_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.airlines enable row level security;

-- Flight routes (/admin/flight-routes): a page at /flights/<slug>, slug = <from_city>-to-<to_city> (cities: src/data/places.ts).
-- Without an intro the page is noindex. airlines, non_stop: IATA codes; non_stop only when stops = 'mixed'.
create table if not exists public.flight_routes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = from_city || '-to-' || to_city),
  from_city text not null,
  to_city text not null check (to_city <> from_city),
  region text not null check (region in ('gulf', 'uk-europe', 'asia', 'domestic')),
  stops text not null check (stops in ('direct', 'one-stop', 'mixed')),
  duration text not null default '',
  airlines jsonb not null default '[]'::jsonb,
  non_stop jsonb not null default '[]'::jsonb,
  fare_pkr integer check (fare_pkr > 0),
  checked_on date,
  intro jsonb not null default '[]'::jsonb,
  cheapest_months text not null default '',
  sections jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  was_live boolean not null default false,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  revised_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.flight_routes enable row level security;

-- Customer reviews (/admin/reviews), beside the Google reviews on / and /about-us. Never output as review schema.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null default '',
  trip text not null default '',
  rating integer not null default 5 check (rating between 1 and 5),
  body text not null default '',
  youtube_id text not null default '',
  is_verified boolean not null default false,
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.reviews enable row level security;

-- Destination guides (/admin/destinations): a page at /destinations/<slug>, linked from /tours.
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  country text not null,
  summary text not null default '',
  image text not null default '',
  image_alt text not null default '',
  overview text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  tips jsonb not null default '[]'::jsonb,
  best_time text not null default '',
  ideal_stay text not null default '',
  currency text not null default '',
  language text not null default '',
  airport text not null default '',
  tour_slug text not null default '',
  visa_slug text not null default '',
  faqs jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  was_live boolean not null default false,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  revised_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.destinations enable row level security;

-- Activities (/admin/activities): the "Things to do" cards. One with a description has a page at /activities/<slug>;
-- without one, its card links to the tour it is part of.
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  label text not null default '',
  summary text not null default '',
  image text not null default '',
  image_alt text not null default '',
  tour_slug text not null default '',
  destination_id uuid references public.destinations (id) on delete restrict,
  description text not null default '',
  duration text not null default '',
  location text not null default '',
  opening_hours text not null default '',
  best_time text not null default '',
  price_pkr integer check (price_pkr > 0),
  checked_on date,
  highlights jsonb not null default '[]'::jsonb,
  includes jsonb not null default '[]'::jsonb,
  excludes jsonb not null default '[]'::jsonb,
  notes jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  was_live boolean not null default false,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  revised_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.activities enable row level security;

-- Visa consultancy (/admin/visa-consultancy): the countries on /consultancy and in its form. One with an overview has a
-- page at /consultancy/<slug>; without one, its card links to the visa page (visa_slug).
-- checklists [{title, items[]}] per kind of applicant, fees [{label, amount, note}] = the embassy's own fees.
create table if not exists public.consultancy_visas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  country text not null,
  summary text not null default '',
  visa_slug text not null default '',
  overview text not null default '',
  processing text not null default '',
  validity text not null default '',
  service_fee_pkr integer check (service_fee_pkr > 0),
  checked_on date,
  fees jsonb not null default '[]'::jsonb,
  documents jsonb not null default '[]'::jsonb,
  checklists jsonb not null default '[]'::jsonb,
  apply_at text not null default '',
  biometrics text not null default '',
  interview text not null default '',
  wait_time text not null default '',
  bring jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  was_live boolean not null default false,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  revised_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.consultancy_visas enable row level security;

-- Transport (/admin/transport-locations, -vehicles, -routes): the search and prices on /transport.
-- prices [{vehicle_id, price_pkr}]: one price per vehicle for the whole journey. both_ways: the same prices back.
create table if not exists public.transport_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  kind text not null check (kind in ('airport', 'hotel', 'area', 'station', 'other')),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (city, name)
);
alter table public.transport_locations enable row level security;

create table if not exists public.transport_vehicles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  seats integer not null check (seats between 1 and 60),
  bags integer not null check (bags between 0 and 60),
  image text not null default '',
  image_alt text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.transport_vehicles enable row level security;

create table if not exists public.transport_routes (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.transport_locations (id) on delete restrict,
  to_id uuid not null references public.transport_locations (id) on delete restrict,
  both_ways boolean not null default true,
  prices jsonb not null default '[]'::jsonb,
  checked_on date,
  notes text not null default '',
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (from_id, to_id),
  check (from_id <> to_id)
);
alter table public.transport_routes enable row level security;

-- Job openings (/admin/careers), on /careers until closes_on has passed (empty = until hidden).
create table if not exists public.job_openings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  team text not null default '',
  location text not null,
  employment_type text not null,
  summary text not null default '',
  requirements jsonb not null default '[]'::jsonb,
  closes_on date,
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.job_openings enable row level security;

-- The site reads and writes these tables through the REST API with the service_role key. Tables created
-- over a direct psql connection (scripts/push-db-to-live.sh) do not get Supabase's usual grants, and the
-- API then answers "permission denied" for every settings read and lead.
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
