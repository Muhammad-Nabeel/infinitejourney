#!/usr/bin/env bash
# Copies the local Docker database to the live Supabase project: schema first, then data.
#
#   cd web && bash scripts/push-db-to-live.sh
#
# Needs SUPABASE_DB_URL in .env.local (Supabase → Connect → Session pooler URI, real password).
# Safe to run again:
#   - supabase/schema.sql and supabase/storage.sql only create what is missing.
#   - site_settings: every local row replaces the live row with the same key (local wins).
#   - leads: local leads are added; leads already on live are never changed or removed.
#   - users: every local admin account replaces the live one with the same username (password hash and role).
#   - blog_posts: local posts are added; a post on both replaces the live copy only if the local one was saved later
#     (updated_at), so a post edited in the live admin is never overwritten by an older local copy.
#   - insurance_plans, visas, umrah_packages, tour_packages (by id) and insurance_countries (by code): the same rule as blog_posts, newer updated_at wins.
#   - the ten tables of src/lib/catalog.ts (catalog_tables below), by id: the same rule. Never run supabase/flights-seed.sql or
#     catalog-seed.sql on live: they would give the same rows other ids than local. This script copies the rows instead.
# All data goes in one transaction: if anything fails, live is left as it was.
set -euo pipefail
cd "$(dirname "$0")/.."

LOCAL_DB_URL="${LOCAL_DB_URL:-postgres://postgres:postgres@127.0.0.1:${DB_PORT:-54322}/postgres}"
LIVE_DB_URL="$(grep -E '^SUPABASE_DB_URL=' .env.local | head -1 | cut -d= -f2- | tr -d '"'"'")"

if [[ -z "$LIVE_DB_URL" || "$LIVE_DB_URL" == *"<password>"* || "$LIVE_DB_URL" == *"[YOUR-PASSWORD]"* ]]; then
  echo "Set SUPABASE_DB_URL in .env.local with the real database password first." >&2
  exit 1
fi

# A table comes after the ones it refers to.
catalog_tables=(airlines flight_routes reviews destinations activities consultancy_visas transport_locations transport_vehicles transport_routes job_openings)

local_psql() { psql "$LOCAL_DB_URL" -X -v ON_ERROR_STOP=1 "$@"; }
live_psql() { psql "$LIVE_DB_URL" -X -v ON_ERROR_STOP=1 "$@"; }

echo "1/3 Schema → live"
live_psql -q -f supabase/schema.sql
live_psql -q -f supabase/storage.sql

echo "2/3 Data: local → live"
{
  echo "begin;"
  local_psql -At -c "
    select format(
      'insert into public.site_settings (key, value, updated_at) values (%L, %L::jsonb, %L)
       on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at;',
      key, value, updated_at)
    from public.site_settings order by key"
  local_psql -At -c "
    select format(
      'insert into public.leads select * from json_populate_record(null::public.leads, %L) on conflict (id) do nothing;',
      row_to_json(l))
    from public.leads l order by created_at"
  local_psql -At -c "
    select format(
      'insert into public.users (username, password_hash, role, created_at, updated_at) values (%L, %L, %L, %L, %L)
       on conflict (username) do update set password_hash = excluded.password_hash, role = excluded.role, updated_at = excluded.updated_at;',
      username, password_hash, role, created_at, updated_at)
    from public.users order by username"
  local_psql -At -c "
    select format(
      'insert into public.blog_posts select * from json_populate_record(null::public.blog_posts, %L)
       on conflict (id) do update set
         slug = excluded.slug, title = excluded.title, excerpt = excluded.excerpt, content = excluded.content,
         cover_image = excluded.cover_image, cover_alt = excluded.cover_alt, author = excluded.author,
         author_bio = excluded.author_bio, category = excluded.category, tags = excluded.tags, status = excluded.status,
         published_on = excluded.published_on, revised_on = excluded.revised_on, sort_order = excluded.sort_order,
         seo_title = excluded.seo_title, seo_description = excluded.seo_description, updated_at = excluded.updated_at
       where excluded.updated_at > public.blog_posts.updated_at;',
      row_to_json(b))
    from public.blog_posts b order by created_at"
  local_psql -At -c "
    select format(
      'insert into public.insurance_plans select * from json_populate_record(null::public.insurance_plans, %L)
       on conflict (id) do update set
         insurer = excluded.insurer, name = excluded.name, regions = excluded.regions, coverage = excluded.coverage,
         currency = excluded.currency, prices = excluded.prices, features = excluded.features,
         age_loadings = excluded.age_loadings, discount_percent = excluded.discount_percent,
         insurer_logo = excluded.insurer_logo, insurer_logo_alt = excluded.insurer_logo_alt, note = excluded.note,
         is_active = excluded.is_active, sort_order = excluded.sort_order, updated_at = excluded.updated_at
       where excluded.updated_at > public.insurance_plans.updated_at;',
      row_to_json(p))
    from public.insurance_plans p order by created_at"
  local_psql -At -c "
    select format(
      'insert into public.insurance_countries select * from json_populate_record(null::public.insurance_countries, %L)
       on conflict (code) do update set
         name = excluded.name, slug = excluded.slug, region = excluded.region, is_active = excluded.is_active,
         indexable = excluded.indexable, is_popular = excluded.is_popular, seo_title = excluded.seo_title,
         seo_description = excluded.seo_description, intro = excluded.intro, requirements = excluded.requirements,
         details = excluded.details, faqs = excluded.faqs, revised_at = excluded.revised_at, updated_at = excluded.updated_at
       where excluded.updated_at > public.insurance_countries.updated_at;',
      row_to_json(c))
    from public.insurance_countries c order by code"
  local_psql -At -c "
    select format(
      'insert into public.visas select * from json_populate_record(null::public.visas, %L)
       on conflict (id) do update set
         slug = excluded.slug, country = excluded.country, label = excluded.label, title_name = excluded.title_name,
         region = excluded.region, image = excluded.image, image_alt = excluded.image_alt, summary = excluded.summary,
         documents = excluded.documents, steps = excluded.steps, options = excluded.options,
         processing = excluded.processing, checked_on = excluded.checked_on, faqs = excluded.faqs,
         tour_slug = excluded.tour_slug, is_active = excluded.is_active, sort_order = excluded.sort_order,
         seo_title = excluded.seo_title, seo_description = excluded.seo_description,
         revised_on = excluded.revised_on, updated_at = excluded.updated_at
       where excluded.updated_at > public.visas.updated_at;',
      row_to_json(v))
    from public.visas v order by sort_order"
  local_psql -At -c "
    select format(
      'insert into public.umrah_packages select * from json_populate_record(null::public.umrah_packages, %L)
       on conflict (id) do update set
         slug = excluded.slug, name = excluded.name, title = excluded.title, badge = excluded.badge,
         stars = excluded.stars, distance = excluded.distance, summary = excluded.summary, images = excluded.images,
         highlights = excluded.highlights, nights = excluded.nights, hotels = excluded.hotels,
         includes = excluded.includes, excludes = excluded.excludes, itinerary = excluded.itinerary,
         departures = excluded.departures, price_pkr = excluded.price_pkr, sharing = excluded.sharing,
         checked_on = excluded.checked_on, faqs = excluded.faqs, is_active = excluded.is_active,
         was_live = excluded.was_live, sort_order = excluded.sort_order, seo_title = excluded.seo_title,
         seo_description = excluded.seo_description, revised_on = excluded.revised_on, updated_at = excluded.updated_at
       where excluded.updated_at > public.umrah_packages.updated_at;',
      row_to_json(u))
    from public.umrah_packages u order by sort_order"
  local_psql -At -c "
    select format(
      'insert into public.tour_packages select * from json_populate_record(null::public.tour_packages, %L)
       on conflict (id) do update set
         kind = excluded.kind, slug = excluded.slug, name = excluded.name, title = excluded.title,
         summary = excluded.summary, images = excluded.images, highlights = excluded.highlights,
         best_time = excluded.best_time, nights = excluded.nights, hotels = excluded.hotels,
         includes = excluded.includes, excludes = excluded.excludes, itinerary = excluded.itinerary,
         departures = excluded.departures, price_pkr = excluded.price_pkr, sharing = excluded.sharing,
         checked_on = excluded.checked_on, visa_slug = excluded.visa_slug, faqs = excluded.faqs,
         is_active = excluded.is_active, was_live = excluded.was_live, sort_order = excluded.sort_order,
         seo_title = excluded.seo_title, seo_description = excluded.seo_description,
         revised_on = excluded.revised_on, updated_at = excluded.updated_at
       where excluded.updated_at > public.tour_packages.updated_at;',
      row_to_json(t))
    from public.tour_packages t order by sort_order"
  for table in "${catalog_tables[@]}"; do
    columns="$(local_psql -At -c "
      select string_agg(format('%1\$I = excluded.%1\$I', column_name), ', ' order by ordinal_position)
      from information_schema.columns where table_schema = 'public' and table_name = '$table' and column_name not in ('id', 'created_at')")"
    local_psql -At -c "
      select format(
        'insert into public.$table select * from json_populate_record(null::public.$table, %L)
         on conflict (id) do update set $columns
         where excluded.updated_at > public.$table.updated_at;',
        row_to_json(x))
      from public.$table x order by sort_order"
  done
  echo "commit;"
} | live_psql -q

echo "3/3 Check"
count_sql="select (select count(*) from public.site_settings) || ' site_settings, ' || (select count(*) from public.leads) || ' leads, ' || (select count(*) from public.users) || ' users, ' || (select count(*) from public.blog_posts) || ' blog_posts, ' || (select count(*) from public.insurance_plans) || ' insurance_plans, ' || (select count(*) from public.insurance_countries) || ' insurance_countries, ' || (select count(*) from public.visas) || ' visas, ' || (select count(*) from public.umrah_packages) || ' umrah_packages, ' || (select count(*) from public.tour_packages) || ' tour_packages'"
for table in "${catalog_tables[@]}"; do count_sql+=" || ', ' || (select count(*) from public.$table) || ' $table'"; done
echo "  local: $(local_psql -At -c "$count_sql")"
echo "  live:  $(live_psql -At -c "$count_sql")"
mismatch="$(local_psql -At -c "select key || '=' || md5(value::text) from public.site_settings order by key" \
  | diff - <(live_psql -At -c "select key || '=' || md5(value::text) from public.site_settings order by key \
    " | grep -Ff <(local_psql -At -c "select key || '=' from public.site_settings")) || true)"
if [[ -n "$mismatch" ]]; then
  echo "site_settings differ between local and live:" >&2
  echo "$mismatch" >&2
  exit 1
fi
echo "Done: every local site_settings row matches live."
