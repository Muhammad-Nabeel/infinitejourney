/*
 * Rendered-HTML SEO check (docs/FRONTEND_REDESIGN_PLAN.md §7.4).
 *
 * Reads every page in the running site's sitemap.xml, plus the /ur version of each English page,
 * and checks the HTML a crawler gets:
 *   one <h1> · no skipped heading levels · every <section> has a heading or a label · every <img> has alt ·
 *   at most one high-priority image · no empty or "#" links · no generic link text ("View all", "Read more") ·
 *   JSON-LD parses · FAQPage questions are visible on the page · one self-referencing canonical · no duplicate ids.
 * It also lists each page's internal links, so a lost link shows up in review.
 *
 * The site was not built to these rules from the start, so the results are compared with a saved baseline
 * (seo-baseline/): only NEW problems and LOST internal links fail the run; known ones are counted.
 *
 *   npm run build && npm run start -- -H localhost -p 3300      (-H localhost: see README / proxy.ts)
 *   npm run check:seo-html                                      compare with seo-baseline/ (default base http://localhost:3300)
 *   npm run check:seo-html -- --save-baseline                   write seo-baseline/ from the current site
 *   npm run check:seo-html -- --base http://localhost:3200 --only /,/umrah-packages
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { DomUtils, parseDocument } from "htmlparser2";

/** An element node (the type comes from htmlparser2's own DomUtils, so domhandler need not be a direct dependency). */
type Element = ReturnType<typeof DomUtils.findAll>[number];
type Issue = { path: string; rule: string; detail: string };
type Page = { path: string; status: number; issues: Issue[]; links: string[] };

const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const base = (arg("--base") ?? process.env.SEO_BASE ?? "http://localhost:3300").replace(/\/+$/, "");
const saveBaseline = args.includes("--save-baseline");
const only = arg("--only")?.split(",").map((p) => p.trim()).filter(Boolean);
const baselineDir = new URL("../seo-baseline/", import.meta.url);

/** Link text that tells Google nothing about the target (English and the Urdu dictionary's equivalents). */
const GENERIC = new Set([
  "view all", "see all", "read more", "learn more", "click here", "here", "more", "details", "view", "view details",
  "سب دیکھیں", "مزید جانیں", "مزید پڑھیں", "مزید",
]);

// ---------- which pages ----------

async function pagePaths(): Promise<string[]> {
  if (only) return only;
  const res = await fetch(`${base}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap.xml: HTTP ${res.status} from ${base}. Is the site running?`);
  const xml = await res.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  // The /ur version of every English page: untranslated ones are noindex, but their markup is checked too.
  const ur = paths.filter((p) => p !== "/ur" && !p.startsWith("/ur/")).map((p) => (p === "/" ? "/ur" : `/ur${p}`));
  return [...new Set([...paths, ...ur])].sort();
}

// ---------- checks ----------

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
type Node = { type: string; data?: string };
const isEl = (n: Node): n is Node & Element => n.type === "tag" || n.type === "script" || n.type === "style";
const attr = (el: Element, name: string) => el.attribs?.[name];

/** Text a visitor or crawler sees: everything except script, style, template and noscript. */
function visibleText(node: Element): string {
  const parts: string[] = [];
  const walk = (n: Element) => {
    for (const c of n.children ?? []) {
      if (c.type === "text") parts.push((c as Node).data ?? "");
      else if (isEl(c) && !["script", "style", "template", "noscript"].includes(c.name)) walk(c);
    }
  };
  walk(node);
  return norm(parts.join(" "));
}

function check(path: string, html: string): Omit<Page, "status"> {
  const issues: Issue[] = [];
  const add = (rule: string, detail = "") => issues.push({ path, rule, detail: norm(detail).slice(0, 140) });
  const doc = parseDocument(html);
  const all = DomUtils.findAll(() => true, doc.children);
  const body = all.find((e) => e.name === "body");
  if (!body) {
    add("no-body");
    return { path, issues, links: [] };
  }

  // Headings: exactly one h1, no skipped level going down.
  const headings = all.filter((e) => /^h[1-6]$/.test(e.name));
  const h1s = headings.filter((h) => h.name === "h1");
  if (h1s.length !== 1) add("h1-count", `${h1s.length} <h1>: ${h1s.map((h) => visibleText(h)).join(" | ")}`);
  let prev = 0;
  for (const h of headings) {
    const level = Number(h.name[1]);
    if (prev && level > prev + 1) add("heading-skip", `h${prev} → h${level}: ${visibleText(h)}`);
    prev = level;
  }

  // Every <section> has a heading inside or an accessible name.
  for (const s of all.filter((e) => e.name === "section")) {
    const named = attr(s, "aria-labelledby") || attr(s, "aria-label");
    const hasHeading = DomUtils.findOne((e) => /^h[1-6]$/.test(e.name), s.children, true);
    if (!named && !hasHeading) add("section-unnamed", visibleText(s).slice(0, 60));
  }

  // Images.
  const imgs = all.filter((e) => e.name === "img");
  for (const img of imgs) if (attr(img, "alt") === undefined) add("img-no-alt", attr(img, "src") ?? "");
  const high = imgs.filter((i) => attr(i, "fetchpriority") === "high");
  if (high.length > 1) add("img-priority-count", `${high.length} high-priority images: ${high.map((i) => attr(i, "alt")).join(" | ")}`);

  // Links.
  const links = new Set<string>();
  for (const a of all.filter((e) => e.name === "a")) {
    const href = attr(a, "href");
    const text = visibleText(a);
    const label = text || attr(a, "aria-label") || "";
    if (href === undefined || href.trim() === "" || href.trim() === "#") {
      add("link-empty-href", label);
      continue;
    }
    if (GENERIC.has(text.replace(/[→←›»↗+.…:!]+/g, "").trim().toLowerCase())) add("link-generic-text", `"${text}" → ${href}`);
    let url: URL;
    try {
      url = new URL(href, `${base}${path}`);
    } catch {
      add("link-bad-href", href);
      continue;
    }
    if (url.origin === base && /^https?:$/.test(url.protocol)) links.add(url.pathname.replace(/\/+$/, "") || "/");
  }

  // Duplicate ids.
  const seen = new Map<string, number>();
  for (const e of all) {
    const id = attr(e, "id");
    if (id) seen.set(id, (seen.get(id) ?? 0) + 1);
  }
  for (const [id, n] of seen) if (n > 1) add("duplicate-id", `#${id} ×${n}`);

  // JSON-LD parses; FAQPage questions are on the page.
  const text = visibleText(body);
  for (const s of all.filter((e) => e.name === "script" && attr(e, "type") === "application/ld+json")) {
    let data: unknown;
    try {
      data = JSON.parse(DomUtils.textContent(s));
    } catch (e) {
      add("jsonld-invalid", String(e));
      continue;
    }
    for (const item of [data].flat() as { "@type"?: string; mainEntity?: { name?: string }[] }[]) {
      if (item?.["@type"] !== "FAQPage") continue;
      for (const q of item.mainEntity ?? []) if (q.name && !text.includes(norm(q.name))) add("faq-not-visible", q.name);
    }
  }

  // Canonical: one, pointing at this page (noindex pages are exempt: they may point elsewhere).
  const robots = all.find((e) => e.name === "meta" && attr(e, "name") === "robots");
  const noindex = /noindex/i.test((robots && attr(robots, "content")) ?? "");
  const canon = all.filter((e) => e.name === "link" && attr(e, "rel") === "canonical");
  if (!noindex) {
    if (canon.length !== 1) add("canonical-count", `${canon.length} canonical links`);
    else {
      const c = new URL(attr(canon[0], "href") ?? "", `${base}${path}`).pathname.replace(/\/+$/, "") || "/";
      if (c !== (path.replace(/\/+$/, "") || "/")) add("canonical-not-self", `→ ${c}`);
    }
  }

  return { path, issues, links: [...links].sort() };
}

// ---------- run ----------

async function fetchPage(path: string): Promise<Page> {
  const res = await fetch(`${base}${path}`, { redirect: "manual" });
  if (res.status !== 200) return { path, status: res.status, issues: [{ path, rule: "http-status", detail: `HTTP ${res.status}` }], links: [] };
  return { status: 200, ...check(path, await res.text()) };
}

async function pool<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}

const key = (i: Issue) => `${i.path} | ${i.rule} | ${i.detail}`;

const paths = await pagePaths();
const pages = await pool(paths, 6, fetchPage);
const issues = pages.flatMap((p) => p.issues);
const linkMap = Object.fromEntries(pages.map((p) => [p.path, p.links]));
const byRule = issues.reduce<Record<string, number>>((m, i) => ((m[i.rule] = (m[i.rule] ?? 0) + 1), m), {});

console.log(`SEO HTML: ${pages.length} pages from ${base}`);
console.log(`  issues by rule: ${Object.keys(byRule).length ? JSON.stringify(byRule) : "none"}`);

if (saveBaseline) {
  await mkdir(baselineDir, { recursive: true });
  await writeFile(new URL("issues.json", baselineDir), JSON.stringify(issues.map(key).sort(), null, 2) + "\n");
  await writeFile(new URL("links.json", baselineDir), JSON.stringify(linkMap, null, 2) + "\n");
  console.log(`  baseline saved to seo-baseline/ (${issues.length} known issues, ${pages.length} pages of links)`);
  process.exit(0);
}

let known = new Set<string>();
let baseLinks: Record<string, string[]> = {};
try {
  known = new Set(JSON.parse(await readFile(new URL("issues.json", baselineDir), "utf8")));
  baseLinks = JSON.parse(await readFile(new URL("links.json", baselineDir), "utf8"));
} catch {
  console.warn("  no baseline in seo-baseline/: every issue counts as new (run with --save-baseline first)");
}

const fresh = issues.filter((i) => !known.has(key(i)));
const current = new Set(issues.map(key));
const fixed = [...known].filter((k) => !current.has(k) && (!only || only.some((p) => k.startsWith(`${p} |`))));
const lost: string[] = [];
for (const p of pages) {
  const before = baseLinks[p.path];
  if (!before) continue;
  const now = new Set(p.links);
  for (const l of before) if (!now.has(l)) lost.push(`${p.path} no longer links to ${l}`);
}
const missing = only ? [] : Object.keys(baseLinks).filter((p) => !linkMap[p]).map((p) => `${p} is no longer in the sitemap`);

console.log(`  known (baseline) issues still present: ${issues.length - fresh.length} · fixed since baseline: ${fixed.length}`);
for (const i of fresh) console.error(`SEO ✗ ${key(i)}`);
for (const l of [...lost, ...missing]) console.error(`SEO ✗ link lost: ${l}`);
if (fresh.length || lost.length || missing.length) {
  console.error(`  ${fresh.length} new issue(s), ${lost.length + missing.length} lost link(s)/page(s). Fix them, or if a change is intended, re-save the baseline and say why in the PR.`);
  process.exit(1);
}
console.log("  no new issues, no lost internal links");
