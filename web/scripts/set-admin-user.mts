/*
 * Saves an admin account in the Supabase users table (supabase/schema.sql), with the password hashed.
 * Creates the user, or updates the password of an existing one.
 *
 *   ADMIN_USER=… ADMIN_PASSWORD=… SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… \
 *     node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/set-admin-user.mts
 *
 * Local Docker database: SUPABASE_URL=http://127.0.0.1:54321 and the key from docker/local-supabase.env.
 * Users are copied to live by scripts/push-db-to-live.sh.
 */
import { hashPassword } from "../src/lib/password.ts";

const { ADMIN_USER, ADMIN_PASSWORD, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!ADMIN_USER || !ADMIN_PASSWORD || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Set ADMIN_USER, ADMIN_PASSWORD, SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const now = new Date().toISOString();
const res = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/users?on_conflict=username`, {
  method: "POST",
  headers: {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=representation",
  },
  body: JSON.stringify({
    username: ADMIN_USER.trim(),
    password_hash: await hashPassword(ADMIN_PASSWORD),
    role: "admin",
    updated_at: now,
  }),
});
if (!res.ok) {
  console.error(`Supabase ${res.status}: ${await res.text()}`);
  process.exit(1);
}
const [user] = (await res.json()) as { username: string; role: string; created_at: string }[];
console.log(`Saved user "${user.username}" with role ${user.role} (created ${user.created_at}).`);
