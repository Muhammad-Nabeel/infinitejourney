import Link from "next/link";
import { ArrowLeft, BedDouble, Briefcase, Car, CircleHelp, Landmark, Map, Plane, ShieldCheck, Tag } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { enquiryKinds, localPath, type EnquiryKind } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { EnquiryForm } from "@/components/client/EnquiryForm";

const icons: Record<EnquiryKind, typeof Plane> = { flights: Plane, hotels: BedDouble, umrah: Landmark, hajj: Landmark, tours: Map, insurance: ShieldCheck, transport: Car, deals: Tag, careers: Briefcase, question: CircleHelp };
const servicePath: Record<EnquiryKind, string> = { flights: "/flights", hotels: "/hotels", umrah: "/umrah-packages", hajj: "/hajj-packages", tours: "/tours", insurance: "/travel-insurance", transport: "/transport", deals: "/deals", careers: "/careers", question: "/contact" };
const reserved = new Set(["kind", "src"]);

// One URL per search, never worth indexing: noindex (crawlable, so Google sees the tag) and not in the sitemap.
export async function generateMetadata() {
  const t = await getDictionary();
  return pageMeta({ title: t.enquiry.metaTitle, description: t.enquiry.metaDescription, path: "/enquiry", locale: await getLocale(), noindex: true });
}

export default async function EnquiryPage({ searchParams }: PageProps<"/[lang]/enquiry">) {
  const t = await getDictionary();
  const locale = await getLocale();
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) for (const x of [v].flat()) if (x !== undefined) sp.append(k, x);

  const kind = enquiryKinds.find((k) => k === sp.get("kind"));
  const details: Record<string, string> = {};
  for (const [k, v] of sp) {
    if (reserved.has(k) || Object.keys(details).length >= 20) continue;
    const key = k.trim().slice(0, 40);
    const value = v.trim().slice(0, 200);
    if (key && value) details[key] = value;
  }

  if (!kind || !Object.keys(details).length) {
    return (
      <section className="container-page py-20 text-center">
        <h1 className="text-3xl font-bold">{t.enquiry.emptyTitle}</h1>
        <p className="mt-3 text-slate-700">{t.enquiry.emptyText}</p>
        <Link href={href(locale, "/")} className="btn-primary mt-6">{t.enquiry.emptyCta}</Link>
      </section>
    );
  }

  // Back to the page the search was made on (a local path, with its query for a results page), else the service page
  const src = localPath(sp.get("src") ?? "", href(locale, servicePath[kind]));
  const Icon = icons[kind];
  const kindLabel = t.enquiry.kinds[kind];
  const text = kind === "insurance" || kind === "question" || kind === "careers" ? { ...t.enquiry, ...t.enquiry[kind] } : t.enquiry;

  return (
    <section className="bg-slate-50 py-10 sm:py-14">
      <div className="container-page grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <aside className="card h-fit p-6">
          <p className="text-xs font-semibold tracking-[0.15em] text-brand uppercase">{text.yourTrip}</p>
          <h1 className="mt-1 flex items-center gap-2 text-xl font-bold">
            <Icon className="size-5 text-brand" aria-hidden /> {kindLabel}
          </h1>
          <dl className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/60 text-sm">
            {Object.entries(details).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(6rem,auto)_1fr] gap-3 px-4 py-2.5">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-medium text-navy-900">{v}</dd>
              </div>
            ))}
          </dl>
          <Link href={src} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-dark hover:underline">
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden /> {t.enquiry.editSearch}
          </Link>
        </aside>

        <div className="card p-6">
          <EnquiryForm t={text} kind={kind} kindLabel={kindLabel} details={details} src={src.split("?")[0]} locale={locale} />
        </div>
      </div>
    </section>
  );
}
