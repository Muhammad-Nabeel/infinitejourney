import "server-only";
import { createHmac } from "node:crypto";
import { fresh, rest, supabaseConfigured } from "./supabase-rest";
import { readSetting } from "./site-settings";
import type { Settings } from "./settings";

/*
 * Protection of the public forms (/api/leads, /api/insurance-booking) against scripts:
 * 1. A limit per visitor, always on. Counted in the database (form_hits), because on Netlify every server instance has
 *    its own memory. The address is stored only as a keyed hash and is deleted after a day.
 * 2. Cloudflare Turnstile, when it is on in Admin → Settings → Spam protection.
 * When the database or Cloudflare cannot answer, the request goes through: a lost booking costs more than some spam.
 */

/** Mobile networks put many customers behind one address, so this is well above what one person sends. */
const LIMIT = 10;
const WINDOW_SECONDS = 600;
const TIMEOUT_MS = 5000;

/** The Turnstile site key for the browser, or "" while protection is off. Never reads the secret into the page cache. */
export async function getFormSiteKey(): Promise<string> {
  const [enabled, siteKey] = await Promise.all([
    readSetting<unknown>("platform", { field: "formProtection->enabled" }),
    readSetting<unknown>("platform", { field: "formProtection->siteKey" }),
  ]);
  return (enabled as unknown) === true && typeof siteKey === "string" ? siteKey : "";
}

/** Null when the request may be saved, otherwise the answer to send back. `token`: false = a request without a form. */
export async function refuseSpam(request: Request, bucket: "form" | "whatsapp", token: unknown): Promise<Response | null> {
  const ip = visitorIp(request);
  if (ip && !(await underLimit(`${bucket}:${hash(ip)}`))) {
    return Response.json({ ok: false, code: "limit" }, { status: 429, headers: { "Retry-After": String(WINDOW_SECONDS) } });
  }
  if (token !== false && !(await passesTurnstile(token, ip))) return Response.json({ ok: false, code: "check" }, { status: 403 });
  return null;
}

/* ---------- Limit per visitor ---------- */

/** Netlify sets the first header itself, so a visitor cannot fake it there. The second is for other hosts and local tests. */
function visitorIp(request: Request) {
  const ip = (request.headers.get("x-nf-client-connection-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "").trim();
  return ip.startsWith("::ffff:") ? ip.slice(7) : ip;
}

/** One IPv6 connection owns a whole /64, so only that part is counted. */
function network(ip: string) {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":");
}

const hash = (ip: string) => createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY || "local").update(network(ip)).digest("hex").slice(0, 32);

async function underLimit(visitor: string) {
  if (supabaseConfigured) {
    try {
      return await rest<boolean>("rpc/take_form_hit", {
        ...fresh,
        method: "POST",
        body: JSON.stringify({ p_visitor: visitor, p_max: LIMIT, p_seconds: WINDOW_SECONDS }),
      });
    } catch (e) {
      // Also the case until supabase/schema.sql has been run again on this database.
      console.error("Form limit: counting in memory instead.", e instanceof Error ? e.message : e);
    }
  }
  return underLimitInMemory(visitor);
}

const hits = new Map<string, number[]>();

function underLimitInMemory(visitor: string) {
  const since = Date.now() - WINDOW_SECONDS * 1000;
  for (const [k, times] of hits) if (times[times.length - 1] < since) hits.delete(k);
  const recent = (hits.get(visitor) ?? []).filter((t) => t >= since);
  if (recent.length >= LIMIT) return false;
  hits.set(visitor, [...recent, Date.now()]);
  return true;
}

/* ---------- Turnstile ---------- */

/** Asks Cloudflare about a token. Null when it cannot answer. */
async function siteverify(secret: string, response: string, remoteip?: string) {
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response, ...(remoteip ? { remoteip } : {}) }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    return { success: data.success === true, errors: data["error-codes"] ?? [] };
  } catch (e) {
    console.error("Turnstile did not answer", e instanceof Error ? e.message : e);
    return null;
  }
}

async function passesTurnstile(token: unknown, ip: string) {
  const saved = await readSetting<Settings["formProtection"]>("platform", { field: "formProtection", fresh: true });
  if (!saved?.enabled || !saved.siteKey || !saved.secretKey) return true;
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  const answer = await siteverify(saved.secretKey, token, ip);
  if (!answer || answer.success) return true;
  // Our key or Cloudflare is at fault, not the visitor.
  if (answer.errors.some((e) => e === "invalid-input-secret" || e === "internal-error")) {
    console.error("Turnstile check skipped:", answer.errors.join(", "));
    return true;
  }
  return false;
}

/** For the admin form: false when Cloudflare says that this secret key does not exist. */
export async function secretKeyWorks(secret: string) {
  const answer = await siteverify(secret, "key-check");
  return !answer?.errors.includes("invalid-input-secret");
}
