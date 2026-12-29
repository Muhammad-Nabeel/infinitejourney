import type { MetadataRoute } from "next";
import { abs, absImage } from "@/lib/seo";
import { href, isTranslated, locales } from "@/lib/i18n";
import { umrahPages } from "@/data/umrah";
import { getPublishedPosts } from "@/lib/blog";
import { blogCategoryKeys, categoryIndexMin, categoryPath } from "@/lib/blog-categories";
import { policies } from "@/data/policies";
import { toolList } from "@/data/tools";
import { activityPath, consultancyPath, destinationPath, getActivities, getConsultancy, getDestinations, getJobs, getTransport } from "@/lib/catalog-views";
import { hubIndexable, routePath } from "@/lib/flights";
import { getFlights } from "@/lib/flights-data";
import { getSitePages } from "@/lib/site-pages";
import { getIndexableCountries, orNone } from "@/lib/insurance-data";
import { domesticTours, hajjView, internationalTours, umrahPackages } from "@/lib/packages";
import { getVisas } from "@/lib/visas-data";

/** Every indexable page in English, plus its Urdu version once translated, with hreflang alternates. New data rows appear automatically. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, posts, insurance, visas, packages, hajj, abroad, pakistan] = await Promise.all([getSitePages(), getPublishedPosts(), orNone(getIndexableCountries()), getVisas(), umrahPackages(), hajjView(), internationalTours(), domesticTours()]);
  const [flights, activities, destinations, consultancy, transport, jobs] = await Promise.all([getFlights(), getActivities(), getDestinations(), getConsultancy(), getTransport(), getJobs()]);
  /** A post's date as shown on it: "Updated", else "Published". */
  const postDate = (p: (typeof posts)[number]) => p.revised_on ?? p.published_on;
  const newest = (list: typeof posts) => list.map(postDate).filter((d): d is string => Boolean(d)).sort().at(-1);
  const day = (d: string | undefined | null) => (d ? new Date(`${d}T00:00:00Z`) : undefined);
  const paths: { path: string; priority: number; lastModified?: Date; images?: string[] }[] = [
    { path: "/", priority: 1 },
    // The hub lists the packages with their prices, so it changes when one of them does.
    { path: "/umrah-packages", priority: 0.95, lastModified: day(packages.map((p) => p.updated).filter((d): d is string => Boolean(d)).sort().at(-1)) },
    ...(hajj ? [{ path: "/hajj-packages", priority: 0.85, lastModified: day(hajj.updated) }] : []),
    { path: "/flights", priority: 0.9 },
    { path: "/visa", priority: 0.9 },
    { path: "/tours", priority: 0.8 },
    { path: "/tours/pakistan", priority: 0.7 },
    { path: "/hotels", priority: 0.7 },
    { path: "/consultancy", priority: 0.7 },
    { path: "/travel-insurance", priority: 0.7 },
    ...(transport.length ? [{ path: "/transport", priority: 0.7 }] : []),
    { path: "/deals", priority: 0.7 },
    { path: "/tools", priority: 0.6 },
    { path: "/about-us", priority: 0.5 },
    { path: "/contact", priority: 0.5 },
    ...(jobs.length ? [{ path: "/careers", priority: 0.4 }] : []),
    // Umrah packages (Admin → Umrah Packages): a date once their own text or price has changed.
    ...packages.map((p) => ({ path: p.path, priority: 0.9, lastModified: day(p.updated) })),
    ...umrahPages.map((p) => ({ path: `/umrah-packages/${p.slug}`, priority: 0.85 })),
    // Route pages only once they have a hand-written intro (others are noindex)
    ...flights.routes.filter((r) => r.intro.length).map((r) => ({ path: routePath(r), priority: 0.8, lastModified: day(r.updated) })),
    // City hubs only once they list 3+ routes (others are noindex)
    ...flights.fromHubs.filter((c) => hubIndexable(flights.routesFrom(c.slug).length)).map((c) => ({ path: `/flights/from-${c.slug}`, priority: 0.6 })),
    ...flights.toHubs.filter((c) => hubIndexable(flights.routesTo(c.slug).length)).map((c) => ({ path: `/flights/to-${c.slug}`, priority: 0.6 })),
    ...flights.airlines.filter((a) => a.text && flights.servedBy(a.iata).length).map((a) => ({ path: `/airlines/${a.slug}`, priority: 0.5, lastModified: day(a.updated) })),
    // Admin → Destinations, Activities and Visa Consultancy: those with a page of their own.
    ...destinations.map((d) => ({ path: destinationPath(d), priority: 0.6, lastModified: day(d.revised_on) })),
    ...activities.filter((a) => a.description).map((a) => ({ path: activityPath(a), priority: 0.6, lastModified: day(a.revised_on) })),
    ...consultancy.filter((c) => c.overview).map((c) => ({ path: consultancyPath(c), priority: 0.6, lastModified: day(c.revised_on) })),
    // Visa pages and blog posts: the date shown on the page.
    ...visas.map((v) => ({ path: `/visa/${v.slug}`, priority: 0.8, lastModified: day(v.updated) })),
    // Tours (Admin → Tour Packages): as the Umrah packages.
    ...[...abroad, ...pakistan].map((p) => ({ path: p.path, priority: 0.7, lastModified: day(p.updated) })),
    ...toolList.map((t) => ({ path: `/tools/${t.slug}`, priority: 0.6 })),
    // Blog (Admin → Blog): the hub while it has posts, topic hubs once they list enough posts to be indexed
    // (others are noindex), and each post with its cover image.
    ...(posts.length ? [{ path: "/blog", priority: 0.6, lastModified: day(newest(posts)) }] : []),
    ...blogCategoryKeys
      .map((k) => ({ k, list: posts.filter((p) => p.category === k) }))
      .filter(({ list }) => list.length >= categoryIndexMin)
      .map(({ k, list }) => ({ path: categoryPath(k), priority: 0.5, lastModified: day(newest(list)) })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, priority: 0.6, lastModified: day(postDate(p)), images: p.cover_image ? [absImage(p.cover_image)] : undefined })),
    // Travel insurance country pages marked "Show in Google" in Admin → Insurance Countries; their "Last updated" date.
    ...insurance.map((c) => ({ path: `/travel-insurance/${c.slug}`, priority: 0.6, lastModified: new Date(c.revised_at) })),
    // Policies: the "Last updated" date shown on the page (changes when admin edits the text).
    ...policies.map((p) => ({ path: `/${p.slug}`, priority: 0.2, lastModified: new Date(`${pages.policies[p.slug].updated}T00:00:00Z`) })),
  ];

  return paths.flatMap(({ path, priority, lastModified, images }) => {
    // Urdu URLs only for pages that are really translated (see translatedToUrdu in i18n.ts).
    const live = locales.filter((l) => isTranslated(l, path));
    return live.map((l) => ({
      url: abs(href(l, path)),
      // Only real dates: Google ignores lastmod on sites where it always says "today". Phase 3 tables add updated_at.
      ...(lastModified ? { lastModified } : {}),
      ...(images?.length ? { images } : {}),
      priority: l === "en" ? priority : Math.max(0.1, priority - 0.2),
      ...(live.length > 1 ? { alternates: { languages: Object.fromEntries(live.map((x) => [x, abs(href(x, path))])) } } : {}),
    }));
  });
}
