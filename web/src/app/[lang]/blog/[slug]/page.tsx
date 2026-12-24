import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { articleSchema, fitDescription, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { getPublishedPost, getPublishedPosts } from "@/lib/blog";
import { renderPostHtml } from "@/lib/blog-html";
import { relatedPosts, serviceLinksForPost } from "@/lib/blog-links";
import { blogCategories, categoryLabel, categoryPath, isBlogCategory } from "@/lib/blog-categories";
import { isRemoteImage } from "@/lib/image-ref";
import { formatDay } from "@/lib/dates";
import { tourPaths, umrahPaths } from "@/lib/packages";
import { getActiveTours } from "@/lib/tours-data";
import { getVisas } from "@/lib/visas-data";
import { Breadcrumbs, JsonLd, Photo, SectionTitle } from "@/components/ui";
import { PostCard } from "@/components/blog/PostCard";
import { BlogSidebar } from "@/components/blog/BlogSidebar";

/*
 * A blog post, as on EasyTrip (travel-app/src/app/blog/[slug]/page.tsx): topic, title, author and dates, cover,
 * the text, "Plan this trip" links to the service pages it is about, the author's bio, related guides and a
 * sidebar to search the other guides. Published posts are built at deploy; a post published later is built on
 * its first visit. Every admin save refreshes these pages (blogTag).
 */

export async function generateStaticParams() {
  return (await getPublishedPosts()).map((p) => ({ slug: p.slug }));
}

const postPath = (slug: string) => `/blog/${slug}`;

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const p = await getPublishedPost((await params).slug);
  if (!p) return {};
  const meta = await pageMeta({
    locale: await getLocale(),
    path: postPath(p.slug),
    title: p.seo_title || p.title,
    description: p.seo_description || fitDescription(p.excerpt),
    image: p.cover_image || undefined,
  });
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: p.published_on ?? undefined,
      modifiedTime: p.revised_on ?? p.published_on ?? undefined,
      section: categoryLabel(p.category),
      tags: p.tags,
    },
  };
}

export default async function PostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { slug } = await params;
  const [p, all, visas, umrah, tours, tourPages, t, locale] = await Promise.all([getPublishedPost(slug), getPublishedPosts(), getVisas(), umrahPaths(), getActiveTours(), tourPaths(), getDictionary(), getLocale()]);
  if (!p) notFound();

  const path = postPath(p.slug);
  const author = p.author || `${site.name} team`;
  const updated = p.revised_on && p.published_on && p.revised_on > p.published_on ? p.revised_on : null;
  const label = categoryLabel(p.category);
  const topicHeading = isBlogCategory(p.category) ? blogCategories[p.category].heading : label;
  const html = renderPostHtml(p.content, new Set([...all.map((x) => postPath(x.slug)), ...visas.map((v) => `/visa/${v.slug}`), ...umrah, ...tourPages]));
  const plan = serviceLinksForPost(p, visas, tours);
  const related = relatedPosts(p, all);

  return (
    <>
      <JsonLd
        data={articleSchema({
          title: p.title,
          description: p.seo_description || fitDescription(p.excerpt),
          published: p.published_on ?? p.created_at.slice(0, 10),
          modified: updated,
          author: p.author,
          authorBio: p.author_bio,
          image: p.cover_image,
          path,
          section: label,
          keywords: p.tags,
        })}
      />
      <Breadcrumbs
        locale={locale}
        items={[
          { name: t.common.home, path: "/" },
          { name: t.nav.blog, path: "/blog" },
          { name: label, path: categoryPath(p.category) },
          { name: p.title, path },
        ]}
      />

      <div className="container-page grid gap-10 py-8 lg:grid-cols-[minmax(0,48rem)_18rem] lg:justify-between lg:py-10">
        <article className="min-w-0">
          <header>
            <Link href={href(locale, categoryPath(p.category))} className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-brand-dark hover:underline">
              {label}
            </Link>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{p.title}</h1>
            <p className="mt-3 text-sm text-slate-500">
              {t.blog.by} {author}
              {p.published_on ? (
                <>
                  {" · "}
                  {t.blog.published} <time dateTime={p.published_on}>{formatDay(p.published_on)}</time>
                </>
              ) : null}
              {updated ? (
                <>
                  {" · "}
                  {t.blog.updated} <time dateTime={updated}>{formatDay(updated)}</time>
                </>
              ) : null}
            </p>
          </header>

          {p.cover_image ? (
            <Photo
              src={p.cover_image}
              alt={p.cover_alt || p.title}
              className="mt-6 aspect-[16/9] w-full rounded-[var(--radius-card)]"
              sizes="(max-width: 1024px) 100vw, 768px"
              priority
              unoptimized={isRemoteImage(p.cover_image)}
            />
          ) : null}

          <div className="prose-ij mt-8" dangerouslySetInnerHTML={{ __html: html }} />

          {p.tags.length ? (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label={t.blog.tags}>
              {p.tags.map((x) => (
                <li key={x} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                  {x}
                </li>
              ))}
            </ul>
          ) : null}

          {plan.length ? (
            <section aria-labelledby="plan-trip" className="mt-10 rounded-[var(--radius-card)] bg-accent-soft p-6">
              <h2 id="plan-trip" className="text-xl font-bold">
                {t.blog.planTrip.replace("{brand}", site.name)}
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {plan.map((l) => (
                  <li key={l.href}>
                    <Link href={href(locale, l.href)} className="link-arrow inline-flex items-center gap-1 font-semibold text-brand-dark hover:underline">
                      {l.label} <span className="btn-arrow" aria-hidden>→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Only a real bio is shown; generic filler reads as unreviewed content. */}
          {p.author_bio ? (
            <section aria-labelledby="about-author" className="mt-8 rounded-[var(--radius-card)] bg-sand p-6">
              <h2 id="about-author" className="font-semibold">
                {t.blog.aboutAuthor}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                <strong>{author}</strong>: {p.author_bio}
              </p>
            </section>
          ) : null}
        </article>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <BlogSidebar
            currentSlug={p.slug}
            t={t.blog}
            posts={all.map((x) => ({
              slug: x.slug,
              href: href(locale, postPath(x.slug)),
              title: x.title,
              excerpt: x.excerpt,
              tags: x.tags,
              date: x.published_on ? formatDay(x.published_on, "short") : null,
            }))}
          />
        </aside>
      </div>

      {related.length ? (
        <section className="section bg-sand">
          <div className="container-page">
            <SectionTitle
              title={t.blog.related}
              action={
                <Link href={href(locale, categoryPath(p.category))} className="font-semibold text-brand-dark hover:underline">
                  {t.blog.moreIn.replace("{topic}", topicHeading.toLowerCase())} →
                </Link>
              }
            />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((x) => (
                <li key={x.id}>
                  <PostCard post={x} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
