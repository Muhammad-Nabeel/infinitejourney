import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { href, type Locale } from "@/lib/i18n";
import { autoSources, isExternalHref, slugId, type AutoSource, type GuideBlock, type PageGuide } from "@/lib/page-guide-blocks";
import { textToBlocks } from "@/lib/plain-text";
import { fillTokens } from "@/lib/tokens";
import { getContact } from "@/lib/contact";
import { getReplyPromise } from "@/lib/site-pages";
import { getFlights } from "@/lib/flights-data";
import { tourPaths, umrahPaths } from "@/lib/packages";
import { getVisas } from "@/lib/visas-data";
import { Band, Section, type AllLink, type LangAttrs, type Tone } from "./ij";
import { Photo } from "./ui";

/*
 * Renders a hub page's sections (Admin → Page Content), in order. Each section is its own band, all on white. A section with a
 * title is a <section> with that title as its <h2>; one without a title is a plain band whose content brings its
 * own headings (docs/FRONTEND_REDESIGN_PLAN.md §4a, §7 rule 2). The page supplies what each automatic block shows.
 */

/** An automatic block, with its title and text filled in and the band tone it was given. */
export type AutoBlock = GuideBlock & { type: "auto"; tone: Tone };
export type AutoRenderers = Partial<Record<AutoSource, (b: AutoBlock) => ReactNode>>;
type Fill = (text: string) => string;

/** Plain-format text: ## lines become sub-headings, - lines a list (ticks when checks is set). */
export function GuideText({ text, fill, checks = false, sub = "h3" }: { text: string; fill: Fill; checks?: boolean; sub?: "h2" | "h3" }) {
  if (!text) return null;
  const H = sub;
  return (
    <div className="prose-ij">
      {textToBlocks(text).map((b, i) =>
        "h2" in b ? (
          <H key={i}>{fill(b.h2)}</H>
        ) : "p" in b ? (
          <p key={i}>{fill(b.p)}</p>
        ) : checks ? (
          <ul key={i} className="!list-none !ps-0 space-y-2">
            {b.ul.map((x) => <li key={x} className="flex gap-2"><CircleCheck className="mt-1 size-5 shrink-0 text-wa-dark" aria-hidden /> {fill(x)}</li>)}
          </ul>
        ) : (
          <ul key={i}>{b.ul.map((x) => <li key={x}>{fill(x)}</li>)}</ul>
        ),
      )}
    </div>
  );
}

/**
 * One block as a band: a <section> with the block's title as its <h2> and its text under it, or, with no title,
 * a plain band (its content must bring its own headings). `id` is the block's id, so #anchors keep working.
 */
export function BlockSection({ block, tone, all, wide = false, noText = false, split = false, children, ...lang }: { block: GuideBlock; tone: Tone; all?: AllLink; wide?: boolean; /** The content shows the block's text itself. */ noText?: boolean; /** Heading beside the text (see Section). */ split?: boolean; children?: ReactNode } & LangAttrs) {
  const intro = block.text && !noText ? (
    <div className={`${children ? "mb-8" : ""} ${wide ? "" : "max-w-3xl"}`}>
      <GuideText text={block.text} fill={(x) => x} />
    </div>
  ) : null;
  if (!block.title) {
    return (
      <Band id={block.id} tone={tone} {...lang}>
        {intro}
        {children}
      </Band>
    );
  }
  return (
    <Section id={block.id} title={block.title} tone={tone} all={all} split={split} {...lang}>
      {intro}
      {children}
    </Section>
  );
}

const cols = { 2: "md:grid-cols-2 gap-8", 3: "sm:grid-cols-2 lg:grid-cols-3 gap-6", 4: "sm:grid-cols-2 lg:grid-cols-4 gap-6" } as const;

/** Staff cards: content, not links. A blue top edge marks a card without a photo. */
function Cards({ b, fill }: { b: GuideBlock & { type: "cards" }; fill: Fill }) {
  // Cards are the page's sections when the block has no title of its own.
  const H = b.title ? "h3" : "h2";
  return (
    <ul className={b.columns === 3 ? "grid-even" : `grid ${cols[b.columns]}`}>
      {b.items.map((c, i) => (
        <li key={i} id={slugId(c.title) || undefined} className={`h-full scroll-mt-28 overflow-hidden card ${c.image ? "" : "border-t-4 border-t-brand"}`}>
          {c.image ? <Photo src={c.image} alt={c.alt} className={`${b.columns === 2 ? "aspect-[16/9]" : "aspect-[4/3]"} w-full`} sizes={b.columns === 2 ? "(max-width: 768px) 100vw, 50vw" : undefined} /> : null}
          <div className="p-5">
            {c.title ? <H className="text-lg leading-snug font-semibold">{fill(c.title)}</H> : null}
            {textToBlocks(c.text).map((x, j) =>
              "ul" in x ? (
                <ul key={j} className="mt-4 space-y-1.5 text-sm">
                  {x.ul.map((tip) => <li key={tip} className="flex gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-wa-dark" aria-hidden /> {fill(tip)}</li>)}
                </ul>
              ) : (
                <p key={j} className={`muted mt-1 text-base leading-relaxed ${"h2" in x ? "font-semibold" : ""}`}>{fill("h2" in x ? x.h2 : x.p)}</p>
              ),
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function GuideLink({ to, locale, className, children }: { to: string; locale: Locale; className: string; children: ReactNode }) {
  if (isExternalHref(to)) return <a href={to} target="_blank" rel="noopener" className={className}>{children}</a>;
  return <Link href={to.startsWith("#") ? to : href(locale, to)} className={className}>{children}</Link>;
}

/** "cards": one card per link (the title is the anchor text and covers the card); "list": a row of chips. */
function Links({ b, fill, locale }: { b: GuideBlock & { type: "links" }; fill: Fill; locale: Locale }) {
  if (b.style === "cards") {
    return (
      <ul className="grid-even">
        {b.items.map((l) => (
          <li key={l.href + l.title} className="card group relative flex h-full items-start gap-4 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-[var(--shadow-lift)]">
            <div className="min-w-0 flex-1">
              <GuideLink to={l.href} locale={locale} className="stretched-link text-lg leading-snug font-semibold group-hover:text-brand-dark">{fill(l.title)}</GuideLink>
              {l.text ? <p className="muted mt-1 text-base leading-relaxed">{fill(l.text)}</p> : null}
            </div>
            <ArrowRight className="mt-0.5 size-5 shrink-0 text-brand-dark transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {b.items.map((l) => (
        <li key={l.href + l.title}>
          <GuideLink to={l.href} locale={locale} className="chip px-4 py-2 transition hover:border-brand hover:text-brand-dark">{fill(l.title)}</GuideLink>
        </li>
      ))}
    </ul>
  );
}

/**
 * The page draws an automatic block. Its title arrives with the default heading filled in when left empty
 * (except for translated headings, which the section picks itself), and tokens such as {phone} replaced.
 */
function renderAuto(b: GuideBlock & { type: "auto" }, tone: Tone, fill: Fill, auto: AutoRenderers) {
  const src = autoSources[b.source];
  const title = b.title || ("translated" in src ? "" : src.heading);
  return auto[b.source]?.({ ...b, title: fill(title), text: fill(b.text), tone });
}

function InlineBlock({ b, tone, fill, locale }: { b: Exclude<GuideBlock, { type: "auto" }>; tone: Tone; fill: Fill; locale: Locale }) {
  // Staff text is English; on an Urdu page mark it so screen readers read it as English.
  const en = locale === "ur" ? { lang: "en", dir: "ltr" as const } : {};
  return (
    <BlockSection block={{ ...b, title: fill(b.title), text: fill(b.text) }} tone={tone} split={b.type === "text"} {...en}>
      {b.type === "cards" ? <Cards b={b} fill={fill} /> : null}
      {b.type === "links" ? <Links b={b} fill={fill} locale={locale} /> : null}
      {b.type === "checklist" ? (
        <ul className="grid gap-x-8 gap-y-3 rounded-3xl bg-accent-soft/70 p-6 sm:grid-cols-2 sm:p-8">
          {b.items.map((x) => <li key={x} className="flex gap-2"><CircleCheck className="mt-0.5 size-5 shrink-0 text-wa-dark" aria-hidden /> {fill(x)}</li>)}
        </ul>
      ) : null}
    </BlockSection>
  );
}

/** Links to a visa, an Umrah package, a tour, a flight route or an airline that is hidden or deleted are left out, so they never lead to a 404. */
function withLiveLinks(b: GuideBlock, livePaths: Set<string>): GuideBlock {
  if (b.type !== "links") return b;
  return { ...b, items: b.items.filter((l) => !/^\/(visa|umrah-packages|tours|flights|airlines)\/./.test(l.href) || livePaths.has(l.href.split(/[?#]/)[0].replace(/\/$/, ""))) };
}

/** Whether a block has anything to show (empty sections hide, plan rule 8). */
function hasContent(b: GuideBlock) {
  if (b.hidden) return false;
  if (b.type === "auto") return true;
  if (b.type === "text") return Boolean(b.title || b.text);
  return b.items.length > 0;
}

/** The page's sections, then `after` (sections the page adds below them, e.g. travel guides and the FAQ). */
export async function PageGuideBlocks({ guide, locale, auto, after }: { guide: PageGuide; locale: Locale; auto: AutoRenderers; after?: ReactNode }) {
  const [contact, replyPromise, visas, umrah, tours, flights] = await Promise.all([getContact(), getReplyPromise(), getVisas(), umrahPaths(), tourPaths(), getFlights()]);
  const livePaths = new Set([...visas.map((v) => `/visa/${v.slug}`), ...umrah, ...tours, ...flights.paths]);
  const fill: Fill = (text) => fillTokens(text, contact, replyPromise);

  return (
    <>
      {guide.blocks.map((x) => withLiveLinks(x, livePaths)).filter(hasContent).map((b) => (
        <Fragment key={b.id}>{b.type === "auto" ? renderAuto(b, "white", fill, auto) : <InlineBlock b={b} tone="white" fill={fill} locale={locale} />}</Fragment>
      ))}
      {after}
    </>
  );
}
