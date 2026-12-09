"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { isImageRef } from "@/lib/image-ref";
import { faqGroups, faqsTag, getFaqLists, saveFaqLists, type FaqItem, type FaqKey } from "@/lib/service-faqs";
import { getSitePages, saveSitePages, sitePagesTag, type SitePages } from "@/lib/site-pages";
import { policyBySlug } from "@/data/policies";
import { seoLimits } from "@/lib/seo-copy";
import { bannerPages, bannersTag, getBanners, saveBanners, type Banner, type BannerKey } from "@/lib/page-banners";
import { defaultGuides, pageGuidesTag } from "@/lib/page-guides";
import { guideLimits, guidePages, isAllowedHref, normalizeGuide, slugId, type AutoSource, type GuideBlock } from "@/lib/page-guide-blocks";
import { bannerLimits, contentPage, faqLimits, guideKeyOf, isContentKey, type PageContent } from "@/lib/page-content";
import { getPageContents } from "@/lib/page-content-store";
import { readSetting, writeSetting } from "@/lib/site-settings";

const str = (fd: FormData, k: string) => `${fd.get(k) ?? ""}`.trim();

/** The Site Pages section a card belongs to: banner-about → about, faq-general → faq, page-<slug> → <slug>. */
const sectionOf = (anchor: string) => (anchor.startsWith("faq-") ? "faq" : anchor.replace(/^(banner|page)-/, ""));

/** Site Pages forms redirect back to their section and card with a message. */
function back(anchor: string, msg: { ok?: string; error?: string }): never {
  const page = sectionOf(anchor);
  redirect(`/admin/site-pages?${new URLSearchParams({ ...(page ? { page } : {}), ...msg })}${anchor ? `#${anchor}` : ""}`);
}

function bannerProblem(b: Banner) {
  return (
    (!b.title && "Enter the main heading (H1).") ||
    (b.title.length > bannerLimits.title && `The main heading is ${b.title.length} characters; keep it under ${bannerLimits.title} so it fits on two lines.`) ||
    (b.sub.length > bannerLimits.sub && `The intro under the heading is ${b.sub.length} characters; keep it under ${bannerLimits.sub}.`) ||
    (b.image && !isImageRef(b.image) && "The background photo must be a path like /images/visa.jpg or a full https:// link to an image.") ||
    (b.alt.length > bannerLimits.alt && `The photo description should be short, under ${bannerLimits.alt} characters.`) ||
    null
  );
}

export async function saveBanner(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key") as BannerKey;
  const page = bannerPages.find((p) => p.key === key);
  if (!page) back("", { error: "Unknown page." });
  const b: Banner = { title: str(fd, "title"), sub: str(fd, "sub"), image: str(fd, "image"), alt: str(fd, "alt") };
  const problem = bannerProblem(b);
  if (problem) back(`banner-${key}`, { error: `${page!.label}: ${problem}` });

  try {
    await saveBanners({ ...(await getBanners({ fresh: true })), [key]: b });
  } catch (e) {
    back(`banner-${key}`, { error: (e as Error).message });
  }
  updateTag(bannersTag);
  revalidatePath("/", "layout");
  back(`banner-${key}`, { ok: `${page!.label} banner saved. The website shows it now.` });
}

/** One service's FAQ list. Rows with both boxes empty are dropped. */
export async function saveFaqs(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key") as FaqKey;
  const group = faqGroups.find((g) => g.key === key);
  const fail = (error: string): never => back(`faq-${key}`, { error });
  if (!group) fail("Unknown FAQ list.");
  const items: FaqItem[] = [];
  const rows = Math.min(Number(str(fd, "rows")) || 0, 100);
  for (let i = 0; i < rows; i++) {
    const q = str(fd, `q_${i}`);
    const a = str(fd, `a_${i}`);
    if (!q && !a) continue;
    if (!q || !a) fail(`${group!.label}: question ${items.length + 1} needs both a question and an answer.`);
    if (q.length > 200 || a.length > 1000) fail(`${group!.label}: keep questions under 200 and answers under 1,000 characters.`);
    items.push({ q, a });
  }
  try {
    await saveFaqLists({ ...(await getFaqLists({ fresh: true })), [key]: items });
  } catch (e) {
    fail((e as Error).message);
  }
  updateTag(faqsTag);
  revalidatePath("/", "layout");
  back(`faq-${key}`, { ok: `${group!.label} FAQs saved (${items.length}). The website shows them now.` });
}

/* ---------- Site pages ---------- */

async function storePages(next: SitePages, anchor: string, ok: string) {
  const fail = (error: string): never => back(anchor, { error });
  try {
    await saveSitePages(next);
  } catch (e) {
    fail((e as Error).message);
  }
  updateTag(sitePagesTag);
  revalidatePath("/", "layout");
  back(anchor, { ok });
}

export async function saveAboutPage(fd: FormData) {
  await requireAdmin();
  const fail = (error: string): never => back("page-about", { error });
  const story = str(fd, "story");
  if (!story) fail("About us: enter the Who we are text.");
  const directors = str(fd, "directors").split("\n").map((x) => x.trim()).filter(Boolean);
  const photos: SitePages["about"]["photos"] = [];
  for (let i = 0; i < Math.min(Number(str(fd, "photos")) || 0, 10); i++) {
    const src = str(fd, `photo_${i}`);
    const alt = str(fd, `alt_${i}`);
    if (!src) continue;
    if (!isImageRef(src)) fail(`About us: photo ${i + 1} must be a path like /images/office.jpg or a full https:// link.`);
    if (!alt) fail(`About us: describe photo ${i + 1} (alt text).`);
    photos.push({ src, alt });
  }
  const pages = await getSitePages({ fresh: true });
  await storePages({ ...pages, about: { story, directors, photos } }, "page-about", "About us saved. The website shows it now.");
}

export async function saveContactPage(fd: FormData) {
  await requireAdmin();
  const heading = str(fd, "heading");
  const replyPromise = str(fd, "replyPromise");
  if (!heading || !replyPromise) back("page-contact", { error: "Contact: enter the heading and the reply promise." });
  const pages = await getSitePages({ fresh: true });
  await storePages({ ...pages, contact: { heading, replyPromise } }, "page-contact", "Contact page saved. The website shows it now.");
}

export async function savePolicy(fd: FormData) {
  await requireAdmin();
  const slug = str(fd, "slug");
  const anchor = `page-${slug}`;
  const fail = (error: string): never => back(anchor, { error });
  if (!policyBySlug(slug)) fail("Unknown policy.");
  const title = str(fd, "title");
  const seoTitle = str(fd, "seoTitle");
  const description = str(fd, "description");
  const body = str(fd, "body").replace(/\r\n/g, "\n");
  if (!title || !body) fail("Enter the page heading and the text.");
  if (title.length > bannerLimits.title) fail(`${title}: the page heading is ${title.length} characters; keep it under ${bannerLimits.title}.`);
  // With no SEO title, Google gets the heading, so the heading then has to fit as a title too.
  const googleTitle = seoTitle || title;
  if (googleTitle.length > seoLimits.title)
    fail(
      seoTitle
        ? `${title}: SEO title is ${seoTitle.length} characters; keep it to ${seoLimits.title} or fewer.`
        : `${title}: the heading is also the SEO title and is ${title.length} characters; keep it to ${seoLimits.title} or fewer, or enter a shorter SEO title.`,
    );
  if (description.length < seoLimits.descriptionMin || description.length > seoLimits.descriptionMax)
    fail(`${title}: SEO description is ${description.length} characters; keep it between ${seoLimits.descriptionMin} and ${seoLimits.descriptionMax}.`);

  const pages = await getSitePages({ fresh: true });
  const old = pages.policies[slug];
  // "Last updated" moves only when what readers see changes (title or text), not for a description tweak.
  const changed = old.title !== title || old.body !== body;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
  const updated = changed ? today : old.updated;
  await storePages(
    { ...pages, policies: { ...pages.policies, [slug]: { title, seoTitle, description, body, updated } } },
    anchor,
    `${title} saved${changed ? `; Last updated is now ${today}` : ""}. The website shows it now.`,
  );
}

/* ---------- Page Content (one page at a time, as on EasyTrip) ---------- */

type SaveResult = { ok: true; content: PageContent; message: string } | { ok: false; error: string };

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const txt = (v: unknown) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim() : "");

/** Checks the sections as sent by the editor; returns the first problem in words, or null. */
function sectionsProblem(raw: unknown[], sources: readonly AutoSource[]): string | null {
  if (raw.length > guideLimits.blocks) return `A page can have up to ${guideLimits.blocks} sections.`;
  for (const [i, value] of raw.entries()) {
    const b = obj(value);
    const label = `Section ${i + 1}${txt(b.title) ? ` (${txt(b.title)})` : ""}`;
    if (txt(b.title).length > guideLimits.title) return `${label}: keep the heading under ${guideLimits.title} characters.`;
    if (txt(b.text).length > guideLimits.text) return `${label}: the text is ${txt(b.text).length} characters; keep it under ${guideLimits.text}.`;
    if (b.type === "auto" && !sources.includes(b.source as AutoSource)) return `${label}: unknown automatic list.`;
    const items = Array.isArray(b.items) ? b.items : [];
    if (items.length > guideLimits.items) return `${label}: up to ${guideLimits.items} items.`;
    for (const [j, it] of items.entries()) {
      if (b.type === "cards") {
        const c = obj(it);
        const [title, text, image, alt] = [txt(c.title), txt(c.text), txt(c.image), txt(c.alt)];
        if (!title && !text && !image) continue;
        if (!title && !text) return `${label}: card ${j + 1} has a photo but no title or text.`;
        if (image && !isImageRef(image)) return `${label}: card ${j + 1}'s photo must be a path like /images/dubai.jpg or a full https:// link.`;
        if (image && !alt) return `${label}: describe the photo of card ${j + 1}.`;
        if (text.length > guideLimits.itemText) return `${label}: card ${j + 1}'s text is ${text.length} characters; keep it under ${guideLimits.itemText}.`;
      } else if (b.type === "links") {
        const l = obj(it);
        const [title, href, text] = [txt(l.title), txt(l.href), txt(l.text)];
        if (!title && !href && !text) continue;
        if (!title || !href) return `${label}: link ${j + 1} needs both a link text and an address.`;
        if (!isAllowedHref(href)) return `${label}: link ${j + 1}'s address must start with / (a page on this site), # (a section) or https://.`;
      } else if (b.type === "checklist" && txt(it).length > guideLimits.itemText) {
        return `${label}: item ${j + 1} is too long; keep it under ${guideLimits.itemText} characters.`;
      }
    }
  }
  return null;
}

/** Removes one page from a stored settings row, so the page falls back to its defaults. */
async function forget(row: string, key: string) {
  const saved = { ...((await readSetting<Record<string, unknown>>(row, { fresh: true })) ?? {}) };
  if (!(key in saved)) return;
  delete saved[key];
  await writeSetting(row, saved);
}

/**
 * Saves one page of Admin → Page Content: the top of the page (banner), its sections and its FAQs.
 * input null = reset the page to the default content.
 */
export async function savePageContent(key: string, input: unknown): Promise<SaveResult> {
  await requireAdmin();
  if (!isContentKey(key)) return { ok: false, error: "Unknown page." };
  const page = contentPage(key);
  const guideKey = guideKeyOf(key);

  try {
    if (input === null) {
      await forget("page_banners", key);
      if (guideKey) await forget("page_guides", guideKey);
      if (page.faqs) await forget("service_faqs", page.faqs);
    } else {
      const v = obj(input);
      const bv = obj(v.banner);
      const banner: Banner = { title: txt(bv.title), sub: txt(bv.sub), image: txt(bv.image), alt: txt(bv.alt) };
      const bp = bannerProblem(banner);
      if (bp) return { ok: false, error: `Top of the page: ${bp}` };

      let guide = null;
      if (guideKey) {
        const raw = Array.isArray(obj(v.guide).blocks) ? (obj(v.guide).blocks as unknown[]) : [];
        const sources = guidePages.find((p) => p.key === guideKey)!.auto as readonly AutoSource[];
        const sp = sectionsProblem(raw, sources);
        if (sp) return { ok: false, error: sp };
        guide = normalizeGuide(guideKey, { blocks: raw }, defaultGuides[guideKey]);
        // A new section's id (its anchor, /page#id) comes from its first heading; after that the id stays.
        const ids = new Set(guide.blocks.map((b) => b.id));
        guide.blocks = guide.blocks.map((b: GuideBlock) => {
          if (!/^(text|cards|checklist|links)(-\d+)?$/.test(b.id) || !b.title) return b;
          const want = slugId(b.title);
          if (!want || ids.has(want)) return b;
          ids.delete(b.id);
          ids.add(want);
          return { ...b, id: want };
        });
      }

      const faqs: FaqItem[] = [];
      if (page.faqs) {
        const raw = Array.isArray(v.faqs) ? v.faqs.slice(0, faqLimits.items) : [];
        for (const f of raw) {
          const q = txt(obj(f).q);
          const a = txt(obj(f).a);
          if (!q && !a) continue;
          if (!q || !a) return { ok: false, error: `FAQs: question ${faqs.length + 1} needs both a question and an answer.` };
          if (q.length > faqLimits.q || a.length > faqLimits.a) return { ok: false, error: `FAQs: keep questions under ${faqLimits.q} and answers under ${faqLimits.a} characters.` };
          faqs.push({ q, a });
        }
      }

      await saveBanners({ ...(await getBanners({ fresh: true })), [key]: banner });
      if (guideKey && guide) {
        const saved = (await readSetting<Record<string, unknown>>("page_guides", { fresh: true })) ?? {};
        await writeSetting("page_guides", { ...saved, [guideKey]: guide });
      }
      if (page.faqs) await saveFaqLists({ ...(await getFaqLists({ fresh: true })), [page.faqs]: faqs });
    }
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }

  updateTag(bannersTag);
  updateTag(pageGuidesTag);
  updateTag(faqsTag);
  revalidatePath("/", "layout");
  const content = (await getPageContents({ fresh: true }))[key];
  return {
    ok: true,
    content,
    message: input === null ? `${page.label} is back to the default content.` : `${page.label} saved. The website shows it now.`,
  };
}
