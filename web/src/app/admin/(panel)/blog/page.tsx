import type { Metadata } from "next";
import { blogConfigured, listAllPosts, type BlogPost } from "@/lib/blog";
import { blogCategories, categoryIndexMin } from "@/lib/blog-categories";
import { Note } from "../settings/ui";
import { BlogAdmin } from "./BlogAdmin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Blog | Infinite Journey admin" };

export default async function BlogAdminPage() {
  let posts: BlogPost[] = [];
  let loadError = "";
  try {
    posts = await listAllPosts();
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Blog</h1>
      <p className="mt-1 text-sm text-slate-600">
        Travel guides shown on /blog, on each topic page and in the &quot;Travel guides&quot; strip on the homepage. Saving updates the website straight
        away. The heading and intro at the top of /blog are in Page Content → Blog.
      </p>

      <div className="mt-6 space-y-3">
        {!blogConfigured ? (
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so posts cannot be loaded or saved, and the blog is empty.</Note>
        ) : null}
        {loadError ? (
          <Note tone="amber">
            Posts could not be loaded: {loadError}
            {/PGRST205|blog_posts/.test(loadError) ? " Run supabase/schema.sql and supabase/blog-seed.sql in Supabase to create the table and its first posts." : ""}
          </Note>
        ) : null}
        <Note>
          Topics: {Object.values(blogCategories).map((c) => c.label).join(", ")}. A topic page (/blog/category/…) shows in Google once it has{" "}
          {categoryIndexMin} or more published posts. Prefer <strong>Archive</strong> to Delete for a post that has been live: both take its page
          down, but archiving keeps the text.
        </Note>
      </div>

      <div className="mt-6">
        <BlogAdmin initial={posts} configured={blogConfigured && !loadError} />
      </div>
    </div>
  );
}
