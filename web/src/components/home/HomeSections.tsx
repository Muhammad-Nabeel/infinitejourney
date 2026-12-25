import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Banknote, MessageCircle, Mountain, Phone, ReceiptText, UserRound } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { getContact } from "@/lib/contact";
import { getBusiness } from "@/lib/business";
import { getReplyPromise } from "@/lib/site-pages";
import { getPublishedPostsOrNone } from "@/lib/blog";
import { categoryLabel } from "@/lib/blog-categories";
import { formatDay } from "@/lib/dates";
import { enquiryPath } from "@/lib/enquiry";
import { site } from "@/lib/site";
import { waLink } from "@/lib/whatsapp";
import { domesticTours, hajjView, internationalTours, umrahPackages } from "@/lib/packages";
import { routePath, routeView } from "@/lib/route-helpers";
import { routes, routeSlug } from "@/data/routes";
import { airlines } from "@/data/airlines";
import { activeDeals } from "@/data/deals";
import { testimonials } from "@/data/testimonials";
import { FlightArc, IconFeature, PassCard, PhotoCard, Section, SnapGrid, type Tone } from "../ij";
import { Price } from "../client/switchers";
import { WhatsAppIcon } from "../brand-icons";
import { getGoogleReviews, Stars } from "../Reviews";

/*
 * Homepage sections of the redesign (docs/FRONTEND_REDESIGN_PLAN.md §3), in EasyTrip's order plus IJ's own SEO
 * sections. Each one is a Server Component built on the ij/ blocks, so the §7 SEO rules hold: one <section> + <h2>
 * each, cards as <ul>/<h3|h4>, one descriptive link per card, next/image with alt, nothing rendered when empty.
 */

type Props = { t: Dictionary; locale: Locale };
/** Hub pages reuse a few homepage sections under their own id, title and band (no numbered eyebrow there). */
type Reuse = { id?: string; title?: string; sub?: string; eyebrow?: string | null; tone?: Tone };
const eyebrowOf = (r: Reuse, fallback: string) => (r.eyebrow === null ? undefined : (r.eyebrow ?? fallback));

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
const waHello = (locale: Locale) => (locale === "ur" ? "السلام علیکم، مجھے معلومات چاہییں۔" : "Assalam o Alaikum, I have a travel enquiry.");

/* ---------- 2. Why book with us: four reasons, confirmed trust numbers, call/WhatsApp ---------- */
const WHY_ICONS = [UserRound, MessageCircle, ReceiptText, Banknote];

export async function WhyBook({ t, locale }: Props) {
  const [contact, g, { stats, licences }] = await Promise.all([getContact(), getGoogleReviews(), getBusiness()]);
  // Numbers appear only once management has confirmed them in Admin (plan §7.2): nothing is made up.
  const proof: { value: React.ReactNode; label: string }[] = [];
  if (stats.foundedYear) proof.push({ value: String(stats.foundedYear), label: t.trust.founded });
  if (stats.travellersServed) proof.push({ value: `${stats.travellersServed.toLocaleString("en-PK")}+`, label: t.trust.travellers });
  if (g) proof.push({ value: g.rating.toFixed(1), label: `${t.trust.rating} · ${g.count}` });
  for (const l of licences) proof.push({ value: l.number, label: l.name });
  const office = t.why[5];

  return (
    <Section id="why" eyebrow={t.home.eyebrow.why} title={t.home.whyTitle} sub={t.home.whySub}>
      <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start">
        <ul className="grid gap-8 sm:grid-cols-2">
          {t.why.slice(0, WHY_ICONS.length).map((w, i) => (
            <li key={w.title}>
              <IconFeature icon={WHY_ICONS[i]} title={w.title} text={w.text} />
            </li>
          ))}
        </ul>
        <div className="rounded-[var(--radius-card)] bg-night p-6 text-white shadow-[var(--shadow-lift)] sm:p-8">
          <p className="text-lg font-semibold">{t.home.talkTitle}</p>
          {proof.length ? (
            <dl className="mt-5 grid grid-cols-2 gap-4">
              {proof.map((p, i) => (
                <div key={i}>
                  <dt className="text-sm text-white/75">{p.label}</dt>
                  <dd className="text-2xl font-bold text-horizon-to" dir="ltr">{p.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {office ? <p dir="auto" className="mt-4 text-sm leading-relaxed text-white/80">{office.text.replaceAll("{street}", contact.address.street)}</p> : null}
          <div className="mt-6 grid gap-3">
            <a href={`tel:${contact.phoneE164}`} className="btn-primary">
              <Phone className="size-4" aria-hidden /> {t.top.call} <span dir="ltr">{contact.phoneDisplay}</span>
            </a>
            <a href={waLink(contact.whatsapp, waHello(locale))} target="_blank" rel="noopener" className="btn-wa">
              <WhatsAppIcon className="size-4" /> {t.top.whatsapp}
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ---------- 3. Customer reviews (Google). Review text is HTML; no review schema is added (plan §7.2, §10.5). ---------- */
export async function ReviewsBand({ t }: Props) {
  const g = await getGoogleReviews();
  const url = g?.url || site.googleReviewsUrl;
  if (!g && !testimonials.length && !url) return null;
  const quotes = g?.reviews.filter((r) => r.text) ?? [];

  return (
    <Section id="reviews" tone="night" eyebrow={t.home.eyebrow.reviews} title={t.home.reviewsTitle} sub={g ? undefined : t.home.reviewsSub}>
      <div className={`grid gap-10 ${quotes.length || testimonials.length ? "lg:grid-cols-[16rem_1fr]" : ""}`}>
        <div>
          {g ? (
            <>
              <p className="text-7xl leading-none font-bold" dir="ltr">{g.rating.toFixed(1)}</p>
              <p className="mt-3"><Stars value={g.rating} /></p>
              <p className="muted mt-1 text-sm">{fill(t.home.reviewsCount, { count: g.count })}</p>
            </>
          ) : null}
          {url ? (
            <a href={url} target="_blank" rel="noopener" className="btn-outline mt-6">
              {t.home.reviewsLink} <ArrowRight className="btn-arrow size-4" aria-hidden />
            </a>
          ) : null}
        </div>

        {quotes.length || testimonials.length ? (
          <div>
            {testimonials.length ? (
              <ul className="mb-6 grid gap-4 md:grid-cols-2">
                {testimonials.map((v) => (
                  <li key={v.youtubeId}>
                    <figure className="overflow-hidden rounded-[var(--radius-card)] bg-white/5 ring-1 ring-white/10">
                      <div className="aspect-video">
                        <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`} title={v.title} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
                      </div>
                      <figcaption className="p-4 text-sm font-medium">{v.title}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            ) : null}
            {/* Masonry: CSS columns, so quotes of any length pack without a script. */}
            <div className="gap-4 md:columns-2">
              {quotes.map((r, i) => (
                <figure key={i} className="mb-4 break-inside-avoid rounded-[var(--radius-card)] bg-white/5 p-5 ring-1 ring-white/10">
                  <Stars value={r.rating} />
                  <blockquote dir="auto" className="mt-3 leading-relaxed text-white/90">{r.text}</blockquote>
                  <figcaption dir="auto" className="muted mt-3 text-sm">{r.author} · {r.when} · Google</figcaption>
                </figure>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

/* ---------- 4. Destinations: international tours (bento) and northern Pakistan ---------- */
export async function Destinations({ t, locale }: Props) {
  const abroad = (await internationalTours()).filter((p) => p.images.length);
  const pakistan = await domesticTours();
  if (!abroad.length && !pakistan.length) return null;

  return (
    <Section id="destinations" eyebrow={t.home.eyebrow.destinations} title={t.home.destTitle} sub={t.home.destSub} all={{ href: href(locale, "/tours"), label: t.home.allTours }}>
      <div className="space-y-12">
        {abroad.length ? (
          <div>
            <h3 className="mb-5 text-xl font-semibold">{t.home.international}</h3>
            {/* Bento needs a multiple of 3 cards; 9 tours have photos today. */}
            <SnapGrid bento={abroad.length % 3 === 0}>
              {abroad.map((p, i) => (
                <PhotoCard
                  key={p.key}
                  heading="h4"
                  ratio={abroad.length % 3 === 0 ? "bento" : "portrait"}
                  href={href(locale, p.path)}
                  title={p.name}
                  image={p.images[0]}
                  alt={p.name}
                  badge={p.badge}
                  text={i === 0 ? p.summary : undefined}
                  meta={p.durationLabel}
                  sizes={i === 0 ? "(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 66vw" : undefined}
                />
              ))}
            </SnapGrid>
          </div>
        ) : null}

        {pakistan.length ? (
          <div>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <h3 className="text-xl font-semibold">{t.home.domestic}</h3>
              <Link href={href(locale, "/tours/pakistan")} className="link-all">
                {t.home.allPakistanTours} <ArrowRight className="btn-arrow size-4" aria-hidden />
              </Link>
            </div>
            <SnapGrid cols={3}>
              {pakistan.map((p) => (
                <PhotoCard key={p.key} heading="h4" ratio="landscape" href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} text={p.summary} meta={p.durationLabel} placeholderIcon={Mountain} />
              ))}
            </SnapGrid>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

/* ---------- 5. Promo banner: only while a deal is live (rule 8). HTML text, links to /deals. ---------- */
export function PromoBanner({ t, locale }: Props) {
  const [deal] = activeDeals();
  if (!deal) return null;
  const date = new Date(deal.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <section id="deals" aria-labelledby="deals-title" className="band-white py-6 sm:py-10">
      <div className="container-page">
        <div className="panel-horizon grid items-center gap-6 p-8 sm:p-12 lg:grid-cols-[1fr_auto]">
          <FlightArc className="absolute inset-x-0 bottom-3 -z-10 h-20 w-full text-night/15" />
          <div>
            <p className="eyebrow mb-2 text-night">{t.home.eyebrow.deals}</p>
            <h2 id="deals-title" className="h2">{t.home.dealsTitle}</h2>
            <p dir="auto" className="mt-3 text-lg font-semibold">{deal.title}</p>
            <p dir="auto" className="mt-1">{deal.route} · {deal.airline} · {date}</p>
            <p className="mt-3 text-2xl font-bold">
              {t.common.from} <Price pkr={deal.priceFromPKR} /> <span className="text-sm font-medium">{t.common.perPerson}</span>
            </p>
            <p className="mt-1 text-sm font-semibold">{fill(t.home.seatsLeft, { count: deal.seatsLeft })}</p>
          </div>
          <Link href={href(locale, "/deals")} className="btn-primary justify-self-start">
            {t.home.dealsAll} <ArrowRight className="btn-arrow size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** A wide white card with one link, under or instead of a section's photo cards. */
function LinkBox({ href: to, label, title, text }: { href: string; label?: string; title: string; text: string }) {
  return (
    <div className="group relative flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand hover:shadow-[var(--shadow-lift)] sm:p-8">
      <div className="max-w-2xl">
        {label ? <p className="text-sm font-semibold text-brand-dark">{label}</p> : null}
        <h3 className="mt-1 text-xl font-semibold">
          <Link href={to} className="stretched-link group-hover:text-brand-dark">{title}</Link>
        </h3>
        <p className="muted mt-1">{text}</p>
      </div>
      <ArrowRight className="size-6 text-brand-dark transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
    </div>
  );
}

/* ---------- 6. Umrah packages, three as a rising ladder, then Hajj. With no package shown in admin, a link to the Umrah page instead. ---------- */
export async function UmrahLadder({ t, locale }: Props) {
  const [tiers, hajj] = await Promise.all([umrahPackages(), hajjView()]);
  if (!tiers.length && !hajj) return null;

  return (
    <Section id="umrah" tone="sand" eyebrow={t.home.eyebrow.umrah} title={t.home.umrahTitle} sub={t.home.umrahSub} all={tiers.length ? { href: href(locale, "/umrah-packages"), label: t.home.umrahAll } : undefined}>
      {tiers.length ? <SnapGrid cols={3} className={tiers.length === 3 ? "lg:items-start lg:[&>li:nth-child(1)]:mt-16 lg:[&>li:nth-child(2)]:mt-8" : ""}>
        {tiers.map((p) => (
          <PhotoCard
            key={p.key}
            ratio="landscape"
            href={href(locale, p.path)}
            title={p.name}
            image={p.images[0] ?? ""}
            alt={p.name}
            badge={p.badge}
            text={p.summary}
            meta={
              p.fromPKR ? (
                <>
                  {t.common.from} <strong className="text-lg"><Price pkr={p.fromPKR} /></strong> <span className="text-white/75">{p.priceBasis}</span>
                </>
              ) : (
                t.common.askPrice
              )
            }
            action={{ href: href(locale, enquiryPath("umrah", href(locale, "/"), { Package: p.name, Duration: p.durationLabel })), label: t.common.getQuote }}
          />
        ))}
      </SnapGrid> : <LinkBox href={href(locale, "/umrah-packages")} title={t.home.umrahLink} text={t.home.umrahText} />}

      {hajj ? (
        <div className={tiers.length ? "mt-10" : "mt-4"}>
          <LinkBox href={href(locale, hajj.path)} label={hajj.badge} title={t.home.hajjLink} text={t.home.hajjText} />
        </div>
      ) : null}
    </Section>
  );
}

/* ---------- 7. Airlines: a logo wall. Only airlines with routes, whose pages are indexed. ---------- */
export function AirlineWall({ t, locale, all = false, ...r }: Props & Reuse & { /** Every airline with a logo, not only those with routes (the /flights hub links to them all). */ all?: boolean }) {
  const served = airlines.filter((a) => a.logo && (all || routes.some((x) => x.airlines.includes(a.iata))));
  if (!served.length) return null;

  return (
    <Section id={r.id ?? "airlines"} tone={r.tone} eyebrow={eyebrowOf(r, t.home.eyebrow.airlines)} title={r.title || t.home.airlinesTitle} sub={r.sub ?? t.home.airlinesSub}>
      {/* Wrapped and centred, so an uneven last row sits in the middle: 2 a row on phones, 4 on tablets, 7 on desktops. */}
      <ul className="flex flex-wrap justify-center gap-3">
        {served.map((a) => (
          <li key={a.slug} className="w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-2.25rem)/4)] lg:w-[calc((100%-4.5rem)/7)]">
            {/* The logo's alt text (the airline's name) is the link text. */}
            <Link href={href(locale, `/airlines/${a.slug}`)} className="flex h-20 items-center justify-center rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-[var(--shadow-lift)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <Image src={a.logo} alt={a.name} width={120} height={60} className="h-10 w-auto object-contain" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- 8. Blog: latest guides from Admin → Blog. Hidden when there are none or they cannot be read. ---------- */
export async function LatestGuides({ t, locale, ...r }: Props & Reuse) {
  const posts = (await getPublishedPostsOrNone()).slice(0, 4);
  if (!posts.length) return null;

  return (
    <Section id={r.id ?? "guides"} tone={r.tone ?? "sand"} eyebrow={eyebrowOf(r, t.home.eyebrow.blog)} title={r.title || t.home.blogTitle} sub={r.sub} all={{ href: href(locale, "/blog"), label: t.home.blogAll }}>
      <SnapGrid cols={posts.length === 3 ? 3 : 2}>
        {posts.map((p) => (
          <PhotoCard
            key={p.slug}
            ratio="landscape"
            href={href(locale, `/blog/${p.slug}`)}
            title={p.title}
            image={p.cover_image}
            alt={p.cover_alt || p.title}
            badge={categoryLabel(p.category)}
            text={p.excerpt || undefined}
            meta={p.published_on ? <time dateTime={p.published_on}>{formatDay(p.published_on)}</time> : undefined}
          />
        ))}
      </SnapGrid>
    </Section>
  );
}

/* ---------- + Popular routes as boarding passes (internal links to /flights/[slug]) ---------- */
const POPULAR = ["lahore-to-dubai", "lahore-to-jeddah", "karachi-to-jeddah", "islamabad-to-london", "karachi-to-lahore", "islamabad-to-skardu", "karachi-to-dubai", "lahore-to-istanbul"];

export function RoutePasses({ t, locale }: Props) {
  const list = POPULAR.map((s) => routes.find((r) => routeSlug(r) === s)).filter((r): r is NonNullable<typeof r> => Boolean(r));
  if (!list.length) return null;

  return (
    <Section id="routes" eyebrow={t.home.eyebrow.routes} title={t.home.routesTitle} sub={t.home.routesSub} all={{ href: href(locale, "/flights"), label: t.home.routesAll }}>
      <div className="relative" data-reveal>
        <FlightArc className="absolute inset-x-0 top-1/2 hidden h-24 w-full -translate-y-1/2 opacity-40 lg:block" />
        <SnapGrid cols={4} className="relative">
          {list.map((r) => {
            const v = routeView(r);
            return (
              <PassCard
                key={routeSlug(r)}
                href={href(locale, routePath(r))}
                from={{ name: v.from.name, code: v.from.airport }}
                to={{ name: v.to.name, code: v.to.airport }}
                label={fill(t.home.routeLabel, { from: v.from.name, to: v.to.name })}
                detail={[v.stopsText, r.duration].filter(Boolean).join(" · ")}
                price={r.fareFromPKR ? <Price pkr={r.fareFromPKR} /> : undefined}
                priceLabel={r.fareFromPKR ? t.common.from : undefined}
              />
            );
          })}
        </SnapGrid>
      </div>
    </Section>
  );
}

/* ---------- + How to book: four steps joined by a flight arc ---------- */
export async function HowToBookSteps({ t, ...r }: Props & Reuse) {
  const [{ hours }, replyPromise] = await Promise.all([getContact(), getReplyPromise()]);

  return (
    <Section id={r.id ?? "how-to-book"} tone={r.tone ?? "night"} eyebrow={eyebrowOf(r, t.home.eyebrow.how)} title={r.title || t.home.howTitle}>
      <div className="relative" data-reveal>
        <FlightArc className="absolute inset-x-[6%] top-0 hidden h-14 w-[88%] md:block" />
        <ol className="relative grid gap-8 md:grid-cols-4 md:pt-16">
          {t.how.map((s, i) => (
            <li key={s.title}>
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-lg font-bold text-white ring-4 ring-night" aria-hidden>{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="muted mt-1">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <p dir="auto" className="muted mt-10 text-sm">{replyPromise} {hours.display}</p>
    </Section>
  );
}
