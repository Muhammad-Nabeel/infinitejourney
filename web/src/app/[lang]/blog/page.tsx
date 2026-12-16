import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { getBanner } from "@/lib/page-banners";
import { getPublishedPosts } from "@/lib/blog";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { BlogHub } from "@/components/blog/BlogHub";

// Hero (H1 and intro) from Admin → Page Content → Blog; posts from Admin → Blog. With no posts the page is noindex.
export async function generateMetadata() {
  const posts = await getPublishedPosts();
  return seoMeta("blog", { noindex: !posts.length });
}

export default async function BlogIndex() {
  const [t, locale, banner, posts] = await Promise.all([getDictionary(), getLocale(), getBanner("blog"), getPublishedPosts()]);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.blog, path: "/blog" }]} />
      <PageHero {...banner} />
      <BlogHub t={t} locale={locale} all={posts} posts={posts} schema={{ name: banner.title, description: banner.sub, path: "/blog" }} />
    </>
  );
}
