import "server-only";
import { envAdminLogin } from "./admin-auth";
import { verifyPassword } from "./password";

/*
 * Admin accounts in the Supabase table users (supabase/schema.sql), checked at sign-in.
 * ADMIN_USER / ADMIN_PASSWORD from env still work as a fallback account, so the site can be
 * reached when Supabase is not set up or cannot be reached.
 */
const sbUrl = process.env.SUPABASE_URL;
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

type UserRow = { password_hash: string; role: string };

async function findUser(username: string): Promise<UserRow | null> {
  const res = await fetch(
    `${sbUrl}/rest/v1/users?username=eq.${encodeURIComponent(username)}&select=password_hash,role&limit=1`,
    { headers: { apikey: sbKey!, Authorization: `Bearer ${sbKey}` }, cache: "no-store" },
  );
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  const rows = (await res.json()) as UserRow[];
  return rows[0] ?? null;
}

/** True when the username and password belong to an admin. */
export async function checkAdminLogin(username: string, password: string) {
  if (sbUrl && sbKey && username) {
    try {
      const user = await findUser(username);
      if (user) return user.role === "admin" && (await verifyPassword(password, user.password_hash));
    } catch (e) {
      console.error("Admin sign-in: users table unavailable, trying the env account.", e);
    }
  }
  return envAdminLogin(username, password);
}
