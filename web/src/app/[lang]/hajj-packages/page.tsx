import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { hajjView, internationalTours, umrahPackages } from "@/lib/packages";
import { PackageDetail } from "@/components/PackageDetail";

/** Hajj packages: its own section (until Dec 2026 at /umrah-packages/hajj-package, redirected in next.config.ts). */
export async function generateMetadata() {
  return seoMeta("hajj", { image: hajjView().images[0] });
}

export default async function HajjPage() {
  const related = [...umrahPackages(), ...internationalTours().filter((x) => x.badge === "Islamic heritage")];
  return <PackageDetail p={hajjView()} t={await getDictionary()} locale={await getLocale()} related={related} />;
}
