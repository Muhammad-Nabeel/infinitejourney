import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { hajjView, internationalTours, umrahPackages } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";

/** Rebuilt once a day, so departure dates that have passed drop off the page. */
export const revalidate = 86400;

/** The Hajj package from Admin → Umrah Packages: its own section (until Dec 2026 at /umrah-packages/hajj-package, redirected in next.config.ts). */
export async function generateMetadata() {
  return seoMeta("hajj", { image: (await hajjView())?.images[0] });
}

export default async function HajjPage() {
  const p = await hajjView();
  if (!p) notFound();
  const related = [...(await umrahPackages()), ...(await internationalTours()).filter((x) => x.badge === "Islamic heritage")];
  return <PackageDetail p={p} t={await getDictionary()} locale={await getLocale()} related={related} />;
}
