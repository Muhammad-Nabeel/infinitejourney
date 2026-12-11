-- Local database only (compose.yaml). The same roles Supabase has, so PostgREST behaves like Supabase.
create role anon nologin noinherit;
create role service_role nologin noinherit bypassrls; -- like Supabase: the service key ignores row level security
create role authenticator login noinherit password 'authenticator';
grant anon to authenticator;
grant service_role to authenticator;
