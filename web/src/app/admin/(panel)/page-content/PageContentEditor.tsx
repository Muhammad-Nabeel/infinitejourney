"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, Plus, RotateCcw, Trash2 } from "lucide-react";
import { addableTypes, autoSources, blockTypes, guideLimits, isAllowedHref, type GuideBlock, type GuideCard, type GuideLink } from "@/lib/page-guide-blocks";
import { bannerLimits, contentPages, type ContentKey, type PageContent } from "@/lib/page-content";
import type { FaqItem } from "@/lib/service-faqs";
import { savePageContent } from "./actions";
import { MediaUrlInput } from "../media/MediaPicker";

/*
 * Admin → Page Content, as on EasyTrip (travel-app/src/app/admin/page-content/page.tsx): pick a page on
 * the left, edit the top of the page, its sections and its FAQs, then save the page. Nothing is stored
 * until "Save page"; unsaved pages get a dot and leaving the tab warns.
 */

type Contents = Record<ContentKey, PageContent>;

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
const labelCls = "text-xs font-semibold text-slate-600";
const smallBtn =
  "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-50 disabled:opacity-40";
const iconBtn =
  "inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-30";
const cardCls = "rounded-2xl bg-white p-5 ring-1 ring-slate-200";
const headCls = "text-sm font-semibold uppercase tracking-[0.15em] text-brand-dark";

function move<T>(items: T[], index: number, by: -1 | 1): T[] {
  const to = index + by;
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}

/** New sections get "text-123…" ids; the server swaps that for one made from the first heading. */
function newBlock(type: (typeof addableTypes)[number]): GuideBlock {
  const base = { id: `${type}-${Date.now()}`, title: "", text: "", hidden: false };
  switch (type) {
    case "text":
      return { ...base, type };
    case "cards":
      return { ...base, type, columns: 3, items: [{ title: "", text: "", image: "", alt: "" }] };
    case "checklist":
      return { ...base, type, items: [""] };
    case "links":
      return { ...base, type, style: "cards", items: [{ title: "", text: "", href: "" }] };
  }
}

function Hint({ children }: { children: React.ReactNode }) {
  return <span className="text-xs text-slate-500">{children}</span>;
}

/* ---------- small list editors ---------- */

function RowControls({ index, count, onMove, onRemove }: { index: number; count: number; onMove: (by: -1 | 1) => void; onRemove: () => void }) {
  return (
    <div className="flex shrink-0 gap-1">
      <button type="button" className={iconBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up">
        <ArrowUp className="size-3.5" />
      </button>
      <button type="button" className={iconBtn} disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down">
        <ArrowDown className="size-3.5" />
      </button>
      <button type="button" className={`${iconBtn} hover:text-red-600`} onClick={onRemove} aria-label="Remove">
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}

function StringListEditor({ items, onChange, addLabel }: { items: string[]; onChange: (items: string[]) => void; addLabel: string }) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <textarea value={item} rows={2} maxLength={guideLimits.itemText} onChange={(e) => onChange(items.map((v, j) => (j === i ? e.target.value : v)))} className={inputCls} />
          <RowControls index={i} count={items.length} onMove={(by) => onChange(move(items, i, by))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
        </div>
      ))}
      <button type="button" className={smallBtn} disabled={items.length >= guideLimits.items} onClick={() => onChange([...items, ""])}>
        <Plus className="size-3.5" /> {addLabel}
      </button>
    </div>
  );
}

function CardListEditor({ items, onChange }: { items: GuideCard[]; onChange: (items: GuideCard[]) => void }) {
  const update = (i: number, patch: Partial<GuideCard>) => onChange(items.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  return (
    <div className="space-y-2">
      {items.map((c, i) => (
        <div key={i} className="flex items-start gap-2 rounded-lg bg-white p-3 ring-1 ring-slate-200">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            <input value={c.title} placeholder="Card title" maxLength={guideLimits.title} onChange={(e) => update(i, { title: e.target.value })} className={`${inputCls} font-semibold sm:col-span-2`} />
            <textarea value={c.text} rows={3} placeholder="Card text. A paragraph, then - lines for ticked tips." maxLength={guideLimits.itemText} onChange={(e) => update(i, { text: e.target.value })} className={`${inputCls} sm:col-span-2`} />
            <MediaUrlInput value={c.image} placeholder="Photo (optional)" ariaLabel={`Card ${i + 1} photo`} onChange={(image) => update(i, { image })} folder="general" />
            <input value={c.alt} placeholder="What the photo shows" maxLength={150} onChange={(e) => update(i, { alt: e.target.value })} className={`${inputCls} ${c.image.trim() && !c.alt.trim() ? "border-red-400" : ""}`} />
          </div>
          <RowControls index={i} count={items.length} onMove={(by) => onChange(move(items, i, by))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
        </div>
      ))}
      <button type="button" className={smallBtn} disabled={items.length >= guideLimits.items} onClick={() => onChange([...items, { title: "", text: "", image: "", alt: "" }])}>
        <Plus className="size-3.5" /> Add card
      </button>
    </div>
  );
}

function LinkListEditor({ items, onChange }: { items: GuideLink[]; onChange: (items: GuideLink[]) => void }) {
  const update = (i: number, patch: Partial<GuideLink>) => onChange(items.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <div className="space-y-2">
      {items.map((l, i) => {
        const bad = l.href.trim() !== "" && !isAllowedHref(l.href.trim());
        return (
          <div key={i} className="flex items-start gap-2 rounded-lg bg-white p-3 ring-1 ring-slate-200">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              <input value={l.title} placeholder="Link text, e.g. UK visit visa" maxLength={guideLimits.title} onChange={(e) => update(i, { title: e.target.value })} className={`${inputCls} font-semibold`} />
              <input value={l.href} placeholder="/visa/uk-visit-visa, #quote or https://…" maxLength={guideLimits.href} onChange={(e) => update(i, { href: e.target.value })} className={`${inputCls} ${bad ? "border-red-400" : ""}`} />
              <input value={l.text} placeholder="Short description (optional)" maxLength={guideLimits.itemText} onChange={(e) => update(i, { text: e.target.value })} className={`${inputCls} sm:col-span-2`} />
              {bad ? <p className="text-xs text-red-600 sm:col-span-2">Use a page on this site (starting with /), a section (#quote) or a full https:// address.</p> : null}
            </div>
            <RowControls index={i} count={items.length} onMove={(by) => onChange(move(items, i, by))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
          </div>
        );
      })}
      <button type="button" className={smallBtn} disabled={items.length >= guideLimits.items} onClick={() => onChange([...items, { title: "", text: "", href: "" }])}>
        <Plus className="size-3.5" /> Add link
      </button>
    </div>
  );
}

/* ---------- one section ---------- */

function BlockEditor({
  block,
  index,
  count,
  path,
  textHelp,
  onChange,
  onMove,
  onRemove,
}: {
  block: GuideBlock;
  index: number;
  count: number;
  path: string;
  textHelp: React.ReactNode;
  onChange: (b: GuideBlock) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}) {
  const auto = block.type === "auto" ? autoSources[block.source] : null;
  const uses = auto ? auto.uses : "both";
  const shownTitle = block.title || auto?.heading;
  return (
    <details className={`group rounded-2xl ring-1 ring-slate-200 ${block.hidden ? "bg-slate-50" : "bg-white"}`}>
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
        <span className="w-6 text-xs font-semibold tabular-nums text-slate-500">{index + 1}</span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${auto ? "bg-amber-50 text-amber-700" : "bg-brand/10 text-brand-dark"}`}>{blockTypes[block.type]}</span>
        <span className={`min-w-0 flex-1 truncate text-sm font-semibold ${block.hidden ? "text-slate-400 line-through" : "text-navy-900"}`}>
          {shownTitle || <em className="font-normal text-slate-500">{auto ? auto.label : "No heading"}</em>}
        </span>
        <span className="flex shrink-0 gap-1" onClick={(e) => e.preventDefault()}>
          <button
            type="button"
            className={iconBtn}
            onClick={() => onChange({ ...block, hidden: !block.hidden })}
            aria-label={block.hidden ? "Show section" : "Hide section"}
            title={block.hidden ? "Hidden. Click to show" : "Visible. Click to hide"}
          >
            {block.hidden ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </button>
          <button type="button" className={iconBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up">
            <ArrowUp className="size-3.5" />
          </button>
          <button type="button" className={iconBtn} disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down">
            <ArrowDown className="size-3.5" />
          </button>
          {auto ? null : (
            <button
              type="button"
              className={`${iconBtn} hover:text-red-600`}
              onClick={() => {
                if (window.confirm(`Delete the section "${block.title || "untitled"}"?`)) onRemove();
              }}
              aria-label="Delete section"
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </span>
      </summary>

      <div className="space-y-4 border-t border-slate-200 px-4 py-4">
        {auto ? (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
            {auto.label}. The list updates itself from the site&apos;s data;{" "}
            {uses === "none" ? "this section has its own heading and text, so you can only move or hide it." : "you edit its heading" + (uses === "both" ? " and text" : "") + " here."} It can be hidden but not deleted.
          </p>
        ) : null}

        {uses !== "none" ? (
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Heading</span>
            <input value={block.title} maxLength={guideLimits.title} placeholder={auto?.heading || undefined} onChange={(e) => onChange({ ...block, title: e.target.value })} className={inputCls} />
            <Hint>{auto ? (auto.heading ? `Empty = "${auto.heading}".` : "Empty = no heading (the list has its own sub-headings).") : "Empty = no heading."}</Hint>
          </label>
        ) : null}

        {uses === "both" ? (
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>{block.type === "text" ? "Text" : "Text under the heading"}</span>
            <textarea value={block.text} rows={block.type === "text" ? 8 : 3} maxLength={guideLimits.text} onChange={(e) => onChange({ ...block, text: e.target.value })} className={inputCls} />
            <Hint>{textHelp}</Hint>
          </label>
        ) : null}

        {block.type === "cards" ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className={labelCls}>Cards</span>
              <label className="flex items-center gap-2 text-xs text-slate-600">
                Per row on desktop
                <select value={block.columns} onChange={(e) => onChange({ ...block, columns: Number(e.target.value) as 2 | 3 | 4 })} className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs">
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                </select>
              </label>
            </div>
            <CardListEditor items={block.items} onChange={(items) => onChange({ ...block, items })} />
          </div>
        ) : null}

        {block.type === "checklist" ? (
          <div className="space-y-2">
            <span className={labelCls}>Items (each gets a tick)</span>
            <StringListEditor items={block.items} addLabel="Add item" onChange={(items) => onChange({ ...block, items })} />
          </div>
        ) : null}

        {block.type === "links" ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className={labelCls}>Links</span>
              <label className="flex items-center gap-2 text-xs text-slate-600">
                Show as
                <select value={block.style} onChange={(e) => onChange({ ...block, style: e.target.value === "list" ? "list" : "cards" })} className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs">
                  <option value="cards">Large cards</option>
                  <option value="list">Compact list</option>
                </select>
              </label>
            </div>
            <LinkListEditor items={block.items} onChange={(items) => onChange({ ...block, items })} />
          </div>
        ) : null}

        <p className="text-xs text-slate-500">
          Link to this section: {path === "/" ? "" : path}#{block.id}
          {/^(text|cards|checklist|links)-\d+$/.test(block.id) ? " (the address is made from the heading when you save)" : ""}
        </p>
      </div>
    </details>
  );
}

/* ---------- the page ---------- */

export function PageContentEditor({
  initial,
  configured,
  tokenHelp,
  faqShownOn,
}: {
  initial: Contents;
  configured: boolean;
  tokenHelp: string;
  faqShownOn: Partial<Record<string, string>>;
}) {
  const [contents, setContents] = useState<Contents>(initial);
  const [saved, setSaved] = useState<Contents>(initial);
  const [active, setActive] = useState<ContentKey>(contentPages[0].key);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  const dirty = useMemo(() => new Set(contentPages.filter((p) => JSON.stringify(contents[p.key]) !== JSON.stringify(saved[p.key])).map((p) => p.key)), [contents, saved]);

  useEffect(() => {
    if (dirty.size === 0) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const meta = contentPages.find((p) => p.key === active)!;
  const content = contents[active];
  const { banner, guide, faqs } = content;
  const textHelp = (
    <>
      <code>## </code> at the start of a line = a sub-heading, <code>- </code> = a list item, blank line = new paragraph. You can use {tokenHelp}.
    </>
  );

  const set = (next: PageContent) => {
    setContents({ ...contents, [active]: next });
    setMessage("");
  };
  const setBanner = (patch: Partial<PageContent["banner"]>) => set({ ...content, banner: { ...banner, ...patch } });
  const setBlocks = (blocks: GuideBlock[]) => guide && set({ ...content, guide: { ...guide, blocks } });
  const setFaqs = (next: FaqItem[]) => set({ ...content, faqs: next });

  function save(reset: boolean) {
    const key = active;
    setMessage("");
    setError("");
    startSaving(async () => {
      const res = await savePageContent(key, reset ? null : contents[key]).catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : "Could not save." }));
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setContents((c) => ({ ...c, [key]: res.content }));
      setSaved((c) => ({ ...c, [key]: res.content }));
      setMessage(res.message);
    });
  }

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-[14rem_1fr]">
      <aside className="h-fit rounded-2xl bg-white p-3 ring-1 ring-slate-200 lg:sticky lg:top-4">
        <nav aria-label="Pages" className="space-y-1">
          {contentPages.map((p) => (
            <button
              key={p.key}
              type="button"
              aria-current={active === p.key ? "page" : undefined}
              onClick={() => {
                setActive(p.key);
                setMessage("");
                setError("");
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${
                active === p.key ? "bg-brand/10 text-brand-dark" : "text-navy-900 hover:bg-slate-50"
              }`}
            >
              {p.label}
              {dirty.has(p.key) ? <span className="size-2 rounded-full bg-amber-500" title="Unsaved changes" /> : null}
            </button>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 space-y-5">
        {/* Toolbar */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 rounded-2xl bg-white/95 p-3 ring-1 ring-slate-200 backdrop-blur">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-navy-900">{meta.label}</p>
            <a href={meta.path} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-xs text-brand-dark hover:underline">
              View {meta.path} <ExternalLink className="size-3" />
            </a>
          </div>
          <button
            type="button"
            className={smallBtn}
            disabled={saving || !configured}
            onClick={() => {
              if (window.confirm(`Reset ${meta.label} to the default content? Your edits to this page are lost.`)) save(true);
            }}
          >
            <RotateCcw className="size-3.5" /> Reset to default
          </button>
          <button type="button" className={smallBtn} disabled={saving || !dirty.has(active)} onClick={() => set(saved[active])}>
            Discard changes
          </button>
          <button
            type="button"
            disabled={saving || !configured || !dirty.has(active)}
            onClick={() => save(false)}
            className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save page"}
          </button>
        </div>

        {message ? <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800 ring-1 ring-green-200">{message}</p> : null}
        {error ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p> : null}

        {/* Top of the page */}
        <section className={`${cardCls} space-y-4`}>
          <h2 className={headCls}>Top of the page</h2>
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Main heading (H1)</span>
            <input value={banner.title} maxLength={bannerLimits.title} onChange={(e) => setBanner({ title: e.target.value })} className={inputCls} />
            {active === "home" ? <Hint>English homepage. The Urdu homepage keeps its translated heading.</Hint> : null}
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelCls}>Intro under the heading</span>
            <textarea value={banner.sub} rows={2} maxLength={bannerLimits.sub} onChange={(e) => setBanner({ sub: e.target.value })} className={inputCls} />
            <Hint>Empty = no intro.</Hint>
          </label>
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_10rem]">
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>Background photo</span>
              <MediaUrlInput value={banner.image} placeholder="/images/…" onChange={(image) => setBanner({ image })} folder="page-banners" preview={false} />
              <Hint>Choose from the media library, or a /images/… path. Empty = plain navy background.</Hint>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelCls}>What the photo shows (alt text)</span>
              <input value={banner.alt} maxLength={bannerLimits.alt} onChange={(e) => setBanner({ alt: e.target.value })} className={inputCls} />
              <Hint>Empty = decorative.</Hint>
            </label>
            <div className="relative flex h-24 items-end overflow-hidden rounded-lg bg-navy-900 p-2 text-white" aria-hidden>
              {banner.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={banner.image} alt="" className="absolute inset-0 size-full object-cover opacity-35" />
              ) : null}
              <p className="relative line-clamp-2 text-xs font-semibold">{banner.title}</p>
            </div>
          </div>
        </section>

        {/* Sections */}
        {guide ? (
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className={headCls}>Sections</h2>
                <p className="text-xs text-slate-500">
                  Shown in this order under the top of the page. Click a section to edit it. Sections marked{" "}
                  <span className="font-semibold text-amber-700">Automatic list</span> fill themselves from the site&apos;s data.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {addableTypes.map((t) => (
                  <button key={t} type="button" className={smallBtn} disabled={guide.blocks.length >= guideLimits.blocks} onClick={() => setBlocks([...guide.blocks, newBlock(t)])}>
                    <Plus className="size-3.5" /> {blockTypes[t]}
                  </button>
                ))}
              </div>
            </div>
            {guide.blocks.map((b, i) => (
              <BlockEditor
                key={b.id}
                block={b}
                index={i}
                count={guide.blocks.length}
                path={meta.path}
                textHelp={textHelp}
                onChange={(next) => setBlocks(guide.blocks.map((x, j) => (j === i ? next : x)))}
                onMove={(by) => setBlocks(move(guide.blocks, i, by))}
                onRemove={() => setBlocks(guide.blocks.filter((_, j) => j !== i))}
              />
            ))}
          </section>
        ) : null}

        {/* FAQs */}
        {faqs ? (
          <section className={`${cardCls} space-y-4`}>
            <div>
              <h2 className={headCls}>FAQs</h2>
              <p className="text-xs text-slate-500">
                Shown at the end of the page with FAQ structured data{meta.faqs && faqShownOn[meta.faqs] ? ` (on ${faqShownOn[meta.faqs]})` : ""}. Remove them all to hide the
                section. You can use {tokenHelp}.
              </p>
            </div>
            <div className="space-y-2">
              {faqs.map((f, i) => (
                <div key={i} className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
                  <div className="grid flex-1 gap-2">
                    <input value={f.q} placeholder="Question" maxLength={200} onChange={(e) => setFaqs(faqs.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} className={`${inputCls} font-semibold`} />
                    <textarea value={f.a} rows={3} placeholder="Answer" maxLength={1000} onChange={(e) => setFaqs(faqs.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} className={inputCls} />
                  </div>
                  <RowControls index={i} count={faqs.length} onMove={(by) => setFaqs(move(faqs, i, by))} onRemove={() => setFaqs(faqs.filter((_, j) => j !== i))} />
                </div>
              ))}
              <button type="button" className={smallBtn} onClick={() => setFaqs([...faqs, { q: "", a: "" }])}>
                <Plus className="size-3.5" /> Add question
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
