import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { getPublishedPosts } from "@/lib/blog";
import { blogCategories, blogCategoryKeys, categoryIndexMin, categoryPath, isBlogCategory } from "@/lib/blog-categories";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { BlogHub } from "@/components/blog/BlogHub";

/*
 * Topic hubs, as on EasyTrip (/blog/category/umrah): their own title, description, H1 and intro, so each can rank
 * as a page. A hub with fewer than `categoryIndexMin` posts is noindex and out of the sitemap (a thin page);
 * it is still there for visitors who pick the topic.
 */

export const dynamicParams = false;
export const generateStaticParams = () => blogCategoryKeys.map((category) => ({ category }));

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/category/[category]">) {
  const { category } = await params;
  if (!isBlogCategory(category)) return {};
  const c = blogCategories[category];
  const count = (await getPublishedPosts()).filter((p) => p.category === category).length;
  return pageMeta({ locale: await getLocale(), path: categoryPath(category), title: c.title, description: c.description, noindex: count < categoryIndexMin });
}

export default async function BlogCategoryPage({ params }: PageProps<"/[lang]/blog/category/[category]">) {
  const { category } = await params;
  if (!isBlogCategory(category)) notFound();
  const c = blogCategories[category];
  const [t, locale, all] = await Promise.all([getDictionary(), getLocale(), getPublishedPosts()]);
  const path = categoryPath(category);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.blog, path: "/blog" }, { name: c.label, path }]} />
      <PageHero title={c.heading} sub={c.intro} image="/images/plane-sunrise.jpg" />
      <BlogHub t={t} locale={locale} all={all} posts={all.filter((p) => p.category === category)} active={category} schema={{ name: c.heading, description: c.description, path }} />
    </>
  );
}
