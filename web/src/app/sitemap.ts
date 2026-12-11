import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";
import { href, isTranslated, locales } from "@/lib/i18n";
import { routes, routeSlug, routesFrom, routesTo } from "@/data/routes";
import { airlines } from "@/data/airlines";
import { umrahPages, umrahTiers } from "@/data/umrah";
import { visas } from "@/data/visas";
import { tours, tourHref } from "@/data/tours";
import { posts } from "@/data/blog";
import { policies } from "@/data/policies";
import { toolList } from "@/components/sections";
import { fromHubs, hubIndexable, toHubs } from "@/lib/route-helpers";
import { getSitePages } from "@/lib/site-pages";

/** Every indexable page in English, plus its Urdu version once translated, with hreflang alternates. New data rows appear automatically. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getSitePages();
  const paths: { path: string; priority: number; lastModified?: Date }[] = [
    { path: "/", priority: 1 },
    { path: "/umrah-packages", priority: 0.95 },
    { path: "/hajj-packages", priority: 0.85 },
    { path: "/flights", priority: 0.9 },
    { path: "/visa", priority: 0.9 },
    { path: "/tours", priority: 0.8 },
    { path: "/tours/pakistan", priority: 0.7 },
    { path: "/hotels", priority: 0.7 },
    { path: "/consultancy", priority: 0.7 },
    { path: "/deals", priority: 0.7 },
    { path: "/tools", priority: 0.6 },
    { path: "/blog", priority: 0.6 },
    { path: "/about-us", priority: 0.5 },
    { path: "/contact", priority: 0.5 },
    ...umrahTiers.map((t) => ({ path: `/umrah-packages/${t.slug}`, priority: 0.9 })),
    ...umrahPages.map((p) => ({ path: `/umrah-packages/${p.slug}`, priority: 0.85 })),
    // Route pages only once they have a hand-written intro (others are noindex)
    ...routes.filter((r) => r.intro?.length).map((r) => ({ path: `/flights/${routeSlug(r)}`, priority: 0.8 })),
    // City hubs only once they list 3+ routes (others are noindex)
    ...fromHubs().filter((c) => hubIndexable(routesFrom(c.slug).length)).map((c) => ({ path: `/flights/from-${c.slug}`, priority: 0.6 })),
    ...toHubs().filter((c) => hubIndexable(routesTo(c.slug).length)).map((c) => ({ path: `/flights/to-${c.slug}`, priority: 0.6 })),
    ...airlines.filter((a) => routes.some((r) => r.airlines.includes(a.iata))).map((a) => ({ path: `/airlines/${a.slug}`, priority: 0.5 })),
    // Visa pages and blog posts: the date shown on the page.
    ...visas.map((v) => ({ path: `/visa/${v.slug}`, priority: 0.8, lastModified: new Date(`${v.updated}T00:00:00Z`) })),
    ...tours.map((t) => ({ path: tourHref(t), priority: 0.7 })),
    ...toolList.map((t) => ({ path: `/tools/${t.slug}`, priority: 0.6 })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, priority: 0.6, lastModified: new Date(`${p.updated ?? p.date}T00:00:00Z`) })),
    // Policies: the "Last updated" date shown on the page (changes when admin edits the text).
    ...policies.map((p) => ({ path: `/${p.slug}`, priority: 0.2, lastModified: new Date(`${pages.policies[p.slug].updated}T00:00:00Z`) })),
  ];

  return paths.flatMap(({ path, priority, lastModified }) => {
    // Urdu URLs only for pages that are really translated (see translatedToUrdu in i18n.ts).
    const live = locales.filter((l) => isTranslated(l, path));
    return live.map((l) => ({
      url: abs(href(l, path)),
      // Only real dates: Google ignores lastmod on sites where it always says "today". Phase 3 tables add updated_at.
      ...(lastModified ? { lastModified } : {}),
      priority: l === "en" ? priority : Math.max(0.1, priority - 0.2),
      ...(live.length > 1 ? { alternates: { languages: Object.fromEntries(live.map((x) => [x, abs(href(x, path))])) } } : {}),
    }));
  });
}
