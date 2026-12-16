import "server-only";
import { cache } from "react";

/*
 * Blog posts: Supabase table blog_posts (supabase/schema.sql), edited in Admin → Blog. Talks to the REST API with
 * fetch, like leads.ts and site-settings.ts. Same model as EasyTrip's BlogPost (travel-app/src/lib/blog.ts).
 *
 * Public reads go through the data cache with the tag `blogTag`; every admin save clears it (Admin → Blog actions).
 * A read that fails throws BlogUnavailableError instead of returning "no posts":
 *   - during `next build` the build stops, so a blog with its posts missing is never deployed;
 *   - on a live revalidation Next keeps serving the last good page;
 *   - a post is only reported missing (404) when the database answered and it is not there.
 * Without SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (local work without a database) the blog is simply empty.
 */

const sbUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const blogConfigured = Boolean(sbUrl && sbKey);

/** Cache tag of every page that shows posts (blog pages, homepage strip, sitemap). */
export const blogTag = "blog-posts";

export const blogStatuses = ["draft", "published", "archived"] as const;
export type BlogStatus = (typeof blogStatuses)[number];

/** A row of public.blog_posts. Dates are YYYY-MM-DD. */
export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** HTML, or the plain "## heading / - item" format (see blog-html.ts). */
  content: string;
  /** /images/… path or https:// URL (Media library). */
  cover_image: string;
  /** Empty = the title. */
  cover_alt: string;
  /** Empty = "Infinite Journey team" (the agency is the author). */
  author: string;
  /** Empty = no "About the author" box. */
  author_bio: string;
  category: string;
  tags: string[];
  status: BlogStatus;
  /** Set when first published. */
  published_on: string | null;
  /** Last real change to the title or text of a published post. */
  revised_on: string | null;
  sort_order: number;
  /** Empty = the title. */
  seo_title: string;
  /** Empty = the excerpt. */
  seo_description: string;
  created_at: string;
  updated_at: string;
};

/** What cards, lists, the sidebar and the sitemap need: no body text. */
export type PostSummary = Pick<
  BlogPost,
  "id" | "slug" | "title" | "excerpt" | "cover_image" | "cover_alt" | "author" | "category" | "tags" | "published_on" | "revised_on" | "sort_order"
>;

const summaryColumns = "id,slug,title,excerpt,cover_image,cover_alt,author,category,tags,published_on,revised_on,sort_order";
/** Newest first; posts on the same day by sort order. */
const publicOrder = "order=published_on.desc.nullslast,sort_order.asc,created_at.desc";

export class BlogUnavailableError extends Error {
  constructor(cause: unknown) {
    super(`Blog posts could not be read from Supabase: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    this.name = "BlogUnavailableError";
  }
}

/** Supabase answered with an error. `code` is PostgreSQL's (23505 = unique violation) when it gave one. */
class RestError extends Error {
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

async function rest<T>(pathAndQuery: string, init: RequestInit & { next?: { tags: string[] } } = {}): Promise<T> {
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

const cached = { cache: "force-cache" as const, next: { tags: [blogTag] } };

async function publicRead<T>(pathAndQuery: string): Promise<T> {
  try {
    return await rest<T>(pathAndQuery, cached);
  } catch (e) {
    throw new BlogUnavailableError(e);
  }
}

/** Published posts, newest first, without their text. */
export const getPublishedPosts = cache(async (): Promise<PostSummary[]> => {
  if (!blogConfigured) return [];
  return publicRead<PostSummary[]>(`blog_posts?status=eq.published&select=${summaryColumns}&${publicOrder}`);
});

/** One published post with its text, or null when there is none at this address. */
export const getPublishedPost = cache(async (slug: string): Promise<BlogPost | null> => {
  if (!blogConfigured || !/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const rows = await publicRead<BlogPost[]>(`blog_posts?slug=eq.${slug}&status=eq.published&select=*&limit=1`);
  return rows[0] ?? null;
});

/** For sections that are extras on another page (the homepage strip): no posts instead of an error. */
export async function getPublishedPostsOrNone(): Promise<PostSummary[]> {
  try {
    return await getPublishedPosts();
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    return [];
  }
}

/* ---------------- Admin ---------------- */

const fresh = { cache: "no-store" as const };

/** Every post with its text, drafts included, as stored right now; last edited first. */
export async function listAllPosts(): Promise<BlogPost[]> {
  if (!blogConfigured) return [];
  return rest<BlogPost[]>("blog_posts?select=*&order=updated_at.desc", fresh);
}

export async function getPostById(id: string): Promise<BlogPost | null> {
  const rows = await rest<BlogPost[]>(`blog_posts?id=eq.${encodeURIComponent(id)}&select=*&limit=1`, fresh);
  return rows[0] ?? null;
}

/** The columns admin writes; id and the timestamps are the database's. */
export type PostWrite = Omit<BlogPost, "id" | "created_at" | "updated_at">;

function notConfigured(): never {
  throw new Error("Supabase is not connected (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY), so posts cannot be saved yet.");
}

/** Turns a duplicate slug into a message staff can act on. */
function friendly(e: unknown): never {
  if (e instanceof RestError && e.code === "23505") throw new Error("Another post already uses this address (slug). Choose a different one.");
  if (e instanceof RestError && e.code === "PGRST205") throw new Error("The blog_posts table does not exist yet: run supabase/schema.sql in Supabase.");
  throw e;
}

export async function insertPost(value: PostWrite): Promise<BlogPost> {
  if (!blogConfigured) notConfigured();
  const rows = await rest<BlogPost[]>("blog_posts", { ...fresh, method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(value) }).catch(friendly);
  return rows[0];
}

export async function updatePost(id: string, value: Partial<PostWrite>): Promise<BlogPost | null> {
  if (!blogConfigured) notConfigured();
  const rows = await rest<BlogPost[]>(`blog_posts?id=eq.${encodeURIComponent(id)}`, {
    ...fresh,
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ ...value, updated_at: new Date().toISOString() }),
  }).catch(friendly);
  return rows[0] ?? null;
}

export async function deletePost(id: string): Promise<void> {
  if (!blogConfigured) notConfigured();
  await rest(`blog_posts?id=eq.${encodeURIComponent(id)}`, { ...fresh, method: "DELETE" });
}
