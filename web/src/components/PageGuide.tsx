import Link from "next/link";
import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";
import { href, type Locale } from "@/lib/i18n";
import { autoSources, isExternalHref, slugId, type AutoSource, type GuideBlock, type PageGuide } from "@/lib/page-guide-blocks";
import { textToBlocks } from "@/lib/plain-text";
import { fillTokens } from "@/lib/tokens";
import { getContact } from "@/lib/contact";
import { getReplyPromise } from "@/lib/site-pages";
import { Photo } from "./ui";

/*
 * Renders a hub page's sections (Admin → Page Content), in order. Consecutive in-page blocks share one page-width section; full-width automatic blocks (coloured
 * sections, forms) render on their own. The page supplies what each automatic block shows.
 */

type AutoBlock = GuideBlock & { type: "auto" };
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

/** Title and text of a block, for automatic blocks that lay themselves out. */
export function GuideHeading({ block, fill = (x) => x, fallback }: { block: GuideBlock; fill?: Fill; fallback?: string }) {
  const title = block.title || fallback;
  return (
    <>
      {title ? <h2 className="h2 mb-5">{fill(title)}</h2> : null}
      {block.text ? <div className="mb-6 max-w-3xl"><GuideText text={block.text} fill={fill} /></div> : null}
    </>
  );
}

const cols = { 2: "md:grid-cols-2 gap-8", 3: "sm:grid-cols-2 lg:grid-cols-3 gap-6", 4: "sm:grid-cols-2 lg:grid-cols-4 gap-6" } as const;

function Cards({ b, fill }: { b: GuideBlock & { type: "cards" }; fill: Fill }) {
  // Cards are the page's sections when the block has no title of its own.
  const H = b.title ? "h3" : "h2";
  return (
    <ul className={`grid ${cols[b.columns]}`}>
      {b.items.map((c, i) => (
        <li key={i} id={slugId(c.title) || undefined} className="card scroll-mt-28 overflow-hidden">
          {c.image ? <Photo src={c.image} alt={c.alt} className={`${b.columns === 2 ? "aspect-[16/9]" : "aspect-[4/3]"} w-full`} sizes={b.columns === 2 ? "(max-width: 768px) 100vw, 50vw" : undefined} /> : null}
          <div className="p-6">
            {c.title ? <H className="text-xl font-bold">{fill(c.title)}</H> : null}
            {textToBlocks(c.text).map((x, j) =>
              "ul" in x ? (
                <ul key={j} className="mt-4 space-y-1.5 text-sm">
                  {x.ul.map((tip) => <li key={tip} className="flex gap-2"><CircleCheck className="mt-0.5 size-4 shrink-0 text-wa-dark" aria-hidden /> {fill(tip)}</li>)}
                </ul>
              ) : (
                <p key={j} className={`mt-1 text-slate-700 ${"h2" in x ? "font-semibold" : ""}`}>{fill("h2" in x ? x.h2 : x.p)}</p>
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

function Links({ b, fill, locale }: { b: GuideBlock & { type: "links" }; fill: Fill; locale: Locale }) {
  // "cards": large cards with their descriptions; "list": a compact row of pills.
  if (b.style === "cards") {
    return (
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {b.items.map((l) => (
          <li key={l.href + l.title}>
            <GuideLink to={l.href} locale={locale} className="card group block h-full p-5 transition hover:border-brand">
              <span className="font-semibold group-hover:text-brand-dark">{fill(l.title)} →</span>
              {l.text ? <span className="mt-1 block text-sm text-slate-600">{fill(l.text)}</span> : null}
            </GuideLink>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {b.items.map((l) => (
        <li key={l.href + l.title}>
          <GuideLink to={l.href} locale={locale} className="inline-block rounded-full border border-slate-300 px-4 py-2 text-sm hover:border-brand hover:text-brand-dark">{fill(l.title)}</GuideLink>
        </li>
      ))}
    </ul>
  );
}

/**
 * The page draws an automatic block. Its title arrives with the default heading filled in when left empty
 * (except for translated headings, which the section picks itself), and tokens such as {phone} replaced.
 */
function renderAuto(b: AutoBlock, fill: Fill, auto: AutoRenderers) {
  const src = autoSources[b.source];
  const title = b.title || ("translated" in src ? "" : src.heading);
  return auto[b.source]?.({ ...b, title: fill(title), text: fill(b.text) });
}

function InlineBlock({ b, fill, locale, auto }: { b: GuideBlock; fill: Fill; locale: Locale; auto: AutoRenderers }) {
  if (b.type === "auto") return <>{renderAuto(b, fill, auto)}</>;
  // Staff text is English; on an Urdu page mark it so screen readers read it as English.
  const en = locale === "ur" ? { lang: "en", dir: "ltr" as const } : {};
  return (
    <div {...en}>
      <GuideHeading block={b} fill={fill} />
      {b.type === "cards" ? <Cards b={b} fill={fill} /> : null}
      {b.type === "links" ? <Links b={b} fill={fill} locale={locale} /> : null}
      {b.type === "checklist" ? (
        <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {b.items.map((x) => <li key={x} className="flex gap-2"><CircleCheck className="mt-1 size-5 shrink-0 text-wa-dark" aria-hidden /> {fill(x)}</li>)}
        </ul>
      ) : null}
    </div>
  );
}

/** Whether a block has anything to show (empty sections hide, plan Rule 7). */
function hasContent(b: GuideBlock) {
  if (b.hidden) return false;
  if (b.type === "auto") return true;
  if (b.type === "text") return Boolean(b.title || b.text);
  return b.items.length > 0;
}

export async function PageGuideBlocks({ guide, locale, auto }: { guide: PageGuide; locale: Locale; auto: AutoRenderers }) {
  const [contact, replyPromise] = await Promise.all([getContact(), getReplyPromise()]);
  const fill: Fill = (text) => fillTokens(text, contact, replyPromise);

  // Group consecutive in-page blocks into one section; full-width automatic blocks stand alone.
  const groups: (GuideBlock | GuideBlock[])[] = [];
  for (const b of guide.blocks.filter(hasContent)) {
    const full = b.type === "auto" && autoSources[b.source].full;
    const last = groups.at(-1);
    if (full) groups.push(b);
    else if (Array.isArray(last)) last.push(b);
    else groups.push([b]);
  }

  return (
    <>
      {groups.map((g) =>
        Array.isArray(g) ? (
          <section key={g[0].id} className="section container-page space-y-12">
            {g.map((b) => (
              <div key={b.id} id={b.id} className="scroll-mt-28">
                <InlineBlock b={b} fill={fill} locale={locale} auto={auto} />
              </div>
            ))}
          </section>
        ) : (
          <div key={g.id} id={g.id} className="scroll-mt-28">
            {renderAuto(g as AutoBlock, fill, auto)}
          </div>
        ),
      )}
    </>
  );
}
