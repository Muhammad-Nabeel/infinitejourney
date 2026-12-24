/*
 * The sections of a hub page (Admin → Page Content → Sections): an ordered list of blocks under the
 * search, as on EasyTrip (travel-app/src/lib/page-guides.ts). Text is written in the plain format of plain-text.ts (## heading, - list item),
 * so no HTML is stored. "Automatic" blocks show live lists from the site's data; staff can move, retitle
 * or hide them but not delete them. No "server-only" here, so the admin action and the pages share it.
 */

export const guidePages = [
  { key: "umrah", label: "Umrah packages", path: "/umrah-packages", auto: ["umrah-tiers", "umrah-hajj-heritage", "umrah-finder", "umrah-quote", "how-to-book"] },
  { key: "flights", label: "Flights", path: "/flights", auto: ["flight-routes", "flight-hubs", "insurance-quote", "airline-logos"] },
  { key: "hotels", label: "Hotels", path: "/hotels", auto: [] },
  { key: "visa", label: "Visa", path: "/visa", auto: ["visa-countries"] },
  { key: "tours", label: "Tours", path: "/tours", auto: ["tours-international", "tours-pakistan"] },
  { key: "consultancy", label: "Visa consultancy", path: "/consultancy", auto: ["consultancy-form", "consultancy-countries"] },
  { key: "insurance", label: "Travel insurance", path: "/travel-insurance", auto: ["insurance-plans", "insurance-prices", "insurance-schengen", "insurance-destinations", "insurance-countries"] },
  { key: "deals", label: "Deals", path: "/deals", auto: ["deals"] },
] as const;

export type GuideKey = (typeof guidePages)[number]["key"];

/**
 * What each automatic block shows. full = drew its own full-width section before the redesign; since Phase 3
 * (docs/FRONTEND_REDESIGN_PLAN.md) every block is a band of its own, so it no longer changes the layout.
 * heading = the heading shown when the block's title is left empty ("" = none). translated = the section
 * has its own translated heading (Urdu pages), used instead of heading when the title is empty.
 * uses = which of the block's own fields the page shows (both = title and text).
 */
export const autoSources = {
  "umrah-tiers": { label: "Umrah packages by hotel level (from the Umrah tiers)", full: true, heading: "Umrah packages", translated: true, uses: "both" },
  "umrah-hajj-heritage": { label: "Hajj package and Islamic heritage tours", full: false, heading: "Hajj and Islamic heritage tours", uses: "both" },
  "umrah-finder": { label: "Links to the Umrah pages by length, month and departure city", full: false, heading: "Find your Umrah package", uses: "both" },
  "umrah-quote": { label: "Umrah quote form (shown in the banner at the top of the page; this block no longer shows anything where it is placed)", full: true, heading: "", uses: "none" },
  "how-to-book": { label: "How to book: four steps, reply promise and opening hours", full: true, heading: "How to book", translated: true, uses: "title" },
  "flight-routes": { label: "Flight routes, grouped (Domestic, Gulf, UK…) with their own headings", full: false, heading: "", uses: "both" },
  "flight-hubs": { label: "Links to the flights-from-city pages", full: false, heading: "Flights by departure city", uses: "both" },
  "insurance-quote": { label: "Travel insurance text with a link to the travel insurance page and a WhatsApp quote box (linked as /flights#insurance)", full: true, heading: "Travel insurance", uses: "both" },
  "airline-logos": { label: "Airline logos linking to each airline page", full: true, heading: "Airlines we book", translated: true, uses: "title" },
  "insurance-plans": { label: "Travel insurance plan cards: cover, regions and starting price (Insurance Plans)", full: false, heading: "Our travel insurance plans", uses: "both" },
  "insurance-prices": { label: "Starting prices by region and trip length, with the age rule (Insurance Plans)", full: false, heading: "Travel insurance prices", uses: "both" },
  "insurance-schengen": { label: "Links to the Schengen country insurance pages and the Schengen visa guide (Insurance Countries)", full: false, heading: "Schengen visa insurance by country", uses: "both" },
  "insurance-destinations": { label: "Popular destinations (Insurance Countries marked popular)", full: false, heading: "Popular destinations", uses: "both" },
  "insurance-countries": { label: "Every country, grouped by price region (Insurance Countries)", full: false, heading: "Travel insurance by country", uses: "both" },
  "visa-countries": { label: "Visa countries, grouped by region with their own headings", full: false, heading: "", uses: "both" },
  "tours-international": { label: "International tour cards", full: false, heading: "International tours", uses: "both" },
  "tours-pakistan": { label: "Northern Pakistan tour cards (linked as /tours#pakistan)", full: false, heading: "Northern Pakistan", uses: "both" },
  "consultancy-form": { label: "Consultation form, with this block's title and text beside it (lists get ticks)", full: true, heading: "What we do", uses: "both" },
  "consultancy-countries": { label: "Consultancy country cards", full: false, heading: "Countries", uses: "both" },
  deals: { label: "Live deals and group departures (Deals)", full: true, heading: "Group departures & deals", translated: true, uses: "both" },
} as const;

export type AutoSource = keyof typeof autoSources;

export const blockTypes = { text: "Text", cards: "Cards", checklist: "Checklist", links: "Links", auto: "Automatic list" } as const;
export type BlockType = keyof typeof blockTypes;
/** Types staff can add (automatic blocks come with the page). */
export const addableTypes = ["text", "cards", "checklist", "links"] as const satisfies readonly BlockType[];

/** text is in the plain format; image a /images/… path or https:// link; alt required with an image. */
export type GuideCard = { title: string; text: string; image: string; alt: string };
/** href: "/path" or "#anchor" on this site, or "https://…" (opens in a new tab). */
export type GuideLink = { title: string; text: string; href: string };

type Base = { id: string; title: string; /** Plain-format text under the heading. */ text: string; hidden: boolean };

export type GuideBlock =
  | (Base & { type: "text" })
  | (Base & { type: "cards"; columns: 2 | 3 | 4; items: GuideCard[] })
  | (Base & { type: "checklist"; items: string[] })
  | (Base & { type: "links"; style: "cards" | "list"; items: GuideLink[] })
  | (Base & { type: "auto"; source: AutoSource });

export type PageGuide = { blocks: GuideBlock[] };

export const guideLimits = { title: 120, text: 4000, itemText: 1000, href: 500, blocks: 30, items: 40 } as const;

export const isGuideKey = (v: unknown): v is GuideKey => guidePages.some((p) => p.key === v);
export const isExternalHref = (href: string) => /^https?:\/\//i.test(href);
/** Our pages ("/visa", "#quote") or http(s) links; anything else (javascript:, data:) is refused. */
export const isAllowedHref = (href: string) => /^\/(?!\/)/.test(href) || /^#[\w-]+$/.test(href) || isExternalHref(href);

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = <T,>(v: unknown, map: (x: unknown) => T | null) =>
  Array.isArray(v) ? v.slice(0, guideLimits.items).map(map).filter((x): x is T => x !== null) : [];

function card(v: unknown): GuideCard | null {
  const o = obj(v);
  const c = { title: str(o.title, guideLimits.title), text: str(o.text, guideLimits.itemText), image: str(o.image, guideLimits.href), alt: str(o.alt, 150) };
  return c.title || c.text ? c : null;
}

function link(v: unknown): GuideLink | null {
  const o = obj(v);
  const l = { title: str(o.title, guideLimits.title), text: str(o.text, guideLimits.itemText), href: str(o.href, guideLimits.href) };
  return l.title && isAllowedHref(l.href) ? l : null;
}

function block(v: unknown, sources: readonly AutoSource[]): GuideBlock | null {
  const o = obj(v);
  const base: Base = {
    id: str(o.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, ""),
    title: str(o.title, guideLimits.title),
    text: str(o.text, guideLimits.text),
    hidden: o.hidden === true,
  };
  switch (o.type) {
    case "text":
      return { ...base, type: "text" };
    case "cards":
      return { ...base, type: "cards", columns: o.columns === 2 || o.columns === 4 ? o.columns : 3, items: list(o.items, card) };
    case "checklist":
      return { ...base, type: "checklist", items: list(o.items, (x) => str(x, guideLimits.itemText) || null) };
    case "links":
      return { ...base, type: "links", style: o.style === "list" ? "list" : "cards", items: list(o.items, link) };
    case "auto":
      return sources.includes(o.source as AutoSource) ? { ...base, type: "auto", source: o.source as AutoSource } : null;
    default:
      return null;
  }
}

/**
 * Cleans stored or submitted content for one page: unknown fields dropped, ids unique and stable,
 * every automatic block of the page present exactly once (one that is missing comes back hidden,
 * in its default place).
 */
export function normalizeGuide(key: GuideKey, value: unknown, defaults: PageGuide): PageGuide {
  const o = obj(value);
  if (!Array.isArray(o.blocks)) return defaults;
  const sources = guidePages.find((p) => p.key === key)!.auto as readonly AutoSource[];
  const ids = new Set<string>();
  const seen = new Set<AutoSource>();
  const uniqueId = (wanted: string) => {
    let id = wanted || "block";
    for (let n = 2; ids.has(id); n++) id = `${wanted || "block"}-${n}`;
    ids.add(id);
    return id;
  };
  const blocks: GuideBlock[] = [];
  // An intro saved by the first version of this editor becomes a text section at the top.
  const intro = str(o.intro, guideLimits.text);
  if (intro) blocks.push({ id: uniqueId("intro"), type: "text", title: "", text: intro, hidden: false });
  for (const raw of o.blocks.slice(0, guideLimits.blocks)) {
    const b = block(raw, sources);
    if (!b) continue;
    if (b.type === "auto") {
      if (seen.has(b.source)) continue;
      seen.add(b.source);
    }
    blocks.push({ ...b, id: uniqueId(b.id) });
  }
  defaults.blocks.forEach((d, i) => {
    if (d.type !== "auto" || seen.has(d.source)) return;
    blocks.splice(Math.min(i, blocks.length), 0, { ...d, id: uniqueId(d.id), hidden: true });
  });
  return { blocks };
}

/** An id for a new block, from its title ("Best time to go" → "best-time-to-go"). */
export const slugId = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
