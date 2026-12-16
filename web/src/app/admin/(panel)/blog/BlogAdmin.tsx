"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Archive, ArrowLeft, ExternalLink, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { BlogPost, BlogStatus } from "@/lib/blog";
import { blogCategories, blogCategoryKeys, categoryLabel } from "@/lib/blog-categories";
import { blogLimits, parseTags, slugify, todayPk } from "@/lib/blog-rules";
import { seoLimits } from "@/lib/seo-copy";
import { site } from "@/lib/site";
import { MediaUrlInput } from "../media/MediaPicker";
import { inputCls } from "../settings/ui";
import { deleteBlogPost, saveBlogPost, setBlogPostStatus, type BlogResult } from "./actions";

/*
 * Admin → Blog, laid out like EasyTrip's (travel-app/src/app/admin/blog/page.tsx): the list of posts with
 * publish / unpublish / delete, and an editor for one post. Save sends the whole post; the server checks it
 * (actions.ts) and returns the updated list.
 */

type Draft = {
  id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  cover_alt: string;
  category: string;
  /** Comma-separated. */
  tags: string;
  author: string;
  author_bio: string;
  sort_order: string;
  seo_title: string;
  seo_description: string;
  status: BlogStatus;
  published_on: string;
  /** A typo fix: keep the "Updated" date. */
  minor: boolean;
};

const emptyDraft: Draft = {
  id: null,
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover_image: "",
  cover_alt: "",
  category: "tips",
  tags: "",
  author: "",
  author_bio: "",
  sort_order: "0",
  seo_title: "",
  seo_description: "",
  status: "draft",
  published_on: "",
  minor: false,
};

const toDraft = (p: BlogPost): Draft => ({
  id: p.id,
  title: p.title,
  slug: p.slug,
  excerpt: p.excerpt,
  content: p.content,
  cover_image: p.cover_image,
  cover_alt: p.cover_alt,
  category: p.category,
  tags: p.tags.join(", "),
  author: p.author,
  author_bio: p.author_bio,
  sort_order: String(p.sort_order),
  seo_title: p.seo_title,
  seo_description: p.seo_description,
  status: p.status,
  published_on: p.published_on ?? "",
  minor: false,
});

type Editing = { draft: Draft; saved: Draft; post: BlogPost | null; slugTouched: boolean };

const statusLabel: Record<BlogStatus, string> = { draft: "Draft", published: "Published", archived: "Archived" };
const statusCls: Record<BlogStatus, string> = {
  draft: "bg-slate-100 text-slate-700",
  published: "bg-green-100 text-green-800",
  archived: "bg-amber-100 text-amber-800",
};

const day = (iso: string | null) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";

const cardCls = "rounded-2xl bg-white p-5 ring-1 ring-slate-200";
const headCls = "text-sm font-semibold uppercase tracking-[0.15em] text-brand-dark";
const labelCls = "text-xs font-semibold text-slate-600";
const iconBtn = "inline-flex size-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-40";

function Count({ n, max, min }: { n: number; max: number; min?: number }) {
  const ok = n <= max && (min === undefined || n === 0 || n >= min);
  return (
    <span className={`text-xs ${ok ? "text-slate-500" : "font-semibold text-red-700"}`}>
      {n} / {min !== undefined ? `${min}–` : ""}
      {max}
    </span>
  );
}

function Field({ label, count, hint, children, wide }: { label: string; count?: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className={`flex items-center justify-between gap-2 ${labelCls}`}>
        <span>{label}</span>
        {count}
      </span>
      {children}
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export function BlogAdmin({ initial, configured }: { initial: BlogPost[]; configured: boolean }) {
  const [posts, setPosts] = useState(initial);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [filter, setFilter] = useState<BlogStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, startBusy] = useTransition();

  const dirty = editing ? JSON.stringify(editing.draft) !== JSON.stringify(editing.saved) : false;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => (filter === "all" || p.status === filter) && (!q || p.title.toLowerCase().includes(q) || p.slug.includes(q)));
  }, [posts, filter, query]);

  const flash = (ok: string, err = "") => {
    setMessage(ok);
    setError(err);
  };

  /** Applies a save result; `stay` keeps the saved post open in the editor. */
  function apply(res: BlogResult, stay: boolean) {
    if (!res.ok) return flash("", res.error);
    setPosts(res.posts);
    flash(res.message);
    const post = res.posts.find((p) => p.id === res.id);
    if (stay && post) setEditing({ draft: toDraft(post), saved: toDraft(post), post, slugTouched: true });
  }

  const run = (task: () => Promise<BlogResult>, stay = false) =>
    startBusy(async () => {
      const res = await task().catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : "Something went wrong. Try again." }));
      apply(res, stay);
    });

  function open(post: BlogPost | null) {
    const draft = post ? toDraft(post) : emptyDraft;
    setEditing({ draft, saved: draft, post, slugTouched: Boolean(post) });
    flash("");
    window.scrollTo({ top: 0 });
  }

  function close() {
    if (dirty && !confirm("Leave without saving? Your changes to this post will be lost.")) return;
    setEditing(null);
    flash("");
  }

  function changeStatus(p: BlogPost, status: BlogStatus) {
    if (p.status === "published" && !confirm(`Take "${p.title}" off the website? Its page will show "not found" until it is published again.`)) return;
    run(() => setBlogPostStatus(p.id, status));
  }

  function remove(p: BlogPost) {
    const live = p.published_on ? ` Its address /blog/${p.slug} will show "not found". Archive keeps the text instead.` : "";
    if (!confirm(`Delete "${p.title}"? This can't be undone.${live}`)) return;
    run(() => deleteBlogPost(p.id));
  }

  const banner =
    message || error ? (
      <p role="status" className={`rounded-lg px-4 py-3 text-sm ${error ? "bg-red-50 text-red-800" : "bg-green-50 text-green-800"}`}>
        {error || message}
      </p>
    ) : null;

  if (editing) {
    return (
      <Editor
        editing={editing}
        setEditing={setEditing}
        busy={busy}
        configured={configured}
        dirty={dirty}
        banner={banner}
        onClose={close}
        onSave={(d) => run(() => saveBlogPost({ ...d, tags: parseTags(d.tags), sort_order: Number(d.sort_order) || 0 }), true)}
      />
    );
  }

  const count = (s: BlogStatus | "all") => (s === "all" ? posts.length : posts.filter((p) => p.status === s).length);

  return (
    <div className="space-y-4">
      {banner}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "published", "draft", "archived"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${filter === s ? "bg-navy-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}
            >
              {s === "all" ? "All" : statusLabel[s]} ({count(s)})
            </button>
          ))}
        </div>
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title or address" className={`${inputCls} pl-9`} />
        </div>
        <button
          type="button"
          onClick={() => open(null)}
          disabled={!configured}
          className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
        >
          <Plus className="size-4" /> New post
        </button>
      </div>

      {!posts.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-600">
          No posts yet.{" "}
          {configured ? (
            <button type="button" onClick={() => open(null)} className="font-semibold text-brand-dark hover:underline">
              Write the first one.
            </button>
          ) : null}
        </div>
      ) : !shown.length ? (
        <p className="rounded-xl bg-white px-6 py-8 text-center text-sm text-slate-600 ring-1 ring-slate-200">No posts match.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((p) => (
            <li key={p.id} className="flex flex-wrap items-start gap-4 rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:flex-nowrap">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of any path or URL */}
                {p.cover_image ? <img src={p.cover_image} alt="" loading="lazy" className="size-full object-cover" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${statusCls[p.status]}`}>{statusLabel[p.status]}</span>
                  <span>{categoryLabel(p.category)}</span>
                  {p.published_on ? <span>Published {day(p.published_on)}</span> : null}
                  {p.revised_on && p.published_on && p.revised_on > p.published_on ? <span>Updated {day(p.revised_on)}</span> : null}
                </div>
                <button type="button" onClick={() => open(p)} className="mt-1 block text-left font-semibold text-navy-900 hover:text-brand-dark">
                  {p.title}
                </button>
                <p className="truncate text-xs text-slate-500">/blog/{p.slug}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {p.status === "published" ? (
                  <a href={`/blog/${p.slug}`} target="_blank" rel="noopener" title="View on the website" aria-label={`View ${p.title} on the website`} className={iconBtn}>
                    <ExternalLink className="size-4" />
                  </a>
                ) : null}
                <button type="button" onClick={() => open(p)} title="Edit" aria-label={`Edit ${p.title}`} className={iconBtn}>
                  <Pencil className="size-4" />
                </button>
                {p.status === "published" ? (
                  <button type="button" disabled={busy} onClick={() => changeStatus(p, "draft")} title="Unpublish (back to draft)" aria-label={`Unpublish ${p.title}`} className={iconBtn}>
                    <EyeOff className="size-4" />
                  </button>
                ) : (
                  <button type="button" disabled={busy} onClick={() => changeStatus(p, "published")} title="Publish" aria-label={`Publish ${p.title}`} className={iconBtn}>
                    <Eye className="size-4" />
                  </button>
                )}
                {p.status !== "archived" ? (
                  <button type="button" disabled={busy} onClick={() => changeStatus(p, "archived")} title="Archive (hide, keep the text)" aria-label={`Archive ${p.title}`} className={iconBtn}>
                    <Archive className="size-4" />
                  </button>
                ) : null}
                <button type="button" disabled={busy} onClick={() => remove(p)} title="Delete" aria-label={`Delete ${p.title}`} className={`${iconBtn} hover:bg-red-50 hover:text-red-700`}>
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Editor({
  editing,
  setEditing,
  busy,
  configured,
  dirty,
  banner,
  onClose,
  onSave,
}: {
  editing: Editing;
  setEditing: React.Dispatch<React.SetStateAction<Editing | null>>;
  busy: boolean;
  configured: boolean;
  dirty: boolean;
  banner: React.ReactNode;
  onClose: () => void;
  onSave: (d: Draft) => void;
}) {
  const { draft: d, post, slugTouched } = editing;
  const live = Boolean(post?.published_on); // has been published: the address is locked
  const set = (patch: Partial<Draft>) => setEditing((e) => (e ? { ...e, draft: { ...e.draft, ...patch } } : e));
  const setTitle = (title: string) => set(slugTouched || live ? { title } : { title, slug: slugify(title) });

  // What Google shows, as the post page builds it.
  const searchTitle = d.seo_title.trim() || d.title.trim();
  const branded = `${searchTitle} | ${site.name}`;
  const shownTitle = branded.length <= seoLimits.title ? branded : searchTitle;
  const searchDescription = d.seo_description.trim() || d.excerpt.trim();
  const tags = parseTags(d.tags);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(d);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:underline">
          <ArrowLeft className="size-4" /> All posts
        </button>
        <div className="flex items-center gap-3 text-sm">
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusCls[post?.status ?? "draft"]}`}>{post ? statusLabel[post.status] : "New post"}</span>
          {post?.status === "published" ? (
            <a href={`/blog/${post.slug}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-brand-dark hover:underline">
              View on the website <ExternalLink className="size-3.5" />
            </a>
          ) : null}
        </div>
      </div>
      {banner}

      <section className={cardCls}>
        <p className={headCls}>Post</p>
        <div className="mt-4 grid gap-4">
          <Field label="Title (the H1)" count={<Count n={d.title.trim().length} max={blogLimits.title} />}>
            <input value={d.title} onChange={(e) => setTitle(e.target.value)} placeholder="How to Book Umrah from Pakistan" className={inputCls} />
          </Field>
          <Field
            label="Address"
            hint={
              live
                ? "This post has been live, so its address is fixed: changing it would break links and lose its Google ranking."
                : "Made from the title until you edit it. Lowercase words and hyphens; it can't change once the post has been published."
            }
          >
            <div className="flex items-stretch overflow-hidden rounded-lg border border-slate-300 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
              <span className="flex items-center bg-slate-50 px-3 text-sm text-slate-500">/blog/</span>
              <input
                value={d.slug}
                readOnly={live}
                onChange={(e) => setEditing((x) => (x ? { ...x, slugTouched: true, draft: { ...x.draft, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") } } : x))}
                placeholder="how-to-book-umrah-from-pakistan"
                className={`min-w-0 flex-1 px-3 py-2 font-mono text-sm text-navy-900 outline-none ${live ? "bg-slate-50 text-slate-500" : "bg-white"}`}
              />
            </div>
          </Field>
          <Field
            label="Summary"
            count={<Count n={d.excerpt.trim().length} max={d.seo_description.trim() ? blogLimits.excerpt : seoLimits.descriptionMax} min={d.seo_description.trim() ? undefined : seoLimits.descriptionMin} />}
            hint={`One or two sentences on the blog cards. Also Google's description unless you write an SEO description below, so aim for ${seoLimits.descriptionMin}–${seoLimits.descriptionMax} characters.`}
          >
            <textarea rows={3} value={d.excerpt} onChange={(e) => set({ excerpt: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Text" count={<span className="text-xs text-slate-500">{d.content.length.toLocaleString("en")} characters</span>}>
            <textarea rows={20} value={d.content} onChange={(e) => set({ content: e.target.value })} spellCheck className={`${inputCls} font-mono text-[13px] leading-relaxed`} />
          </Field>
          <details className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 ring-1 ring-slate-200">
            <summary className="cursor-pointer font-semibold text-navy-900">How to write the text</summary>
            <ul className="mt-2 list-disc space-y-1 ps-5">
              <li>
                <strong>Paste HTML</strong> (from Google Docs, WordPress or an HTML editor). Headings, paragraphs, lists, links, bold, quotes, tables and images
                (https:// only) are kept; scripts, styles and anything else are removed when you save.
              </li>
              <li>
                <strong>Or write plain text</strong>: <code>## Heading</code> on its own line, <code>- item</code> for a list, and a blank line between
                paragraphs.
              </li>
              <li>
                Start sections with H2 headings. The title above is the page&apos;s only H1, so an H1 in the text becomes an H2.
              </li>
              <li>
                Link to other pages by their address, e.g. <code>&lt;a href=&quot;/umrah-packages&quot;&gt;Umrah packages&lt;/a&gt;</code>. A link to a
                post that isn&apos;t published shows as plain text until that post is published.
              </li>
            </ul>
          </details>
        </div>
      </section>

      <section className={cardCls}>
        <p className={headCls}>Cover image</p>
        <div className="mt-4 grid gap-4">
          <MediaUrlInput value={d.cover_image} onChange={(url) => set({ cover_image: url })} folder="blog-media" placeholder="Choose from the library, or /images/… or https://…" ariaLabel="Cover image" />
          <Field label="Image description (alt text)" count={<Count n={d.cover_alt.trim().length} max={blogLimits.coverAlt} />} hint="What the photo shows, for screen readers and Google Images. Empty = the title.">
            <input value={d.cover_alt} onChange={(e) => set({ cover_alt: e.target.value })} placeholder={d.title} className={inputCls} />
          </Field>
        </div>
      </section>

      <section className={cardCls}>
        <p className={headCls}>Topic and author</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Topic" hint="The topic page this post is listed on.">
            <select value={d.category} onChange={(e) => set({ category: e.target.value })} className={inputCls}>
              {blogCategoryKeys.map((k) => (
                <option key={k} value={k}>
                  {blogCategories[k].label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tags" hint={`Comma-separated, e.g. umrah, makkah, documents (up to ${blogLimits.tags}). Used for related guides and the sidebar.`}>
            <input value={d.tags} onChange={(e) => set({ tags: e.target.value })} placeholder="umrah, makkah, documents" className={inputCls} />
          </Field>
          <Field label="Author" hint={`The adviser who wrote or checked it. Empty = "${site.name} team".`}>
            <input value={d.author} onChange={(e) => set({ author: e.target.value })} placeholder={`${site.name} team`} className={inputCls} />
          </Field>
          <Field label="Sort order" hint="Posts published on the same day: lower number first.">
            <input type="number" min={0} max={9999} value={d.sort_order} onChange={(e) => set({ sort_order: e.target.value })} className={inputCls} />
          </Field>
          <Field
            wide
            label="About the author"
            count={<Count n={d.author_bio.trim().length} max={blogLimits.authorBio} />}
            hint={`Who they are and why they know the topic, e.g. "Umrah adviser at ${site.name} since 2025, who has planned trips for over 100 families." Shown under the post and in its structured data. Empty hides the box.`}
          >
            <textarea rows={2} value={d.author_bio} onChange={(e) => set({ author_bio: e.target.value })} className={inputCls} />
          </Field>
        </div>
      </section>

      <section className={cardCls}>
        <p className={headCls}>Search (SEO)</p>
        <div className="mt-4 grid gap-4">
          <Field label={`SEO title (" | ${site.name}" is added when it fits)`} count={<Count n={searchTitle.length} max={seoLimits.title} />} hint="Empty = the title. Write one when the title is longer than Google shows.">
            <input value={d.seo_title} onChange={(e) => set({ seo_title: e.target.value })} placeholder={d.title} className={inputCls} />
          </Field>
          <Field label="SEO description" count={<Count n={searchDescription.length} min={seoLimits.descriptionMin} max={seoLimits.descriptionMax} />} hint="Empty = the summary.">
            <textarea rows={3} value={d.seo_description} onChange={(e) => set({ seo_description: e.target.value })} placeholder={d.excerpt} className={inputCls} />
          </Field>
          <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
            <p className="text-xs text-slate-500">Google preview</p>
            <p className="mt-1 truncate text-xs text-slate-600">
              {site.url.replace(/^https?:\/\//, "")} › blog › {d.slug || "…"}
            </p>
            <p className="truncate text-lg leading-snug text-[#1a0dab]">{shownTitle || "Title"}</p>
            <p className="line-clamp-2 text-sm text-slate-600">{searchDescription || "Summary"}</p>
          </div>
          {tags.length ? <p className="text-xs text-slate-500">Keywords in the structured data: {tags.join(", ")}</p> : null}
        </div>
      </section>

      <section className={cardCls}>
        <p className={headCls}>Publishing</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Status" hint="Draft and Archived posts are not on the website.">
            <select value={d.status} onChange={(e) => set({ status: e.target.value as BlogStatus })} className={inputCls}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
          {d.status === "published" ? (
            <Field label="Publish date" hint={live ? "Shown as Published. Change it only to correct it." : "Empty = today."}>
              <input type="date" max={todayPk()} value={d.published_on} onChange={(e) => set({ published_on: e.target.value })} className={inputCls} />
            </Field>
          ) : null}
          {live ? (
            <div className="space-y-2 text-sm sm:col-span-2">
              <p className="text-slate-600">
                Published {day(post!.published_on)}
                {post!.revised_on && post!.revised_on > post!.published_on! ? ` · Updated ${day(post!.revised_on)}` : ""}. Changing the title or text
                shows today as the Updated date (and tells Google the post changed).
              </p>
              <label className="flex items-start gap-3">
                <input type="checkbox" checked={d.minor} onChange={(e) => set({ minor: e.target.checked })} className="mt-0.5 size-4 rounded border-slate-300 accent-brand" />
                <span>
                  <span className="font-medium text-navy-900">Minor fix</span>
                  <span className="block text-xs text-slate-500">A typo or wording fix: keep the Updated date as it is.</span>
                </span>
              </label>
            </div>
          ) : null}
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-5">
        {dirty ? <span className="mr-auto text-xs font-semibold text-amber-700">Unsaved changes</span> : null}
        <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-navy-900 ring-1 ring-slate-300 hover:bg-white">
          Cancel
        </button>
        <button type="submit" disabled={busy || !configured} className="rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
          {busy ? "Saving…" : d.status === "published" ? (post?.status === "published" ? "Save changes" : "Save and publish") : "Save"}
        </button>
      </div>
    </form>
  );
}
