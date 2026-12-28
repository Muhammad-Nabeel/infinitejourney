"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Tag } from "lucide-react";

/*
 * Sidebar of a blog post, as on EasyTrip (travel-app/src/components/features/blog/blog-search.tsx): search the
 * guides, filter them by topic tag, and the most recent ones. The posts are passed in from the server, so the
 * recent-guides links are in the HTML for crawlers; search and tags only filter that list in the browser.
 */

export type SidebarPost = { slug: string; href: string; title: string; excerpt: string; tags: string[]; date: string | null };

type Text = { search: string; searchLabel: string; noMatch: string; tags: string; recent: string };

export function BlogSidebar({ posts, currentSlug, t }: { posts: SidebarPost[]; currentSlug: string; t: Text }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const others = useMemo(() => posts.filter((p) => p.slug !== currentSlug), [posts, currentSlug]);
  const tags = useMemo(() => [...new Set(posts.flatMap((p) => p.tags))].sort(), [posts]);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (tag) return others.filter((p) => p.tags.includes(tag));
    if (!q) return [];
    return others.filter((p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q) || p.tags.some((x) => x.includes(q)));
  }, [others, q, tag]);
  const searching = Boolean(q || tag);

  const item = (p: SidebarPost) => (
    <li key={p.slug}>
      <Link href={p.href} className="block rounded-lg px-2 py-2 hover:bg-accent-soft">
        <span className="line-clamp-2 text-sm font-medium text-navy-900">{p.title}</span>
        {p.date ? <span className="text-xs text-slate-500">{p.date}</span> : null}
      </Link>
    </li>
  );

  return (
    <div className="space-y-5">
      <div className="card p-4">
        <label className="relative block">
          <span className="sr-only">{t.searchLabel}</span>
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setTag(null);
            }}
            placeholder={t.search}
            className="field ps-9 text-sm"
          />
        </label>
        {searching ? (
          results.length ? (
            <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3" aria-live="polite">
              {results.slice(0, 6).map(item)}
            </ul>
          ) : (
            <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-500" aria-live="polite">
              {t.noMatch.replace("{query}", tag ?? query.trim())}
            </p>
          )
        ) : null}
      </div>

      {tags.length ? (
        <div className="card p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Tag className="size-4 text-brand-dark" aria-hidden />
            {t.tags}
          </h2>
          <div className="flex flex-wrap gap-2">
            {tags.map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={tag === x}
                onClick={() => {
                  setTag(tag === x ? null : x);
                  setQuery("");
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${tag === x ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {others.length ? (
        <div className="card p-4">
          <h2 className="mb-2 text-sm font-semibold">{t.recent}</h2>
          <ul className="space-y-1">{others.slice(0, 5).map(item)}</ul>
        </div>
      ) : null}
    </div>
  );
}
