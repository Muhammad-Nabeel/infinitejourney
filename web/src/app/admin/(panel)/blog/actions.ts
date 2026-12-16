"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-session";
import { blogStatuses, blogTag, deletePost, getPostById, insertPost, listAllPosts, updatePost, type BlogPost, type BlogStatus, type PostWrite } from "@/lib/blog";
import { cleanForStorage, isBlank } from "@/lib/blog-html";
import { isBlogCategory } from "@/lib/blog-categories";
import { blogLimits, parseTags, slugPattern, todayPk } from "@/lib/blog-rules";
import { seoLimits } from "@/lib/seo-copy";
import { isImageRef } from "@/lib/image-ref";

/*
 * Admin → Blog, as on EasyTrip (travel-app/src/app/admin/blog + api/blog), with server actions instead of an API.
 * Drafts can be saved half-written; publishing checks everything a live page needs. Dates:
 *   published_on  set when a post is first published (or the date given then); a post that has one has been live,
 *                 so its address (slug) is locked: changing it would break links and lose its Google ranking.
 *   revised_on    "Updated": set when the title or text of a post that has been live changes, unless the edit is
 *                 marked as a minor fix (Google asks that the date only move for real changes).
 */

export type BlogResult = { ok: true; id: string; message: string; posts: BlogPost[] } | { ok: false; error: string };

const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const line = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const para = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const tooLong = (what: string, n: number, max: number) => `${what} is ${n} characters; keep it to ${max} or fewer.`;

function check(v: Record<string, unknown>, existing: BlogPost | null): { value: PostWrite } | { error: string } {
  const status: BlogStatus = blogStatuses.includes(v.status as BlogStatus) ? (v.status as BlogStatus) : "draft";
  const title = line(v.title, 1000);
  const slug = line(v.slug, 1000).toLowerCase();
  const excerpt = line(v.excerpt, 2000);
  const content = cleanForStorage(para(v.content, blogLimits.content + 1));
  const cover_image = line(v.cover_image, 500);
  const cover_alt = line(v.cover_alt, 1000);
  const author = line(v.author, 1000);
  const author_bio = line(v.author_bio, 5000);
  const seo_title = line(v.seo_title, 1000);
  const seo_description = line(v.seo_description, 2000);
  const tags = parseTags(Array.isArray(v.tags) ? v.tags.map(String) : typeof v.tags === "string" ? v.tags : []);
  const sort_order = Math.max(0, Math.min(9999, Math.trunc(Number(v.sort_order) || 0)));
  const wanted = line(v.published_on, 10);
  const today = todayPk();
  const { descriptionMin: min, descriptionMax: max } = seoLimits;

  const problem =
    (!title && "Enter a title.") ||
    (title.length > blogLimits.title && tooLong("The title", title.length, blogLimits.title)) ||
    (!slugPattern.test(slug) && "The address may only use lowercase letters, numbers and single hyphens, e.g. umrah-packing-list.") ||
    (slug.length > blogLimits.slug && tooLong("The address", slug.length, blogLimits.slug)) ||
    (existing?.published_on &&
      slug !== existing.slug &&
      `This post has been live at /blog/${existing.slug}, so its address can't change: links to it and its Google ranking would break.`) ||
    (excerpt.length > blogLimits.excerpt && tooLong("The summary", excerpt.length, blogLimits.excerpt)) ||
    (content.length > blogLimits.content && "The text is too long for one post. Split it into two posts.") ||
    (cover_image && !isImageRef(cover_image) && "Cover image: choose one from the library, or enter a path like /images/umrah.jpg or a full https:// link.") ||
    (cover_alt.length > blogLimits.coverAlt && tooLong("The image description", cover_alt.length, blogLimits.coverAlt)) ||
    (author.length > blogLimits.author && tooLong("The author name", author.length, blogLimits.author)) ||
    (author_bio.length > blogLimits.authorBio && tooLong("The author bio", author_bio.length, blogLimits.authorBio)) ||
    (!isBlogCategory(v.category) && "Choose a topic.") ||
    (seo_title.length > seoLimits.title && tooLong("The SEO title", seo_title.length, seoLimits.title)) ||
    (seo_description && (seo_description.length < min || seo_description.length > max) && `The SEO description is ${seo_description.length} characters; keep it between ${min} and ${max}.`) ||
    (wanted && (!/^\d{4}-\d{2}-\d{2}$/.test(wanted) || Number.isNaN(Date.parse(wanted))) && "Choose the publish date with the date picker.") ||
    (wanted > today && "The publish date can't be in the future. Keep the post as a draft and publish it on the day.") ||
    null;
  if (problem) return { error: problem };

  // Publishing: everything the page, its cards and Google need.
  if (status === "published") {
    const publishProblem =
      (!excerpt && "Write a summary: it shows on the blog cards and, unless you write an SEO description, in Google.") ||
      (isBlank(content) && "The post has no text yet.") ||
      (!cover_image && "Choose a cover image: it shows on the cards, at the top of the post and when the post is shared.") ||
      (!seo_title && title.length > seoLimits.title && `The title is ${title.length} characters and Google shows about ${seoLimits.title}. Write a shorter SEO title under Search.`) ||
      (!seo_description &&
        (excerpt.length < min || excerpt.length > max) &&
        `The summary is ${excerpt.length} characters; as Google's description it should be ${min}–${max}. Adjust it, or write an SEO description under Search.`) ||
      null;
    if (publishProblem) return { error: `Not published: ${publishProblem[0].toLowerCase()}${publishProblem.slice(1)}` };
  }

  // Only publishing sets the first date, so a post with published_on has been live (see the address lock above).
  const published_on = status === "published" ? wanted || existing?.published_on || today : (existing?.published_on ?? null);
  const textChanged = existing !== null && (existing.title !== title || cleanForStorage(existing.content) !== content);
  const revised_on =
    existing?.published_on && published_on && textChanged && v.minor !== true && today > published_on ? today : (existing?.revised_on ?? null);

  return {
    value: {
      slug,
      title,
      excerpt,
      content,
      cover_image,
      cover_alt,
      author,
      author_bio,
      category: v.category as string,
      tags,
      status,
      published_on,
      revised_on,
      sort_order,
      seo_title,
      seo_description,
    },
  };
}

/** Every page that shows posts (blog pages, homepage strip, sitemap) reads them with blogTag. */
async function done(post: BlogPost, message: string): Promise<BlogResult> {
  updateTag(blogTag);
  revalidatePath("/", "layout");
  return { ok: true, id: post.id, message, posts: await listAllPosts() };
}

const savedMessage = (p: BlogPost) =>
  p.status === "published"
    ? `Saved and published: live at /blog/${p.slug}.`
    : p.status === "archived"
      ? "Saved and archived: hidden from the website."
      : "Saved as a draft. Visitors can't see it until it is published.";

/** Creates (no id) or updates a post from the editor. */
export async function saveBlogPost(input: unknown): Promise<BlogResult> {
  await requireAdmin();
  const v = obj(input);
  const id = typeof v.id === "string" && v.id ? v.id : null;
  try {
    const existing = id ? await getPostById(id) : null;
    if (id && !existing) return { ok: false, error: "This post no longer exists; it may have been deleted in another tab." };
    const checked = check(v, existing);
    if ("error" in checked) return { ok: false, error: checked.error };
    const saved = existing ? await updatePost(existing.id, checked.value) : await insertPost(checked.value);
    if (!saved) return { ok: false, error: "The post could not be saved. Reload the page and try again." };
    return await done(saved, savedMessage(saved));
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Publish, unpublish (back to draft) or archive from the list, with the same checks as the editor. */
export async function setBlogPostStatus(id: string, status: BlogStatus): Promise<BlogResult> {
  await requireAdmin();
  try {
    const existing = await getPostById(id);
    if (!existing) return { ok: false, error: "This post no longer exists; it may have been deleted in another tab." };
    // The text is unchanged, so this never moves the "Updated" date.
    const checked = check({ ...existing, status, published_on: "", minor: true }, existing);
    if ("error" in checked) return { ok: false, error: `${existing.title}: ${checked.error}` };
    const saved = await updatePost(id, checked.value);
    if (!saved) return { ok: false, error: "The post could not be saved. Reload the page and try again." };
    return await done(saved, status === "published" ? `Published: live at /blog/${saved.slug}.` : status === "archived" ? `Archived "${saved.title}".` : `Unpublished "${saved.title}": it is a draft again.`);
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function deleteBlogPost(id: string): Promise<BlogResult> {
  await requireAdmin();
  try {
    const existing = await getPostById(id);
    if (!existing) return { ok: false, error: "This post no longer exists; it may have been deleted in another tab." };
    await deletePost(id);
    return await done(existing, `Deleted "${existing.title}".`);
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
