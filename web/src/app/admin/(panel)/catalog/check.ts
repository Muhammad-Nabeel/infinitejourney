import "server-only";
import { slugPattern, todayPk } from "@/lib/blog-rules";
import { fieldsOf, type CatalogDef, type CatalogRow, type Field, type Refs } from "@/lib/catalog";
import { activityMeta, consultancyMeta, destinationMeta, type Activity, type ConsultancyCountry, type Destination } from "@/lib/catalog-views";
import { allRows } from "@/lib/catalog-data";
import { airlineMeta, getFlights, routeMeta, toAirline, toRoute } from "@/lib/flights-data";
import { isImageRef } from "@/lib/image-ref";
import { seoLimits } from "@/lib/seo-copy";
import { isDate, line, metaProblem, obj, para, tooLong, whole } from "../package-checks";

/*
 * What is checked before a row of one of the ten sections (src/lib/catalog.ts) is saved. The rules of Tour Packages:
 *   - A hidden row can be saved half-written; showing it needs everything the website needs.
 *   - An address is locked once its page has been live.
 *   - revised_on ("Last updated", sitemap date) is set when a page is first live, then moves only when what visitors
 *     read changes: not for a photo, a linked page, the order or the date a price was checked.
 */

type Value = Record<string, unknown>;
const HARD_MAX = 20_000;
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
/** One per line as typed, or the stored list. */
const listOf = (v: unknown, separator: RegExp) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").split(separator) : arr(v)).map((x) => line(x, HARD_MAX)).filter(Boolean);

const options = (f: Extract<Field, { options: unknown }>, refs: Refs) => (typeof f.options === "string" ? (refs[f.options] ?? []) : f.options);

/** A field as it is stored, from what was typed or from the stored row itself. */
function clean(f: Field, raw: Value, refs: Refs): unknown {
  const v = f.when && !f.when(raw) ? undefined : raw[f.key];
  switch (f.kind) {
    case "text":
    case "image":
      return line(v, HARD_MAX);
    case "area":
      return para(v, HARD_MAX);
    case "lines":
      return listOf(v, /\n/);
    case "paras":
      return listOf(v, /\n\s*\n/);
    case "number":
      return whole(v);
    case "date":
      return line(v) || null;
    case "check":
      return v === true;
    case "select": {
      const s = String(v ?? "");
      // A choice deleted since the row was saved is dropped
      const known = options(f, refs).some((o) => o.value === s);
      if (f.as === "number") return known ? Number(s) : null;
      return known ? s : f.as === "id" ? null : "";
    }
    case "multi": {
      // In the order they were ticked: pages name the first ones first
      const known = new Set(options(f, refs).map((o) => o.value));
      const within = f.within ? new Set(arr(raw[f.within])) : null;
      return [...new Set(arr(v))].filter((x) => known.has(String(x)) && (!within || within.has(x)));
    }
    case "rows":
      return arr(v)
        .map(obj)
        .map((r) => Object.fromEntries(f.columns.map((c) => [c.key, c.kind === "lines" ? listOf(r[c.key], /\n/) : c.kind === "area" ? para(r[c.key], HARD_MAX) : line(r[c.key], HARD_MAX)])))
        .filter((r) => Object.values(r).some((x) => x.length));
    case "prices": {
      const byVehicle = new Map(arr(v).map(obj).map((p) => [p.vehicle_id, whole(p.price_pkr)]));
      return options(f, refs).flatMap((o) => (byVehicle.get(o.value) == null ? [] : [{ vehicle_id: o.value, price_pkr: byVehicle.get(o.value) }]));
    }
  }
}

const cleanAll = (def: CatalogDef, raw: Value, refs: Refs): Value => Object.fromEntries(fieldsOf(def).map((f) => [f.key, clean(f, raw, refs)]));
const isEmpty = (v: unknown) => v === null || v === "" || (Array.isArray(v) && !v.length);

/** The first thing wrong with what is filled in, or null. */
function fieldProblem(f: Field, v: unknown): string | false | null | undefined {
  const what = `“${f.label}”`;
  if (f.required === true && isEmpty(v)) return `Fill in ${what}.`;
  if (isEmpty(v)) return null;
  switch (f.kind) {
    case "text":
    case "area":
      return tooLong(what, (v as string).length, f.max);
    case "image":
      return !isImageRef(v as string) && `${what}: choose one from the library, or enter a path like /images/umrah.jpg or a full https:// link.`;
    case "lines":
    case "paras": {
      const items = v as string[];
      return (items.length > f.items && `Keep ${what} to ${f.items} or fewer.`) || items.map((x) => tooLong(`“${x.slice(0, 40)}…” in ${what}`, x.length, f.max)).find(Boolean);
    }
    case "number":
      return !((v as number) >= f.min && (v as number) <= f.max) && `${what} must be a whole number from ${f.min} to ${f.max.toLocaleString("en-PK")}.`;
    case "date":
      return (!isDate(v as string) && `Choose ${what} with the date picker.`) || (f.past && (v as string) > todayPk() && `${what} can't be in the future.`);
    case "rows": {
      const rows = v as Record<string, string | string[]>[];
      return (
        (rows.length > f.items && `Keep ${what} to ${f.items} or fewer.`) ||
        rows
          .flatMap((r, i) =>
            f.columns.map((c) => (!c.optional && !r[c.key].length && `${what}, row ${i + 1}: fill in “${c.label}”.`) || tooLong(`${what}, row ${i + 1}: “${c.label}”`, Array.isArray(r[c.key]) ? (r[c.key] as string[]).join("\n").length : r[c.key].length, c.max)),
          )
          .find(Boolean)
      );
    }
    case "prices":
      return (v as { price_pkr: number }[]).some((p) => !(p.price_pkr > 0)) && "Enter each price as a whole amount in PKR, e.g. 25000. Leave a vehicle empty if it isn't offered.";
    default:
      return null;
  }
}

/** The 11-character id from any YouTube link, or "" when it isn't one. */
function youtubeId(v: string) {
  if (/^[\w-]{11}$/.test(v)) return v;
  return /^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:\S*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/.exec(v)?.[1] ?? "";
}

const isWebAddress = (v: string) => /^https?:\/\/[^\s/]+\.[^\s]+$/.test(v);

/** A rule of one section: changes `v` where needed and returns the first problem. */
const rules: Record<string, (v: Value, existing: CatalogRow | null) => Promise<string | false | null> | string | false | null> = {
  "airline-partners": async (v, existing) => {
    v.iata = String(v.iata).toUpperCase();
    if (!/^[A-Z0-9]{2}$/.test(String(v.iata))) return "The airline code is two letters or numbers, e.g. QR.";
    if (v.baggage_url && !isWebAddress(String(v.baggage_url))) return "Enter the airline's website as a full link, e.g. https://www.qatarairways.com.";
    if (existing && existing.iata !== v.iata) return airlineInUse(existing, "its code can't change");
    return null;
  },
  "flight-routes": (v) => {
    if (v.from_city === v.to_city) return "Choose two different cities.";
    v.slug = `${v.from_city}-to-${v.to_city}`;
    return v.stops === "mixed" && !isEmpty(v.airlines) && isEmpty(v.non_stop) && "Tick which airlines fly non-stop, or choose another option under “Stops”.";
  },
  "transport-routes": (v) => v.from_id === v.to_id && "Choose two different places.",
  reviews: (v) => {
    if (!v.youtube_id) return null;
    v.youtube_id = youtubeId(String(v.youtube_id));
    return !v.youtube_id && "That isn't a link to a YouTube video. Paste the video's link, e.g. https://youtu.be/….";
  },
};

/** What a row needs before visitors can see it, beyond the fields marked "shown". */
const shownRules: Record<string, (v: Value) => string | false | null> = {
  activities: (v) => !v.description && !v.tour_slug && "Choose the tour it is part of, or write a description: otherwise its card leads nowhere.",
  "visa-consultancy": (v) => !v.overview && !v.visa_slug && "Choose its visa page, or write an overview: otherwise its card leads nowhere.",
  reviews: (v) => !v.body && !v.youtube_id && "Enter the review, or the link of a video.",
  careers: (v) => Boolean(v.closes_on) && String(v.closes_on) < todayPk() && "The closing date has passed. Change it or leave it empty.",
};

/** The title and description Google gets, for a page that may be in Google; null for one that may not. */
async function googleMeta(def: CatalogDef, row: CatalogRow) {
  switch (def.key) {
    case "destinations":
      return destinationMeta(row as CatalogRow & Destination);
    case "activities":
      return activityMeta(row as CatalogRow & Activity);
    case "visa-consultancy":
      return consultancyMeta(row as CatalogRow & ConsultancyCountry);
    case "airline-partners":
      return (row.intro as string[]).length ? airlineMeta(toAirline(row)) : null;
    case "flight-routes":
      return (row.intro as string[]).length ? routeMeta(await getFlights(), toRoute(row)) : null;
    default:
      return null;
  }
}

async function airlineInUse(airline: CatalogRow, consequence: string) {
  const n = (await allRows("flight_routes")).filter((r) => (r.airlines as string[]).includes(String(airline.iata))).length;
  return n > 0 && `${airline.name} is chosen on ${n} flight ${n === 1 ? "route" : "routes"}, so ${consequence}. Remove it there first.`;
}

/** Why a row can't be deleted, or null. Locations, destinations: the database refuses (friendly() in catalog-data.ts). */
export async function deleteProblem(def: CatalogDef, row: CatalogRow): Promise<string | null> {
  if (def.key === "airline-partners") return (await airlineInUse(row, "it can't be deleted")) || null;
  if (def.key === "transport-vehicles") {
    const n = (await allRows("transport_routes")).filter((r) => (r.prices as { vehicle_id: string }[]).some((p) => p.vehicle_id === row.id)).length;
    return n ? `${row.name} has a price on ${n} transport ${n === 1 ? "route" : "routes"}. Hide it instead, or remove those prices first.` : null;
  }
  return null;
}

/** What visitors read, for the "Last updated" date. Values in field order: Postgres returns object keys in its own order. */
const pageText = (def: CatalogDef, v: Value) => JSON.stringify([...fieldsOf(def).filter((f) => !f.quiet && !(f.kind === "date" && f.past)).map((f) => v[f.key]), v.seo_title, v.seo_description]);

export async function checkRow(def: CatalogDef, raw: Value, existing: CatalogRow | null, refs: Refs): Promise<{ value: Value } | { error: string }> {
  const is_active = raw.is_active === true;
  const value = cleanAll(def, raw, refs);
  const fields = fieldsOf(def);

  let problem: string | false | null | undefined = fields.map((f) => fieldProblem(f, value[f.key])).find(Boolean) || (await rules[def.key]?.(value, existing));
  if (def.slug) {
    const { prefix, fixed } = def.slug;
    if (!fixed) value.slug = line(raw.slug).toLowerCase();
    value.seo_title = line(raw.seo_title);
    value.seo_description = line(raw.seo_description);
    const description = value.seo_description as string;
    problem ||=
      (!slugPattern.test(value.slug as string) && "The address may only use lowercase letters, numbers and single hyphens.") ||
      tooLong("The address", (value.slug as string).length, 80) ||
      (existing?.was_live && existing.slug !== value.slug && `This ${def.one} has been live at ${prefix}${existing.slug}, so its address can't change: links to it and its ranking would break.`) ||
      tooLong("The SEO title", (value.seo_title as string).length, seoLimits.title) ||
      (description && (description.length < seoLimits.descriptionMin || description.length > seoLimits.descriptionMax) && `The SEO description is ${description.length} characters; keep it between ${seoLimits.descriptionMin} and ${seoLimits.descriptionMax}.`);
  }
  // A price, fare or fee is only shown with the date it was checked
  const priced = ["price_pkr", "fare_pkr", "service_fee_pkr", "prices", "fees"].some((k) => k in value && !isEmpty(value[k]));
  problem ||= priced && !value.checked_on && `Fill in “${fields.find((f) => f.key === "checked_on")!.label}”: it is shown next to the price.`;
  if (problem) return { error: problem };

  const page = def.page?.(value) ?? null;
  if (is_active) {
    const empty = fields.find((f) => f.required === "shown" && isEmpty(value[f.key]));
    const meta = page ? await googleMeta(def, value as CatalogRow) : null;
    const missing: string | false | null | undefined = (empty && `Fill in “${empty.label}”.`) || shownRules[def.key]?.(value) || ("image_alt" in value && !isEmpty(value.image) && isEmpty(value.image_alt) && "Describe the photo.") || (meta && metaProblem(meta));
    if (missing) return { error: `Not shown yet: ${missing[0].toLowerCase()}${missing.slice(1)}` };
  }

  value.is_active = is_active;
  if (def.slug) {
    const was = existing?.was_live === true;
    value.was_live = was || Boolean(is_active && page);
    value.revised_on = existing?.revised_on ?? null;
    const before = existing && { ...cleanAll(def, existing, refs), seo_title: existing.seo_title, seo_description: existing.seo_description };
    if ((value.was_live && !was) || (was && pageText(def, before!) !== pageText(def, value))) value.revised_on = todayPk();
  }
  return { value };
}
