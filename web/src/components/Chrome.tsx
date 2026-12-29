import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock, LockKeyhole, Mail, MapPin, Phone } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { fullAddress, type Contact } from "@/lib/contact-info";
import type { Brand } from "@/lib/brand";
import { isRemoteImage as isRemote } from "@/lib/image-ref";
import { getBusiness } from "@/lib/business";
import { getJobs } from "@/lib/catalog-views";
import { orNone } from "@/lib/insurance-data";
import { waLink } from "@/lib/whatsapp";
import { FacebookIcon, InstagramIcon, LinkedinIcon, WhatsAppIcon } from "./brand-icons";
import { CurrencySwitch, LangSwitch } from "./client/switchers";
import { HeaderShell, NavBackdrop, NavClose, NavLink, NavPanel, NavToggle } from "./client/SiteHeader";
import { Icon3d } from "./ij";
import { Newsletter } from "./client/Newsletter";
import { hasReviews } from "./Reviews";

const waHello = (locale: Locale) => (locale === "ur" ? "السلام علیکم، مجھے معلومات چاہییں۔" : "Assalam o Alaikum, I have a travel enquiry.");

/** Thin horizon-gradient line (decorative). */
const HorizonLine = ({ className = "" }: { className?: string }) => <div aria-hidden className={`h-0.5 bg-gradient-to-r from-horizon-from to-horizon-to rtl:bg-gradient-to-l ${className}`} />;

export function TopBar({ t, locale, contact }: { t: Dictionary; locale: Locale; contact: Contact }) {
  return (
    <div className="bg-night text-sm text-white" style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
      <div className="container-page flex h-10 items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <a href={`tel:${contact.phoneE164}`} className="flex items-center gap-1.5 hover:text-horizon-to" dir="ltr">
            <Phone className="size-4" aria-hidden /> <span>{contact.phoneDisplay}</span>
          </a>
          <a href={waLink(contact.whatsapp, waHello(locale))} target="_blank" rel="noopener" className="hidden items-center gap-1.5 hover:text-horizon-to sm:flex">
            <WhatsAppIcon className="size-4" /> {t.top.whatsapp}
          </a>
          <span className="hidden items-center gap-1.5 text-white/70 lg:flex">
            <Clock className="size-4" aria-hidden /> <span dir="auto">{contact.hours.display}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <CurrencySwitch label={t.top.currency} />
          <LangSwitch label={t.otherLang} />
        </div>
      </div>
    </div>
  );
}

/**
 * Header (docs/FRONTEND_REDESIGN_PLAN.md §2). Every link is in the HTML once:
 * - large screens: logo · service pill rail · "Plan my trip". No Menu button;
 * - phones: logo · Menu (opens a bottom sheet with the services, "Plan my trip" and call/WhatsApp).
 * Only the services are in the header, the same seven as the live site (Dec 16, 2026); Transport opens
 * /transport once Admin → Transport Routes has a price, until then a section of /umrah-packages (`transport`). Deals, Free tools, Blog, About us, Contact and Consultancy are footer links.
 */
export function Header({ t, locale, brand, contact, transport }: { t: Dictionary; locale: Locale; brand: Brand; contact: Contact; transport: boolean }) {
  const L = (p: string) => href(locale, p);
  const services = [
    { label: t.nav.flights, path: "/flights", icon: "flights" },
    { label: t.nav.umrah, path: "/umrah-packages", icon: "umrah" },
    { label: t.nav.hotels, path: "/hotels", icon: "hotels" },
    { label: t.nav.visa, path: "/visa", icon: "visa" },
    { label: t.nav.tours, path: "/tours", icon: "tours" },
    { label: t.nav.insurance, path: "/travel-insurance", icon: "insurance" },
    { label: t.nav.transport, path: transport ? "/transport" : "/umrah-packages#transport", icon: "transport" },
  ] as const;

  return (
    <HeaderShell>
      <div className="container-page flex items-center gap-3 py-2.5 transition-[padding] duration-300 group-data-[scrolled=true]/header:py-1.5">
        <Link href={L("/")} className="shrink-0" aria-label={`${site.name} home`}>
          <Image src={brand.logo} unoptimized={isRemote(brand.logo)} alt={`${site.name} logo`} width={101} height={60} loading="eager" className="h-12 w-auto transition-[height] duration-300 sm:h-14 group-data-[scrolled=true]/header:h-10 sm:group-data-[scrolled=true]/header:h-11" />
        </Link>

        <NavBackdrop className="fixed inset-0 z-[65] hidden bg-night/50 max-lg:group-data-[open=true]/header:block" />

        {/* Phones: bottom sheet. Large screens: `contents`, so its parts become items of the bar above. */}
        <NavPanel className="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-[70] max-lg:hidden max-lg:max-h-[85dvh] max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:rounded-t-[1.75rem] max-lg:bg-white max-lg:p-5 max-lg:pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] max-lg:shadow-2xl max-lg:group-data-[open=true]/header:block lg:contents">
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <p className="text-lg font-bold">{t.nav.menu}</p>
            <NavClose label={t.nav.close} className="rounded-full border border-slate-300 p-2 hover:border-brand" />
          </div>

          <nav aria-label={t.footer.services} className="lg:order-2 lg:flex-1">
            <ul className="grid grid-cols-3 gap-1 sm:grid-cols-4 lg:flex lg:items-center lg:justify-center lg:gap-0.5 xl:gap-1">
              {services.map(({ label, path, icon }) => (
                <li key={path}>
                  <NavLink
                    href={L(path)}
                    className="group/svc relative flex h-full flex-col items-center gap-1 px-1 py-1.5 text-center text-sm font-semibold text-navy-900 hover:text-brand-dark data-[active=true]:text-logo-navy after:absolute after:inset-x-6 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand after:opacity-0 data-[active=true]:after:opacity-100 lg:gap-0.5 lg:px-2.5 lg:py-0.5 xl:px-3.5 lg:after:inset-x-3 lg:after:-bottom-0.5"
                  >
                    <Icon3d name={icon} className="size-11 transition-[width,height,transform] duration-300 group-hover/svc:-translate-y-0.5 lg:size-10 lg:group-data-[scrolled=true]/header:size-9" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <NavLink href={L("/contact")} className="btn-horizon mt-4 w-full lg:order-3 lg:mt-0 lg:w-auto">
            {t.nav.planTrip} <ArrowRight className="btn-arrow size-4" aria-hidden />
          </NavLink>

          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-200 pt-4 lg:hidden">
            <a href={`tel:${contact.phoneE164}`} className="btn-primary px-3 py-2.5">
              <Phone className="size-5 shrink-0" aria-hidden /> {t.top.call}
            </a>
            <a href={waLink(contact.whatsapp, waHello(locale))} target="_blank" rel="noopener" className="btn-wa px-3 py-2.5">
              <WhatsAppIcon className="size-5 shrink-0" /> WhatsApp
            </a>
          </div>
        </NavPanel>

        <NavToggle
          label={t.nav.menu}
          className="ms-auto flex items-center gap-1.5 rounded-full border border-slate-300 px-3 py-2 text-sm font-semibold hover:border-brand aria-expanded:border-logo-navy lg:hidden"
        />
      </div>
      <HorizonLine className="opacity-0 transition-opacity duration-300 group-data-[scrolled=true]/header:opacity-100" />
    </HeaderShell>
  );
}

/**
 * Footer (plan §2). Column titles are <p>, not headings: they are labels, and as h2s they added
 * four extra headings to every page (plan §7 rule 3). Every link the old footer had is kept.
 */
export async function Footer({ t, locale, contact, brand, transport }: { t: Dictionary; locale: Locale; contact: Contact; brand: Brand; transport: boolean }) {
  const L = (p: string) => href(locale, p);
  const [{ licences }, reviews, jobs] = await Promise.all([getBusiness(), hasReviews(), orNone(getJobs())]);
  const socials = [
    { url: contact.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { url: contact.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { url: contact.social.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
  ].filter((x) => x.url);
  const cols: { title: string; links: [string, string][] }[] = [
    { title: t.footer.services, links: [[t.nav.flights, "/flights"], [t.nav.umrah, "/umrah-packages"], [t.nav.tours, "/tours"], [t.nav.hotels, "/hotels"], [t.nav.visa, "/visa"], [t.nav.insurance, "/travel-insurance"], ...(transport ? [[t.nav.transport, "/transport"] as [string, string]] : []), [t.nav.consultancy, "/consultancy"], [t.nav.deals, "/deals"]] },
    { title: t.footer.company, links: [[t.nav.about, "/about-us"], ...(reviews ? [[t.nav.reviews, "/about-us#reviews"] as [string, string]] : []), [t.nav.blog, "/blog"], ...(jobs.length ? [[t.nav.careers, "/careers"] as [string, string]] : [])] },
    { title: t.footer.help, links: [[t.nav.contact, "/contact"], [t.nav.tools, "/tools"]] },
    { title: t.footer.policies, links: [[t.footer.terms, "/terms-and-conditions"], [t.footer.privacy, "/privacy-policy"], [t.footer.refund, "/refund-policy"], [t.footer.cookies, "/cookie-policy"], [t.footer.umrahTerms, "/umrah-terms"]] },
  ];
  const linkClass = "hover:text-white hover:underline underline-offset-4";

  return (
    <footer className="relative isolate overflow-hidden bg-night text-white/80" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <HorizonLine />
      {/* Horizon glow behind the newsletter (decorative) */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(60%_100%_at_50%_0%,rgb(30_144_255/0.22),transparent)]" />

      <div className="border-b border-white/10">
        <div className="container-page flex flex-col items-start justify-between gap-5 py-10 lg:flex-row lg:items-center">
          <div>
            <p className="text-xl font-bold text-white sm:text-2xl">{t.home.newsTitle}</p>
            <p className="mt-1 text-sm">{t.home.newsSub}</p>
          </div>
          <Newsletter placeholder={t.common.emailOrPhone} button={t.common.subscribe} thanks={t.common.thanks} error={t.common.error} />
        </div>
      </div>

      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-6">
        <div className="sm:col-span-2">
          <Image src={brand.logoWhite} unoptimized={isRemote(brand.logoWhite)} alt={`${site.name} logo`} width={134} height={80} className="h-20 w-auto" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{t.footer.about}</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-horizon-to" aria-hidden /> <span dir="auto">{fullAddress(contact)}</span></li>
            <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-horizon-to" aria-hidden /> <a href={`tel:${contact.phoneE164}`} dir="ltr" className={linkClass}>{contact.phoneDisplay}</a></li>
            <li className="flex gap-2"><WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-horizon-to" /> <a href={waLink(contact.whatsapp, waHello(locale))} target="_blank" rel="noopener" className={linkClass}>{t.top.whatsapp}</a></li>
            <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-horizon-to" aria-hidden /> <a href={`mailto:${contact.email}`} className={linkClass}>{contact.email}</a></li>
            <li className="flex gap-2"><Clock className="mt-0.5 size-4 shrink-0 text-horizon-to" aria-hidden /> <span dir="auto">{contact.hours.display}</span></li>
          </ul>
          {socials.length ? (
            <ul className="mt-5 flex gap-3">
              {socials.map(({ url, label, Icon }) => (
                <li key={label}><a href={url} aria-label={label} target="_blank" rel="noopener" className="inline-flex rounded-full border border-white/15 p-2 hover:border-horizon-to hover:text-white"><Icon /></a></li>
              ))}
            </ul>
          ) : null}
        </div>
        <nav aria-label={t.footer.nav} className="grid gap-10 sm:col-span-2 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-4">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-semibold tracking-wide text-white">{c.title}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {c.links.map(([label, p]) => (
                  <li key={p}><Link href={L(p)} className={linkClass}>{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {licences.length ? (
        <div className="border-t border-white/10">
          <ul aria-label={t.footer.licences} className="container-page flex flex-wrap items-center gap-3 py-5 text-sm">
            {licences.map((l) => (
              <li key={l.name} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5">
                <BadgeCheck className="size-4 text-horizon-to" aria-hidden /> {l.name}: <strong className="text-white">{l.number}</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-5 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {site.name}. {t.footer.rights}</p>
          <p>We never take card details on this website.</p>
          <Link href="/admin/login" prefetch={false} rel="nofollow" className="inline-flex items-center gap-1 hover:text-white hover:underline">
            <LockKeyhole className="size-3" aria-hidden /> {t.footer.staffLogin}
          </Link>
          <p className="w-full sm:w-auto">
            Developed by{" "}
            <a href="https://masif.tech/" target="_blank" rel="noopener" className="font-semibold text-white/85 underline-offset-2 hover:text-white hover:underline">ASIF RANA</a>
          </p>
          <p className="w-full sm:w-auto">
            Powered by{" "}
            <a href="https://aimdigitallimited.co.uk/" target="_blank" rel="noopener" className="font-semibold text-white/85 underline-offset-2 hover:text-white hover:underline">AIM Digital UK Limited</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
