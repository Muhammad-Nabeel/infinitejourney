import "server-only";
import { hashPassword, verifyPassword } from "./password";

/*
 * Admin accounts in the Supabase table users (supabase/schema.sql), the only place they are kept:
 * no admin username or password in env or code. Add one or change a password with scripts/set-admin-user.mts.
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

// Checked when the username does not exist, so an unknown user takes as long as a wrong password.
let dummyHash: Promise<string> | undefined;

/**
 * True when the username and password belong to an admin.
 * Throws when the users table cannot be read (Supabase not set up or unreachable).
 */
export async function checkAdminLogin(username: string, password: string) {
  if (!username || !password) return false;
  const user = await findUser(username);
  if (!user) {
    await verifyPassword(password, await (dummyHash ??= hashPassword("no-such-user")));
    return false;
  }
  return user.role === "admin" && (await verifyPassword(password, user.password_hash));
}
