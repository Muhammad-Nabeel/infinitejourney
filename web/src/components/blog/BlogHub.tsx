import Link from "next/link";
import type { PostSummary } from "@/lib/blog";
import { blogCategories, blogCategoryKeys, categoryPath, type BlogCategoryKey } from "@/lib/blog-categories";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { collectionSchema } from "@/lib/seo";
import { JsonLd } from "../ui";
import { PostCard } from "./PostCard";

/*
 * The post list of /blog and of each topic hub (/blog/category/<key>), as on EasyTrip's BlogIndex: topic chips
 * (only topics that have posts), the cards, and CollectionPage + ItemList schema for the posts listed.
 */
export function BlogHub({
  t,
  locale,
  all,
  posts,
  active,
  schema,
}: {
  t: Dictionary;
  locale: Locale;
  /** Every published post: decides which topic chips show. */
  all: PostSummary[];
  /** The posts this page lists. */
  posts: PostSummary[];
  active?: BlogCategoryKey;
  schema: { name: string; description: string; path: string };
}) {
  const topics = blogCategoryKeys.filter((k) => all.some((p) => p.category === k));
  const chip = (on: boolean) =>
    `inline-block rounded-full border px-4 py-2 text-sm font-medium transition ${on ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-navy-900 hover:border-brand hover:text-brand-dark"}`;

  return (
    <section className="section pt-8 sm:pt-10">
      <JsonLd data={collectionSchema({ ...schema, items: posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}` })) })} />
      <div className="container-page">
        {topics.length > 1 || active ? (
          <nav aria-label={t.blog.topics} className="mb-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{t.blog.topics}</h2>
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link href={href(locale, "/blog")} aria-current={active ? undefined : "page"} className={chip(!active)}>
                  {t.blog.allTopics}
                </Link>
              </li>
              {topics.map((k) => (
                <li key={k}>
                  <Link href={href(locale, categoryPath(k))} aria-current={active === k ? "page" : undefined} className={chip(active === k)}>
                    {blogCategories[k].label}
                  </Link>
                </li>
              ))}
            </ul>
            {active ? (
              <p className="mt-3 text-sm text-slate-500">
                {t.blog.showing.replace("{count}", String(posts.length)).replace("{topic}", blogCategories[active].label)}
              </p>
            ) : null}
          </nav>
        ) : null}

        {posts.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p.id}>
                <PostCard post={p} locale={locale} heading="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="card p-10 text-center text-slate-600">{t.blog.empty}</p>
        )}
      </div>
    </section>
  );
}
