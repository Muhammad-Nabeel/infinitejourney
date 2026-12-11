import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { articleSchema, pageMeta } from "@/lib/seo";
import { postBySlug, posts } from "@/data/blog";
import { Breadcrumbs, JsonLd, Photo, RelatedLinks } from "@/components/ui";
import { formatDay } from "@/lib/dates";

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  return pageMeta({ locale: await getLocale(), path: `/blog/${p.slug}`, title: p.title, description: p.description, image: p.image });
}

export default async function PostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <JsonLd data={articleSchema({ ...p, path: `/blog/${p.slug}` })} />
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.blog, path: "/blog" }, { name: p.title, path: `/blog/${p.slug}` }]} />
      <article className="container-page max-w-3xl py-10">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{p.title}</h1>
        <p className="mt-3 text-sm text-slate-500">
          {p.author} · Published <time dateTime={p.date}>{formatDay(p.date)}</time>
          {p.updated && p.updated > p.date ? <> · Updated <time dateTime={p.updated}>{formatDay(p.updated)}</time></> : null}
        </p>
        <Photo src={p.image} alt={p.title} className="mt-6 aspect-[16/9] w-full rounded-[var(--radius-card)]" sizes="(max-width: 768px) 100vw, 768px" priority />
        <div className="prose-ij mt-8">
          {p.body.map((b, i) =>
            "h2" in b ? <h2 key={i}>{b.h2}</h2> : "p" in b ? <p key={i}>{b.p}</p> : <ul key={i}>{b.ul.map((x) => <li key={x}>{x}</li>)}</ul>,
          )}
        </div>
      </article>
      <RelatedLinks title={t.common.related} links={(p.related ?? []).map((r) => ({ label: r.label, href: href(locale, r.href) }))} />
    </>
  );
}
