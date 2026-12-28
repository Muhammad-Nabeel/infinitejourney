import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CircleCheck, Phone } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { href, type Locale } from "@/lib/i18n";
import { getContact } from "@/lib/contact";
import { getBusiness } from "@/lib/business";
import { getReplyPromise } from "@/lib/site-pages";
import { getPublishedPostsOrNone } from "@/lib/blog";
import { enquiryPath } from "@/lib/enquiry";
import { site } from "@/lib/site";
import { waLink } from "@/lib/whatsapp";
import { domesticTours, hajjView, internationalTours, umrahPackages } from "@/lib/packages";
import { umrahVisaSlug } from "@/lib/visas";
import { getVisas } from "@/lib/visas-data";
import { routes, routeSlug } from "@/data/routes";
import { flyingAirlines } from "@/data/airlines";
import { toolList } from "@/data/tools";
import { activeDeals } from "@/data/deals";
import { testimonials } from "@/data/testimonials";
import { umrahPageBySlug } from "@/data/umrah";
import { FlightArc, IconCard, InfinityRule, Section, SnapGrid, TripCard, type IconName, type Tone } from "../ij";
import { Slider } from "../client/Slider";
import { PostCard } from "../blog/PostCard";
import { RouteList } from "../RouteList";
import { Price } from "../client/switchers";
import { WhatsAppIcon } from "../brand-icons";
import { getGoogleReviews, Stars } from "../Reviews";

/*
 * Homepage sections of the redesign (docs/FRONTEND_REDESIGN_PLAN.md §3), in EasyTrip's order plus IJ's own
 * sections (services, routes, tools, how to book). Each one is a Server Component built on the ij/ blocks, so the §7 SEO rules hold: one <section> + <h2>
 * each, cards as <ul>/<h3|h4>, one descriptive link per card, next/image with alt, nothing rendered when empty.
 */

type Props = { t: Dictionary; locale: Locale };
/** Hub pages reuse a few homepage sections under their own id, title and band. */
type Reuse = { id?: string; title?: string; sub?: string; tone?: Tone };

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
const waHello = (locale: Locale) => (locale === "ur" ? "السلام علیکم، مجھے معلومات چاہییں۔" : "Assalam o Alaikum, I have a travel enquiry.");

/* ---------- + Services: one card per service page, so each one is a click from the homepage ---------- */
const SERVICES: { key: keyof Dictionary["home"]["services"]; path: string; icon: IconName }[] = [
  { key: "umrah", path: "/umrah-packages", icon: "umrah" },
  { key: "flights", path: "/flights", icon: "flights" },
  { key: "visa", path: "/visa", icon: "visa" },
  { key: "umrahVisa", path: `/visa/${umrahVisaSlug}`, icon: "calendar" },
  { key: "insurance", path: "/travel-insurance", icon: "insurance" },
  { key: "hotels", path: "/hotels", icon: "hotels" },
  { key: "tours", path: "/tours", icon: "tours" },
  { key: "consultancy", path: "/consultancy", icon: "consultancy" },
  { key: "hajj", path: "/hajj-packages", icon: "hajj" },
];

export async function Services({ t, locale }: Props) {
  const [hajj, visas] = await Promise.all([hajjView(), getVisas()]);
  // Hajj and the Umrah visa can be hidden in admin.
  const list = SERVICES.filter((x) => (x.key !== "hajj" || hajj) && (x.key !== "umrahVisa" || visas.some((v) => v.slug === umrahVisaSlug)));
  return (
    <Section id="services" title={t.home.servicesTitle} sub={t.home.servicesSub}>
      <ul className="grid-even">
        {list.map(({ key, path, icon }) => (
          <li key={key}>
            <IconCard icon={icon} href={href(locale, path)} title={t.home.services[key].title} text={t.home.services[key].text} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- 2. Why book with us: six reasons, confirmed trust numbers, call/WhatsApp ---------- */
const WHY_ICONS: IconName[] = ["consultancy", "support", "prices", "payment", "flights", "location"];

export async function WhyBook({ t, locale }: Props) {
  const [contact, g, { stats, licences }] = await Promise.all([getContact(), getGoogleReviews(), getBusiness()]);
  // Numbers appear only once management has confirmed them in Admin (plan §7.2): nothing is made up.
  const proof: { value: React.ReactNode; label: string }[] = [];
  if (stats.foundedYear) proof.push({ value: String(stats.foundedYear), label: t.trust.founded });
  if (stats.travellersServed) proof.push({ value: `${stats.travellersServed.toLocaleString("en-PK")}+`, label: t.trust.travellers });
  if (g) proof.push({ value: g.rating.toFixed(1), label: `${t.trust.rating} · ${g.count}` });
  for (const l of licences) proof.push({ value: l.number, label: l.name });

  return (
    <Section id="why" tone="sand" title={t.home.whyTitle} sub={t.home.whySub}>
      <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        {t.why.slice(0, WHY_ICONS.length).map((w, i) => (
          <li key={w.title}>
            <IconCard icon={WHY_ICONS[i]} title={w.title} text={w.text.replaceAll("{street}", contact.address.street)} />
          </li>
        ))}
      </ul>
      {proof.length ? (
        <dl className="mt-10 flex flex-wrap justify-center gap-x-12 gap-y-4 text-center">
          {proof.map((p, i) => (
            <div key={i}>
              <dt className="muted text-sm">{p.label}</dt>
              <dd className="text-3xl font-bold text-brand-dark" dir="ltr">{p.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3 max-sm:flex-col max-sm:items-stretch max-sm:text-center">
        <p className="font-semibold sm:me-2">{t.home.talkTitle}</p>
        <a href={`tel:${contact.phoneE164}`} className="btn-primary">
          <Phone className="size-4" aria-hidden /> {t.top.call} <span dir="ltr">{contact.phoneDisplay}</span>
        </a>
        <a href={waLink(contact.whatsapp, waHello(locale))} target="_blank" rel="noopener" className="btn-wa">
          <WhatsAppIcon className="size-4" /> {t.top.whatsapp}
        </a>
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
    <Section id="reviews" tone="night" title={t.home.reviewsTitle} sub={g ? undefined : t.home.reviewsSub}>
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

/* ---------- 4. Destinations: international tours and northern Pakistan ---------- */
export async function Destinations({ t, locale }: Props) {
  const abroad = (await internationalTours()).filter((p) => p.images.length);
  const pakistan = await domesticTours();
  if (!abroad.length && !pakistan.length) return null;

  return (
    <Section id="destinations" title={t.home.destTitle} sub={t.home.destSub} all={{ href: href(locale, "/tours"), label: t.home.allTours }}>
      <div className="space-y-8">
        {abroad.length ? (
          <div>
            <h3 className="mb-5 text-xl font-semibold">{t.home.international}</h3>
            <Slider label={t.home.international} labels={t.common.slider}>
              {abroad.map((p) => (
                <TripCard key={p.key} heading="h4" href={href(locale, p.path)} title={p.name} image={p.images[0]} alt={p.name} badge={p.badge} text={p.summary} meta={p.durationLabel} />
              ))}
            </Slider>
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
            <Slider label={t.home.domestic} labels={t.common.slider}>
              {pakistan.map((p) => (
                <TripCard key={p.key} heading="h4" href={href(locale, p.path)} title={p.name} image={p.images[0] ?? ""} alt={p.name} text={p.summary} meta={p.durationLabel} />
              ))}
            </Slider>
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
            <p className="eyebrow mb-2 text-night">{t.home.dealsLabel}</p>
            <h2 id="deals-title" className="h2">{t.home.dealsTitle}</h2>
            <InfinityRule mono className="mt-3" />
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

/* ---------- 6. Umrah: customize your own package (EasyTrip's Umrah banner), the packages staff show in admin, then Hajj. ---------- */
const UMRAH_NIGHTS = ["7-nights", "14-nights", "21-nights", "28-nights"];
const UMRAH_POPULAR = ["ramadan", "december", "from-lahore", "from-karachi", "from-islamabad"];

export async function UmrahLadder({ t, locale }: Props) {
  const [tiers, hajj] = await Promise.all([umrahPackages(), hajjView()]);
  const pages = (slugs: string[]) => slugs.flatMap((x) => umrahPageBySlug(x) ?? []);
  const h = t.home;

  return (
    <section id="umrah" aria-labelledby="umrah-title" className="section band-white scroll-mt-24">
      <div className="container-page">
        {/* The banner carries the section's h2. */}
        <div className="relative isolate overflow-hidden rounded-3xl bg-night px-6 py-10 text-white shadow-[var(--shadow-lift)] sm:px-12 sm:py-14">
          <div className="absolute inset-y-0 end-0 -z-20 w-full lg:w-3/4">
            <Image src="/images/madinah.jpg" alt="" fill sizes="(max-width: 1024px) 100vw, 900px" className="object-cover" />
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/85 to-night/10 max-lg:to-night/60 rtl:bg-gradient-to-l" />
          <div className="max-w-2xl">
            <h2 id="umrah-title" className="text-3xl leading-tight font-medium tracking-tight text-balance sm:text-5xl">{h.umrahTitle}</h2>
            <p className="mt-4 max-w-xl text-lg text-white/85">{h.umrahPanelText}</p>
            <InfinityRule className="mt-5" />
            <ul className="mt-5 space-y-2">
              {h.umrahPanelPoints.map((x) => (
                <li key={x} className="flex gap-2"><CircleCheck className="mt-0.5 size-5 shrink-0 text-horizon-to" aria-hidden /> {x}</li>
              ))}
            </ul>
            <Link href={href(locale, "/umrah-packages")} className="btn-primary mt-8">
              {h.umrahCta} <ArrowRight className="btn-arrow size-4 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
        </div>

        <h3 className="mt-8 text-xl font-semibold">{h.umrahNights}</h3>
        <p className="muted mt-1">{h.umrahNightsNote}</p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {pages(UMRAH_NIGHTS).map((p, i) => (
            <li key={p.slug} className="group relative flex items-center gap-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-accent-soft/80 to-white to-60% p-4 transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[var(--shadow-lift)]">
              <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-accent text-2xl font-bold text-white" aria-hidden dir="ltr">{p.preset.nights}</span>
              <span className="min-w-0">
                <Link href={href(locale, `/umrah-packages/${p.slug}`)} dir="auto" className="stretched-link block leading-snug font-semibold group-hover:text-brand-dark">{p.link}</Link>
                <span className="muted mt-0.5 block text-sm">{h.umrahNightNotes[i]}</span>
              </span>
            </li>
          ))}
        </ul>
        <h3 className="sr-only">{h.umrahPopular}</h3>
        <ul className="mt-5 flex flex-wrap gap-2">
          {pages(UMRAH_POPULAR).map((p) => (
            <li key={p.slug}>
              <Link href={href(locale, `/umrah-packages/${p.slug}`)} dir="auto" className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{p.link}</Link>
            </li>
          ))}
          {hajj ? (
            <li>
              <Link href={href(locale, hajj.path)} dir="auto" className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{h.hajjLink}</Link>
            </li>
          ) : null}
        </ul>

      {tiers.length ? (
        <SnapGrid cols={3} className={`mt-10 ${tiers.length === 3 ? "lg:items-start lg:[&>li:nth-child(1)]:mt-16 lg:[&>li:nth-child(2)]:mt-8" : ""}`}>
          {tiers.map((p) => (
            <TripCard
              key={p.key}
              href={href(locale, p.path)}
              title={p.name}
              image={p.images[0] ?? ""}
              alt={p.name}
              badge={p.badge}
              text={p.summary}
              meta={
                p.fromPKR ? (
                  <>
                    {t.common.from} <strong className="text-lg"><Price pkr={p.fromPKR} /></strong> <span className="muted font-normal">{p.priceBasis}</span>
                  </>
                ) : (
                  t.common.askPrice
                )
              }
              action={{ href: href(locale, enquiryPath("umrah", href(locale, "/"), { Package: p.name, Duration: p.durationLabel })), label: t.common.getQuote }}
            />
          ))}
        </SnapGrid>
      ) : null}
      </div>
    </section>
  );
}

/* ---------- + Things to do: experiences on our tours' day plans, each linking to its tour (EasyTrip's activities). ----------
   Every line is taken from the itinerary of that tour in Admin → Tour Packages; one whose tour is hidden is left out. */
const THINGS: { tour: string; kind: string; title: string; text: string; image?: string; alt?: string }[] = [
  { tour: "dubai", kind: "Desert", title: "Desert safari with BBQ dinner in Dubai", text: "A dune drive and camel ride, then dinner at a desert camp.", image: "/images/activities/desert-safari.webp", alt: "Four-wheel drive on orange sand dunes" },
  { tour: "turkey", kind: "Balloon flight", title: "Hot-air balloons over Cappadocia", text: "An optional sunrise flight above the fairy chimneys of Göreme.", image: "/images/activities/hot-air-balloons.webp", alt: "Hot-air balloons over rock chimneys at sunrise" },
  { tour: "thailand", kind: "Islands", title: "Phi Phi islands by boat from Phuket", text: "A full day on the water, with a stop at Maya Bay.", image: "/images/activities/phi-phi-islands.webp", alt: "Speedboat in a green lagoon below cliffs" },
  { tour: "malaysia", kind: "Viewpoint", title: "Langkawi Sky Bridge and cable car", text: "Up to the bridge above the rainforest, then the beach at Cenang.", image: "/images/activities/langkawi-sky-bridge.webp", alt: "Curved bridge above the rainforest and the sea" },
  { tour: "singapore", kind: "City", title: "Gardens by the Bay and Marina Bay", text: "The Merlion, Chinatown and the light show after dark.", image: "/images/activities/gardens-by-the-bay.webp", alt: "Supertrees at Gardens by the Bay at sunset" },
  { tour: "uzbekistan", kind: "Islamic heritage", title: "Mausoleum of Imam al-Bukhari, Samarkand", text: "A day trip to the resting place of the compiler of Sahih al-Bukhari.", image: "/images/uzbekistan.jpg", alt: "Registan square in Samarkand" },
  { tour: "uk", kind: "River cruise", title: "Thames cruise and the Tower of London", text: "Tower Bridge and the river, on the day after Westminster.", image: "/images/london.jpg", alt: "Tower Bridge over the Thames in London" },
  { tour: "canada", kind: "Nature", title: "Toronto and a boat cruise to Niagara Falls", text: "Sail to the foot of the falls and stay for the evening lights.", image: "/images/canada.jpg", alt: "Toronto skyline across the lake at dusk" },
  { tour: "baku", kind: "Mountains", title: "Cable car above Gabala, Azerbaijan", text: "The Tufandag cable car, waterfalls and Nohur Lake." },
];

export async function ThingsToDo({ t, locale }: Props) {
  const tours = new Map((await internationalTours()).map((p) => [p.path, p]));
  const list = THINGS.flatMap((x) => {
    const tour = tours.get(`/tours/${x.tour}`);
    return tour ? [{ ...x, tour }] : [];
  });
  if (list.length < 3) return null;

  return (
    <Section id="things-to-do" title={t.home.thingsTitle} sub={t.home.thingsSub} all={{ href: href(locale, "/tours"), label: t.home.allTours }}>
      <Slider label={t.home.thingsTitle} labels={t.common.slider}>
        {list.map((x) => (
          // \u2068…\u2069 keep the English values in order inside the Urdu line
          <TripCard key={x.title} href={href(locale, x.tour.path)} title={x.title} image={x.image ?? ""} alt={x.alt ?? ""} badge={x.kind} text={x.text} meta={fill(t.home.thingsIn, { tour: `\u2068${x.tour.name}\u2069`, length: `\u2068${x.tour.durationLabel}\u2069` })} />
        ))}
      </Slider>
    </Section>
  );
}

/* ---------- 7. Airlines: a logo wall. Only airlines with routes, whose pages are indexed. ---------- */
export function AirlineWall({ t, locale, all = false, ...r }: Props & Reuse & { /** Every airline with a logo, not only those with routes (the /flights hub links to them all). */ all?: boolean }) {
  const served = flyingAirlines.filter((a) => a.logo && (all || routes.some((x) => x.airlines.includes(a.iata))));
  if (!served.length) return null;

  return (
    <Section id={r.id ?? "airlines"} tone={r.tone} title={r.title || t.home.airlinesTitle} sub={r.sub ?? t.home.airlinesSub}>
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
    <Section id={r.id ?? "guides"} tone={r.tone ?? "sand"} title={r.title || t.home.blogTitle} sub={r.sub} all={{ href: href(locale, "/blog"), label: t.home.blogAll }}>
      <SnapGrid cols={posts.length === 3 ? 3 : 2}>
        {posts.map((p) => (
          <PostCard key={p.slug} post={p} locale={locale} />
        ))}
      </SnapGrid>
    </Section>
  );
}

/* ---------- + Popular routes (internal links to /flights/[slug]) ---------- */
const POPULAR = ["lahore-to-dubai", "lahore-to-jeddah", "karachi-to-jeddah", "islamabad-to-london", "karachi-to-lahore", "islamabad-to-skardu", "karachi-to-dubai", "lahore-to-istanbul", "islamabad-to-jeddah"];

export function PopularRoutes({ t, locale, tone }: Props & Pick<Reuse, "tone">) {
  const list = POPULAR.map((s) => routes.find((r) => routeSlug(r) === s)).filter((r): r is NonNullable<typeof r> => Boolean(r));
  if (!list.length) return null;

  return (
    <Section id="routes" tone={tone} title={t.home.routesTitle} sub={t.home.routesSub} all={{ href: href(locale, "/flights"), label: t.home.routesAll }}>
      <RouteList routes={list} locale={locale} />
    </Section>
  );
}

/* ---------- + Free travel tools ---------- */
/** `hub`: on /tools itself, which needs no link to all tools. */
export function HomeTools({ t, locale, hub = false }: Props & { hub?: boolean }) {
  return (
    <Section id="tools" title={t.home.toolsTitle} sub={t.home.toolsSub} all={hub ? undefined : { href: href(locale, "/tools"), label: t.home.toolsAll }}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:gap-6">
        {toolList.map(({ slug, icon, title, text }) => (
          <li key={slug}>
            <IconCard icon={icon} href={href(locale, `/tools/${slug}`)} title={title} text={text} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- + How to book: four steps in a tinted panel ---------- */
export async function HowToBookSteps({ t, ...r }: Props & Reuse) {
  const [{ hours }, replyPromise] = await Promise.all([getContact(), getReplyPromise()]);

  return (
    <Section id={r.id ?? "how-to-book"} tone={r.tone} title={r.title || t.home.howTitle}>
      <ol className="grid gap-8 rounded-3xl bg-accent-soft/70 p-6 sm:grid-cols-2 sm:p-10 lg:grid-cols-4">
        {t.how.map((s, i) => (
          <li key={s.title}>
            <span className="grid size-12 place-items-center rounded-full bg-white text-lg font-bold text-brand-dark shadow-md" aria-hidden>{i + 1}</span>
            <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
            <p className="muted mt-1 text-[0.95rem] leading-relaxed">{s.text}</p>
          </li>
        ))}
      </ol>
      <p dir="auto" className="muted mt-5 text-sm">{replyPromise} {hours.display}</p>
    </Section>
  );
}
