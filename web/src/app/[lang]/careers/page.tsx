import Link from "next/link";
import { ArrowRight, Briefcase, CalendarClock, MapPin } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { getJobs } from "@/lib/catalog-views";
import { formatDay } from "@/lib/dates";
import { enquiryPath } from "@/lib/enquiry";
import { href } from "@/lib/i18n";
import { seoMeta } from "@/lib/seo";
import { GuideText } from "@/components/PageGuide";
import { TickList } from "@/components/ij/DetailKit";
import { Section } from "@/components/ij";
import { Breadcrumbs, PageHero } from "@/components/ui";

/** Rebuilt once a day, so a job past its closing date drops off. */
export const revalidate = 86400;

/** Out of Google while no job is open (Admin → Careers). */
export async function generateMetadata() {
  return seoMeta("careers", { image: "/images/office.jpg", noindex: !(await getJobs()).length });
}

export default async function CareersPage() {
  const [t, locale, jobs] = await Promise.all([getDictionary(), getLocale(), getJobs()]);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.careers, path: "/careers" }]} />
      <PageHero title="Careers at Infinite Journey" sub="Join the travel team at our office in DHA Lahore." image="/images/office.jpg" />
      <Section id="jobs" title="Open positions">
        {jobs.length ? (
          <ul className="space-y-6">
            {jobs.map((j) => (
              <li key={j.id} className="card p-6 sm:p-8">
                <h3 className="text-xl font-semibold">{j.title}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  <li className="chip"><Briefcase className="size-4 text-brand-dark" aria-hidden /> {[j.employment_type, j.team].filter(Boolean).join(" · ")}</li>
                  <li className="chip"><MapPin className="size-4 text-brand-dark" aria-hidden /> {j.location}</li>
                  {j.closes_on ? <li className="chip"><CalendarClock className="size-4 text-brand-dark" aria-hidden /> Apply by {formatDay(j.closes_on)}</li> : null}
                </ul>
                <div className="mt-5 max-w-3xl"><GuideText text={j.summary} fill={(x) => x} /></div>
                {j.requirements.length ? <><p className="mt-5 mb-3 font-semibold">What we look for</p><TickList items={j.requirements} /></> : null}
                <Link rel="nofollow" href={href(locale, enquiryPath("careers", href(locale, "/careers"), { Position: j.title, Location: j.location }))} aria-label={`Apply: ${j.title}`} className="btn-primary mt-6">Apply <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden /></Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lg text-slate-700">There are no open positions at the moment.</p>
        )}
      </Section>
    </>
  );
}
