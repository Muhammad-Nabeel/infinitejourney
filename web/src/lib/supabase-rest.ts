import "server-only";

/*
 * The Supabase REST API over fetch, shared by the content tables (blog.ts, insurance-data.ts, visas-data.ts).
 */

const sbUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const supabaseConfigured = Boolean(sbUrl && sbKey);

/** Supabase answered with an error. `code` is PostgreSQL's (23505 = unique violation) when it gave one. */
export class RestError extends Error {
  constructor(
    readonly status: number,
    readonly body: string,
  ) {
    super(`Supabase ${status}: ${body.slice(0, 300)}`);
  }
  get code(): string | undefined {
    try {
      return (JSON.parse(this.body) as { code?: string }).code;
    } catch {
      return undefined;
    }
  }
}

/** A slow or unreachable database must never stall a page: Netlify fails the build after 60 s per page. */
const TIMEOUT_MS = 8000;

/** For admin: what is stored right now. */
export const fresh = { cache: "no-store" as const };

export async function rest<T>(pathAndQuery: string, init: RequestInit & { next?: { tags: string[]; revalidate?: number } } = {}): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const call = (async () => {
    const res = await fetch(`${sbUrl}/rest/v1/${pathAndQuery}`, {
      ...init,
      headers: { apikey: sbKey!, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    if (!res.ok) throw new RestError(res.status, await res.text());
    const text = await res.text();
    return (text ? JSON.parse(text) : null) as T;
  })();
  // A timer instead of an AbortSignal: a signal turns off Next's request memoization.
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer from Supabase within ${TIMEOUT_MS / 1000} s`)), TIMEOUT_MS);
  });
  try {
    return await Promise.race([call, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
