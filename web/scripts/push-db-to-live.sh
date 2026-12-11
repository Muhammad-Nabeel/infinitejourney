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
# All data goes in one transaction: if anything fails, live is left as it was.
set -euo pipefail
cd "$(dirname "$0")/.."

LOCAL_DB_URL="${LOCAL_DB_URL:-postgres://postgres:postgres@127.0.0.1:${DB_PORT:-54322}/postgres}"
LIVE_DB_URL="$(grep -E '^SUPABASE_DB_URL=' .env.local | head -1 | cut -d= -f2- | tr -d '"'"'")"

if [[ -z "$LIVE_DB_URL" || "$LIVE_DB_URL" == *"<password>"* || "$LIVE_DB_URL" == *"[YOUR-PASSWORD]"* ]]; then
  echo "Set SUPABASE_DB_URL in .env.local with the real database password first." >&2
  exit 1
fi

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
  echo "commit;"
} | live_psql -q

echo "3/3 Check"
count_sql="select (select count(*) from public.site_settings) || ' site_settings, ' || (select count(*) from public.leads) || ' leads, ' || (select count(*) from public.users) || ' users'"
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
