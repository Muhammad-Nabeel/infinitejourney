import { notFound } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { lowestPrice, umrahVisaSlug } from "@/lib/visas";
import { getVisa, getVisas } from "@/lib/visas-data";
import { internationalTours } from "@/lib/packages";
import { QuoteForm } from "@/components/client/QuoteForm";
import { Breadcrumbs, Faq, PageHero, RelatedLinks } from "@/components/ui";
import { getReplyPromise } from "@/lib/site-pages";
import { formatDay } from "@/lib/dates";
import { Amount } from "@/components/insurance/InsuranceSections";

/** Visas come from Admin → Visa Settings. One added after the deploy is built on its first visit. */
export async function generateStaticParams() {
  return (await getVisas()).map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/visa/[slug]">) {
  const v = await getVisa((await params).slug);
  if (!v) return {};
  return pageMeta({
    locale: await getLocale(),
    path: `/visa/${v.slug}`,
    title: v.title,
    description: v.description,
    image: v.image || undefined,
  });
}

export default async function VisaPage({ params }: PageProps<"/[lang]/visa/[slug]">) {
  const v = await getVisa((await params).slug);
  if (!v) notFound();
  const t = await getDictionary();
  const locale = await getLocale();
  const from = lowestPrice(v.options);
  const umrah = v.slug === umrahVisaSlug;
  // The other visas of this country: the Umrah visa and the Saudi visit visa link to each other.
  const sameCountry = (await getVisas()).filter((x) => x.country === v.country && x.slug !== v.slug);
  const tour = v.tourSlug ? (await internationalTours()).find((x) => x.path === `/tours/${v.tourSlug}`) : undefined;

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.visa, path: "/visa" }, { name: v.label, path: `/visa/${v.slug}` }]} />
      <PageHero title={`${v.label} for Pakistani Passport Holders`} sub={v.summary} image={v.image || undefined} />

      <section className="container-page grid gap-10 py-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {v.updated ? <p className="mb-4 text-sm text-slate-500">Last updated: <time dateTime={v.updated}>{formatDay(v.updated)}</time></p> : null}
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="card p-5">
              <dt className="text-sm text-slate-600">Visa fee</dt>
              <dd className="mt-1 text-lg font-semibold">
                {from ? <>{v.options.length > 1 ? `${t.common.from} ` : ""}<Amount value={from.price} currency={from.currency} /></> : v.options.length ? t.visaFees.below : "We confirm the current fee on WhatsApp"}
                {from ? <span className="block text-sm font-normal text-slate-600">{t.visaFees.basis}</span> : null}
              </dd>
            </div>
            <div className="card p-5"><dt className="text-sm text-slate-600">Processing time</dt><dd className="mt-1 text-lg font-semibold">{v.processing || "We confirm the current time when you apply"}</dd></div>
          </dl>
          {v.checked ? <p className="mt-2 text-xs text-slate-500">{v.options.length && v.processing ? "Fee and processing time" : v.processing ? "Processing time" : "Fee"} checked <time dateTime={v.checked}>{formatDay(v.checked)}</time></p> : null}

          {v.options.length > 1 ? (
            <>
              <h2 className="h2 mt-10 mb-4">{t.visaFees.title}</h2>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-300 text-slate-600">
                    <th scope="col" className="py-2 pe-4 text-start font-semibold">{t.visaFees.type}</th>
                    <th scope="col" className="py-2 text-start font-semibold">{t.visaFees.price}</th>
                  </tr>
                </thead>
                <tbody>
                  {v.options.map((o) => (
                    <tr key={o.name} className="border-b border-slate-200">
                      <th scope="row" dir="auto" className="py-3 pe-4 text-start font-medium">{o.name}</th>
                      <td className="py-3 font-semibold">{o.price === null ? t.common.askPrice : <Amount value={o.price} currency={o.currency} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-slate-500">{t.visaFees.basis}</p>
            </>
          ) : null}

          <h2 className="h2 mt-10 mb-4">Documents checklist</h2>
          <ul className="space-y-2">
            {v.documents.map((d) => <li key={d} className="flex gap-2"><CircleCheck className="mt-1 size-5 shrink-0 text-wa-dark" aria-hidden /> {d}</li>)}
          </ul>
          <p className="mt-3 text-sm text-slate-500">Documents commonly requested. Requirements depend on your case and can change; we send your personal checklist before you apply.</p>

          <h2 className="h2 mt-10 mb-4">How it works</h2>
          <ol className="space-y-3">
            {v.steps.map((s, i) => (
              <li key={s} className="flex gap-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span><span className="pt-1">{s}</span></li>
            ))}
          </ol>
          <p className="mt-6 rounded-xl bg-sand p-4 text-sm text-slate-700">Please share passport and CNIC scans on WhatsApp or bring them to our office. We never ask you to upload documents on this website.</p>
        </div>
        <div className="lg:col-span-2">
          <QuoteForm
            kind="visa"
            title={`Apply for ${/^(?!U[AKS])[AEIOU]/.test(v.label) ? "an" : "a"} ${v.label}`}
            submitLabel={t.enquiry.submit}
            labels={{ sending: t.common.sending, thanks: t.common.thanks, error: t.common.error, ref: t.enquiry.ref }}
            note={await getReplyPromise()}
            fields={[
              ...(v.options.length > 1 ? [{ name: "type", label: "Visa type", type: "select" as const, options: ["Not sure yet", ...v.options.map((o) => o.name)], full: true }] : []),
              { name: "travel", label: "Planned travel month", type: "month" },
              { name: "travellers", label: t.search.travellers, type: "number", defaultValue: "1" },
              ...(umrah ? [] : [{ name: "purpose", label: "Purpose", type: "select" as const, options: ["Tourism", "Visiting family", "Business", "Other"] }]),
              { name: "name", label: t.common.name, required: true, full: umrah },
              { name: "phone", label: t.common.phone, type: "tel", required: true, full: true },
            ]}
          />
        </div>
      </section>

      <Faq title={t.common.faq} faqs={v.faqs} />
      <div className="pt-12">
        <RelatedLinks
          title={t.common.related}
          links={[
            { label: "All visas", href: href(locale, "/visa") },
            ...sameCountry.map((x) => ({ label: x.label, href: href(locale, `/visa/${x.slug}`) })),
            ...(umrah ? [{ label: "Umrah packages", href: href(locale, "/umrah-packages") }] : []),
            ...(tour ? [{ label: `${tour.name} tour`, href: href(locale, tour.path) }] : []),
            { label: "Visa consultancy", href: href(locale, "/consultancy") },
            { label: "Visa documents checklist", href: href(locale, "/blog/visit-visa-documents-checklist-pakistan") },
          ]}
        />
      </div>
    </>
  );
}
