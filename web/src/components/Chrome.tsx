import Image from "next/image";
import Link from "next/link";
import { BedDouble, Bus, Clock, Landmark, LockKeyhole, Mail, Map, MapPin, Menu, Phone, Plane, ShieldCheck, Stamp } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { fullAddress, type Contact } from "@/lib/contact-info";
import type { Brand } from "@/lib/brand";
import { getBusiness } from "@/lib/business";
import { waLink } from "@/lib/whatsapp";
import { FacebookIcon, InstagramIcon, LinkedinIcon, WhatsAppIcon } from "./brand-icons";
import { CurrencySwitch, LangSwitch } from "./client/switchers";
import { ScrollHeader } from "./client/ScrollHeader";
import { Newsletter } from "./client/Newsletter";
import { HeaderMenu } from "./client/HeaderMenu";

/** Logos saved as full URLs (later: Supabase Storage) are shown as-is; /public paths go through image optimisation. */
const isRemote = (src: string) => /^https?:\/\//.test(src);

export function TopBar({ t, locale, contact }: { t: Dictionary; locale: Locale; contact: Contact }) {
  return (
    <div className="bg-navy-950 text-sm text-white" style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
      <div className="container-page flex h-10 items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <a href={`tel:${contact.phoneE164}`} className="flex items-center gap-1.5 hover:text-white/80" dir="ltr">
            <Phone className="size-4" aria-hidden /> <span>{contact.phoneDisplay}</span>
          </a>
          <a href={waLink(contact.whatsapp, locale === "ur" ? "السلام علیکم، مجھے معلومات چاہییں۔" : "Assalam o Alaikum, I have a travel enquiry.")} target="_blank" rel="noopener" className="hidden items-center gap-1.5 hover:text-white/80 sm:flex">
            <WhatsAppIcon className="size-4" /> {t.top.whatsapp}
          </a>
        </div>
        <div className="flex items-center gap-2">
          <CurrencySwitch label={t.top.currency} />
          <LangSwitch label={t.otherLang} />
        </div>
      </div>
    </div>
  );
}

export function Header({ t, locale, brand }: { t: Dictionary; locale: Locale; brand: Brand }) {
  const L = (p: string) => href(locale, p);
  const tabs = [
    { label: t.nav.flights, path: "/flights", Icon: Plane },
    { label: t.nav.umrah, path: "/umrah-packages", Icon: Landmark },
    { label: t.nav.hotels, path: "/hotels", Icon: BedDouble },
    { label: t.nav.visa, path: "/visa", Icon: Stamp },
    { label: t.nav.tours, path: "/tours", Icon: Map },
    { label: t.nav.insurance, path: "/flights#insurance", Icon: ShieldCheck },
    { label: t.nav.transport, path: "/umrah-packages#transport", Icon: Bus },
  ];
  const more = [
    { label: t.nav.deals, path: "/deals" },
    { label: t.nav.tools, path: "/tools" },
    { label: t.nav.consultancy, path: "/consultancy" },
    { label: t.nav.blog, path: "/blog" },
    { label: t.nav.about, path: "/about-us" },
    { label: t.nav.contact, path: "/contact" },
  ];

  return (
    <ScrollHeader>
      <div className="container-page flex items-center gap-4 py-2.5 transition-[padding] duration-300 group-data-[scrolled=true]/header:py-1">
        <Link href={L("/")} className="shrink-0" aria-label={`${site.name} home`}>
          <Image src={brand.logo} unoptimized={isRemote(brand.logo)} alt={`${site.name} logo`} width={266} height={158} className="h-12 w-auto transition-[height] duration-300 sm:h-14 group-data-[scrolled=true]/header:h-10 sm:group-data-[scrolled=true]/header:h-11" priority />
        </Link>

        <nav aria-label="Services" className="-mx-1 hidden flex-1 lg:block">
          <ul className="flex items-center justify-center gap-1">
            {tabs.map(({ label, path, Icon }) => (
              <li key={path}>
                <Link href={L(path)} className="nav-link flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-brand-dark">
                  <Icon className="size-5" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <Link href={L("/contact")} className="hidden rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold hover:border-brand xl:inline-flex">
            {t.nav.contact}
          </Link>
          <HeaderMenu
            summary={
              <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full border border-slate-300 px-3 py-2 text-sm font-semibold hover:border-brand [&::-webkit-details-marker]:hidden">
                <Menu className="size-5" aria-hidden /> {t.nav.menu}
              </summary>
            }
          >
            {/* Scrolls inside itself on short phones: scrolling the page closes the menu */}
            <div className="absolute end-0 top-full z-50 mt-2 max-h-[calc(100dvh-7rem)] w-64 overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              <ul className="grid gap-0.5 lg:hidden">
                {tabs.map(({ label, path, Icon }) => (
                  <li key={path}>
                    <Link href={L(path)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-100">
                      <Icon className="size-5 text-brand" aria-hidden /> {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <hr className="my-2 border-slate-200 lg:hidden" />
              <ul className="grid gap-0.5">
                {more.map((m) => (
                  <li key={m.path}>
                    <Link href={L(m.path)} className="block rounded-xl px-3 py-2.5 hover:bg-slate-100">{m.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </HeaderMenu>
        </div>
      </div>

      {/* Mobile: scrollable icon tabs, easy to scan with a thumb */}
      <nav aria-label="Services" className="border-t border-slate-100 lg:hidden">
        <ul className="flex gap-1 overflow-x-auto px-3 py-1.5">
          {tabs.slice(0, 5).map(({ label, path, Icon }) => (
            <li key={path} className="shrink-0">
              <Link href={L(path)} className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-xs font-semibold text-slate-700">
                <Icon className="size-5" aria-hidden /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </ScrollHeader>
  );
}

export async function Footer({ t, locale, contact, brand }: { t: Dictionary; locale: Locale; contact: Contact; brand: Brand }) {
  const L = (p: string) => href(locale, p);
  const { licences } = await getBusiness();
  const socials = [
    { url: contact.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { url: contact.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { url: contact.social.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
  ].filter((x) => x.url);
  const cols = [
    { title: t.footer.services, links: [[t.nav.flights, "/flights"], [t.nav.umrah, "/umrah-packages"], [t.nav.hotels, "/hotels"], [t.nav.visa, "/visa"], [t.nav.tours, "/tours"], [t.nav.consultancy, "/consultancy"], [t.nav.deals, "/deals"]] },
    { title: t.footer.company, links: [[t.nav.about, "/about-us"], [t.nav.contact, "/contact"], [t.nav.reviews, "/about-us#reviews"], [t.nav.blog, "/blog"], [t.nav.tools, "/tools"]] },
    { title: t.footer.policies, links: [[t.footer.terms, "/terms-and-conditions"], [t.footer.privacy, "/privacy-policy"], [t.footer.refund, "/refund-policy"], [t.footer.cookies, "/cookie-policy"], [t.footer.umrahTerms, "/umrah-terms"]] },
  ];
  return (
    <footer className="bg-navy-950 text-white/85" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <div className="border-b border-white/10">
        <div className="container-page flex flex-col items-start justify-between gap-5 py-10 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-xl font-bold text-white">{t.home.newsTitle}</h2>
            <p className="mt-1 text-sm">{t.home.newsSub}</p>
          </div>
          <Newsletter placeholder={t.common.emailOrPhone} button={t.common.subscribe} thanks={t.common.thanks} error={t.common.error} />
        </div>
      </div>
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Image src={brand.logoWhite} unoptimized={isRemote(brand.logoWhite)} alt={`${site.name} logo`} width={532} height={318} className="h-20 w-auto" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{t.footer.about}</p>
          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> {fullAddress(contact)}</li>
            <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0" aria-hidden /> <a href={`tel:${contact.phoneE164}`} dir="ltr" className="hover:text-white">{contact.phoneDisplay}</a></li>
            <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0" aria-hidden /> <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a></li>
            <li className="flex gap-2"><Clock className="mt-0.5 size-4 shrink-0" aria-hidden /> {contact.hours.display}</li>
          </ul>
          {licences.length ? (
            <ul className="mt-4 space-y-1 text-sm">
              {licences.map((l) => <li key={l.name}>{l.name}: <strong>{l.number}</strong></li>)}
            </ul>
          ) : null}
          {socials.length ? (
            <div className="mt-5 flex gap-3">
              {socials.map(({ url, label, Icon }) => (
                <a key={label} href={url} aria-label={label} className="rounded-full bg-white/10 p-2 hover:bg-white/20"><Icon /></a>
              ))}
            </div>
          ) : null}
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="font-semibold text-white">{c.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map(([label, p]) => (
                <li key={p}><Link href={L(p)} className="hover:text-white hover:underline">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {site.name}. {t.footer.rights}</p>
          <p>No card or passport details are collected on this website.</p>
          <Link href="/admin/login" prefetch={false} rel="nofollow" className="inline-flex items-center gap-1 hover:text-white hover:underline">
            <LockKeyhole className="size-3" aria-hidden /> {t.footer.staffLogin}
          </Link>
          <p className="w-full sm:w-auto">
            Developed by{" "}
            <a href="https://masif.tech/" target="_blank" rel="noopener" className="font-semibold text-white/85 underline-offset-2 hover:text-white hover:underline">ASIF RANA</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
