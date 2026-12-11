import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui";
import { LatestPosts } from "@/components/sections";

export async function generateMetadata() {
  return seoMeta("blog");
}

export default async function BlogIndex() {
  const t = await getDictionary();
  const locale = await getLocale();
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.blog, path: "/blog" }]} />
      <div className="container-page pt-8"><h1 className="text-3xl font-bold sm:text-4xl">{t.home.blogTitle}</h1></div>
      <LatestPosts t={t} locale={locale} limit={100} />
    </>
  );
}
