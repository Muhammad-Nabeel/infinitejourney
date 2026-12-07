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

const str = (fd: FormData, k: string) => `${fd.get(k) ?? ""}`.trim();

function back(key: string, msg: { ok?: string; error?: string }, tab = "banners", anchor = `banner-${key}`): never {
  redirect(`/admin/page-content?${new URLSearchParams({ tab, ...msg })}#${anchor}`);
}

export async function saveBanner(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key") as BannerKey;
  const page = bannerPages.find((p) => p.key === key);
  if (!page) back("", { error: "Unknown page." });
  const b: Banner = { title: str(fd, "title"), sub: str(fd, "sub"), image: str(fd, "image"), alt: str(fd, "alt") };

  const problem =
    (!b.title && "Enter a title. It is the page's main heading (H1).") ||
    (b.title.length > 90 && `Title is ${b.title.length} characters; keep it under 90 so it fits on two lines.`) ||
    (b.sub.length > 300 && `Subtitle is ${b.sub.length} characters; keep it under 300.`) ||
    (b.image && !isImageRef(b.image) && "Image must be a path like /images/visa.jpg or a full https:// link to an image.") ||
    (b.alt.length > 150 && "Alt text should be a short description, under 150 characters.");
  if (problem) back(key, { error: `${page.label}: ${problem}` });

  try {
    await saveBanners({ ...(await getBanners({ fresh: true })), [key]: b });
  } catch (e) {
    back(key, { error: (e as Error).message });
  }
  updateTag(bannersTag);
  revalidatePath("/", "layout");
  back(key, { ok: `${page.label} banner saved. The website shows it now.` });
}

/** One service's FAQ list. Rows with both boxes empty are dropped. */
export async function saveFaqs(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key") as FaqKey;
  const group = faqGroups.find((g) => g.key === key);
  const fail = (error: string): never => back(key, { error }, "faqs", `faq-${key}`);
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
  back(key, { ok: `${group!.label} FAQs saved (${items.length}). The website shows them now.` }, "faqs", `faq-${key}`);
}

/* ---------- Site pages ---------- */

async function storePages(next: SitePages, anchor: string, ok: string) {
  const fail = (error: string): never => back("", { error }, "pages", anchor);
  try {
    await saveSitePages(next);
  } catch (e) {
    fail((e as Error).message);
  }
  updateTag(sitePagesTag);
  revalidatePath("/", "layout");
  back("", { ok }, "pages", anchor);
}

export async function saveAboutPage(fd: FormData) {
  await requireAdmin();
  const fail = (error: string): never => back("", { error }, "pages", "page-about");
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
  if (!heading || !replyPromise) back("", { error: "Contact: enter the heading and the reply promise." }, "pages", "page-contact");
  const pages = await getSitePages({ fresh: true });
  await storePages({ ...pages, contact: { heading, replyPromise } }, "page-contact", "Contact page saved. The website shows it now.");
}

export async function savePolicy(fd: FormData) {
  await requireAdmin();
  const slug = str(fd, "slug");
  const anchor = `page-${slug}`;
  const fail = (error: string): never => back("", { error }, "pages", anchor);
  if (!policyBySlug(slug)) fail("Unknown policy.");
  const title = str(fd, "title");
  const description = str(fd, "description");
  const body = str(fd, "body").replace(/\r\n/g, "\n");
  if (!title || !body) fail("Enter the title and the text.");
  if (title.length > seoLimits.title) fail(`${title}: title is ${title.length} characters; keep it to ${seoLimits.title} or fewer.`);
  if (description.length < seoLimits.descriptionMin || description.length > seoLimits.descriptionMax)
    fail(`${title}: description is ${description.length} characters; keep it between ${seoLimits.descriptionMin} and ${seoLimits.descriptionMax}.`);

  const pages = await getSitePages({ fresh: true });
  const old = pages.policies[slug];
  // "Last updated" moves only when what readers see changes (title or text), not for a description tweak.
  const changed = old.title !== title || old.body !== body;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
  const updated = changed ? today : old.updated;
  await storePages(
    { ...pages, policies: { ...pages.policies, [slug]: { title, description, body, updated } } },
    anchor,
    `${title} saved${changed ? `; Last updated is now ${today}` : ""}. The website shows it now.`,
  );
}
