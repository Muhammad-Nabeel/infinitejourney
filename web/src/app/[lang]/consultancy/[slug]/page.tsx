import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, Fingerprint, MapPin, MessagesSquare, Stamp } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { consultancyMeta, consultancyPath, getConsultancy } from "@/lib/catalog-views";
import { formatDay } from "@/lib/dates";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { getReplyPromise } from "@/lib/site-pages";
import { getVisas } from "@/lib/visas-data";
import { Price } from "@/components/client/switchers";
import { QuoteForm } from "@/components/client/QuoteForm";
import { FaqSection, Section } from "@/components/ij";
import { BookingCard, DetailSection, FactGrid, TickList, type Fact } from "@/components/ij/DetailKit";
import { GuideText } from "@/components/PageGuide";
import { Breadcrumbs, PageHero } from "@/components/ui";

/** Countries with an overview (Admin → Visa Consultancy). One added after the deploy is built on its first visit. */
const withPage = async () => (await getConsultancy()).filter((c) => c.overview);
export async function generateStaticParams() {
  return (await withPage()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/consultancy/[slug]">) {
  const { slug } = await params;
  const c = (await withPage()).find((x) => x.slug === slug);
  if (!c) return {};
  return pageMeta({ locale: await getLocale(), path: consultancyPath(c), ...consultancyMeta(c), image: "/images/banners/consultancy.jpg" });
}

export default async function ConsultancyCountryPage({ params }: PageProps<"/[lang]/consultancy/[slug]">) {
  const { slug } = await params;
  const all = await withPage();
  const c = all.find((x) => x.slug === slug);
  if (!c) notFound();
  const [t, locale, visas, note] = await Promise.all([getDictionary(), getLocale(), getVisas(), getReplyPromise()]);
  const visa = visas.find((v) => v.slug === c.visa_slug);
  const checked = c.checked_on ? `Checked ${formatDay(c.checked_on)}.` : "";
  const facts: Fact[] = [{ icon: Clock, label: "Processing time", value: c.processing }, { icon: Stamp, label: "Validity", value: c.validity }].filter((f) => f.value);
  const appointment: Fact[] = [
    { icon: MapPin, label: "Where to apply", value: c.apply_at },
    { icon: CalendarDays, label: "Waiting time", value: c.wait_time },
    { icon: Fingerprint, label: "Biometrics", value: c.biometrics },
    { icon: MessagesSquare, label: "Interview", value: c.interview },
  ].filter((f) => f.value);
  const related = [...(visa ? [{ label: visa.label, href: `/visa/${visa.slug}` }] : []), { label: "Visa consultancy", href: "/consultancy" }, ...all.filter((x) => x.id !== c.id).map((x) => ({ label: x.name, href: consultancyPath(x) }))];

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.consultancy, path: "/consultancy" }, { name: c.name, path: consultancyPath(c) }]} />
      <PageHero title={c.name} sub={c.summary || undefined} image="/images/banners/consultancy.jpg" />
      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div className="min-w-0 space-y-12">
          <div className="space-y-8">
            <GuideText text={c.overview} fill={(x) => x} sub="h2" />
            {facts.length ? <FactGrid facts={facts} /> : null}
          </div>
          {c.documents.length || c.checklists.length ? (
            <DetailSection id="documents" title="Documents">
              {c.documents.length ? <TickList items={c.documents} /> : null}
              {c.checklists.map((x) => (
                <div key={x.title} className="mt-8 first:mt-0">
                  <h3 className="mb-3 text-lg font-semibold">{x.title}</h3>
                  <TickList items={x.items} />
                </div>
              ))}
            </DetailSection>
          ) : null}
          {c.fees.length ? (
            <DetailSection id="fees" title="Embassy fees" sub={`Paid to the embassy or visa centre. ${checked}`}>
              <table aria-label="Embassy fees" className="w-full border-collapse">
                <tbody>
                  {c.fees.map((f) => (
                    <tr key={f.label} className="border-b border-slate-200">
                      <th scope="row" className="py-3 pe-4 text-start font-medium">{f.label}{f.note ? <span className="block text-sm font-normal text-slate-600">{f.note}</span> : null}</th>
                      <td className="py-3 text-end font-semibold">{f.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DetailSection>
          ) : null}
          {appointment.length || c.bring.length ? (
            <DetailSection id="appointment" title="The appointment">
              {appointment.length ? <FactGrid facts={appointment} /> : null}
              {c.bring.length ? <><h3 className="mt-8 mb-3 text-lg font-semibold">What to bring</h3><TickList items={c.bring} /></> : null}
            </DetailSection>
          ) : null}
          {c.steps.length ? (
            <DetailSection id="steps" title="How it works">
              <ol className="space-y-4">
                {c.steps.map((s, i) => <li key={s} className="flex gap-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-night text-sm font-bold text-white" aria-hidden>{i + 1}</span><span className="pt-1.5">{s}</span></li>)}
              </ol>
            </DetailSection>
          ) : null}
        </div>
        <BookingCard label="Book a consultation" priceLabel="Our service fee" price={c.service_fee_pkr ? <Price pkr={c.service_fee_pkr} /> : t.common.askPrice} basis={c.service_fee_pkr && checked ? checked : undefined} rows={[]} notes={[]}>
          <QuoteForm
            kind="consultancy"
            title="Book a consultation"
            submitLabel={t.enquiry.submit}
            labels={{ sending: t.common.sending, thanks: t.common.thanks, error: t.common.error, ref: t.enquiry.ref }}
            note={note}
            fields={[
              { name: "country", label: t.search.country, type: "select", options: [c.country], full: true },
              { name: "month", label: "Planned travel month", type: "month", full: true },
              { name: "name", label: t.common.name, required: true, full: true },
              { name: "phone", label: t.common.phone, type: "tel", required: true, full: true },
            ]}
          />
        </BookingCard>
      </div>
      {c.faqs.length ? <FaqSection title={`${c.name}: questions`} faqs={c.faqs} /> : null}
      <Section id="related" title={t.common.related}>
        <ul className="flex flex-wrap gap-2">
          {related.map((l) => <li key={l.href}><Link href={href(locale, l.href)} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{l.label}</Link></li>)}
        </ul>
      </Section>
    </>
  );
}
