/**
 * Admin sign-in: one account from env (ADMIN_USER / ADMIN_PASSWORD).
 * The session is an httpOnly cookie "<expiry>.<HMAC-SHA256(expiry)>", signed with
 * ADMIN_SESSION_SECRET (or, if unset, a key derived from the admin credentials, so
 * changing the password signs everyone out). Web Crypto only: runs in proxy.ts and server actions.
 */
export const ADMIN_COOKIE = "ij_admin";
export const SESSION_SECONDS = 60 * 60 * 12; // 12 hours

const enc = new TextEncoder();

export const adminConfigured = () => Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD);

function secret() {
  return process.env.ADMIN_SESSION_SECRET || `${process.env.ADMIN_USER}:${process.env.ADMIN_PASSWORD}:ij-admin-session`;
}

async function hmac(value: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares two strings in time independent of where they differ. */
function safeEqual(a: string, b: string) {
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export function checkCredentials(user: string, pass: string) {
  if (!adminConfigured()) return false;
  // Evaluate both so a wrong username takes as long as a wrong password.
  const u = safeEqual(user, process.env.ADMIN_USER!);
  const p = safeEqual(pass, process.env.ADMIN_PASSWORD!);
  return u && p;
}

export async function createSession() {
  const exp = `${Math.floor(Date.now() / 1000) + SESSION_SECONDS}`;
  return `${exp}.${await hmac(exp)}`;
}

export async function verifySession(token: string | undefined) {
  if (!token || !adminConfigured()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(exp));
}

/** Only same-site /admin paths are allowed as a post-login destination. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/admin") && !next.startsWith("/admin/login") && !next.includes("//") ? next : "/admin";
}
