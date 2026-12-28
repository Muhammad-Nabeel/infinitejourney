import { Phone } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { getContact } from "@/lib/contact";
import { localPath } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { getReplyPromise } from "@/lib/site-pages";
import { parseUmrahRequest, travellersLine } from "@/lib/umrah-request";
import { waLink } from "@/lib/whatsapp";
import { UmrahRequestForm } from "@/components/client/UmrahRequestForm";
import { DEPARTURE_CITIES } from "@/components/search/styles";
import { WhatsAppIcon } from "@/components/brand-icons";
import { Breadcrumbs } from "@/components/ui";

/*
 * Step 2 of "Customize your Umrah package" (EasyTrip's /umrah-packages/customize): the choices from the Umrah pages and
 * the visitor's contact details, saved in Admin → Bookings. noindex and not in the sitemap: one URL per set of choices.
 */

export async function generateMetadata() {
  const { umrahSearch: s } = await getDictionary();
  return pageMeta({ title: s.title, description: s.intro, path: "/umrah-packages/customize", locale: await getLocale(), noindex: true });
}

export default async function CustomizeUmrahPage({ searchParams }: PageProps<"/[lang]/umrah-packages/customize">) {
  const [t, locale, params, contact, replyPromise] = await Promise.all([getDictionary(), getLocale(), searchParams, getContact(), getReplyPromise()]);
  const s = t.umrahSearch;
  const initial = parseUmrahRequest(params, DEPARTURE_CITIES);
  const src = localPath(typeof params.src === "string" ? params.src : "", href(locale, "/umrah-packages"));

  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.umrah, path: "/umrah-packages" }, { name: s.crumb, path: "/umrah-packages/customize" }]} />
      <div className="bg-slate-50 py-10 sm:py-14">
        <div className="container-page">
          <header className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{s.title}</h1>
            <p dir="ltr" className="mt-3 font-semibold text-brand-dark rtl:text-end">{[`${initial.nights} nights`, travellersLine(initial.adults, initial.children, initial.infants), initial.city && `from ${initial.city}`].filter(Boolean).join(" · ")}</p>
            <p className="mt-2 max-w-2xl text-slate-700">{s.intro}</p>
          </header>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="card p-5 sm:p-8">
              <UmrahRequestForm t={t.enquiry} s={s} search={t.search} initial={initial} src={src} locale={locale} />
            </div>
            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-[var(--radius-card)] bg-night p-6 text-white">
                <h2 className="text-lg font-bold">{s.next}</h2>
                <ol className="mt-4 space-y-4 text-sm leading-relaxed text-white/85">
                  {s.nextSteps.map((step, i) => (
                    <li key={step} className="flex gap-3">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-horizon-to" aria-hidden>{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                <p className="mt-5 border-t border-white/15 pt-4 text-sm font-semibold">{s.noPayment}</p>
                <p dir="auto" className="mt-2 text-sm text-white/75">{replyPromise}</p>
              </div>
              <div className="card p-6">
                <h2 className="font-bold">{s.talk}</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <a href={`tel:${contact.phoneE164}`} className="btn-primary"><Phone className="size-4" aria-hidden /> {t.top.call} <span dir="ltr">{contact.phoneDisplay}</span></a>
                  <a href={waLink(contact.whatsapp, "Assalam o Alaikum, I would like a customized Umrah package.")} target="_blank" rel="noopener" className="btn-wa"><WhatsAppIcon className="size-4" /> {t.top.whatsapp}</a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
