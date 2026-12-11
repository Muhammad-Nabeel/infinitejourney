"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { ExternalLink } from "lucide-react";
import { fillSeo, seoLimits, seoPages, type SeoKey, type SeoTokens } from "@/lib/seo-copy";
import type { Organization, SeoSettings } from "@/lib/seo-settings";
import { site } from "@/lib/site";
import { MediaUrlInput } from "../media/MediaPicker";
import { saveSeoSettings } from "./actions";

/*
 * Admin → SEO, as on EasyTrip (travel-app/src/app/admin/seo/page.tsx): the business profile for
 * Google's structured data, the share image, then every main page's search title and description
 * with a Google preview. One "Save SEO settings" saves the lot; leaving with unsaved edits warns.
 */

type Draft = {
  pages: Record<SeoKey, { title: string; description: string }>;
  shareImage: string;
  organization: Omit<Organization, "sameAs" | "openingHours">;
  /** One https URL per line. */
  sameAs: string;
  /** One rule per line, e.g. Mo-Sa 10:00-19:00. */
  openingHours: string;
};

/** What each empty business-profile field falls back to, from Contact Details. */
export type ProfileDefaults = Partial<Record<keyof Organization, string>>;

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
const labelCls = "text-xs font-semibold text-slate-600";
const cardCls = "rounded-2xl bg-white p-5 ring-1 ring-slate-200";
const headCls = "text-sm font-semibold uppercase tracking-[0.15em] text-brand-dark";

function toDraft(seo: SeoSettings, defaultShareImage: string): Draft {
  const { sameAs, openingHours, ...organization } = seo.organization;
  return {
    pages: Object.fromEntries(seoPages.map((p) => [p.key, { title: seo.pages[p.key]?.title ?? "", description: seo.pages[p.key]?.description ?? "" }])) as Draft["pages"],
    shareImage: seo.shareImage === defaultShareImage ? "" : seo.shareImage,
    organization,
    sameAs: sameAs.join("\n"),
    openingHours: openingHours.join("\n"),
  };
}

const splitLines = (s: string) => s.split("\n").map((l) => l.trim().replace(/\s+/g, " ")).filter(Boolean);

function LengthHint({ length, min, max }: { length: number; min?: number; max: number }) {
  const ok = length <= max && (min === undefined || length >= min);
  return (
    <span className={`text-xs ${ok ? "text-green-700" : "font-semibold text-red-700"}`}>
      {length} / {min !== undefined ? `${min}–` : ""}
      {max}
    </span>
  );
}

const profileFields: { field: keyof Draft["organization"]; label: string; hint?: string; wide?: boolean; placeholder?: string }[] = [
  { field: "legalName", label: "Registered company name", hint: "As registered, if different from the brand name. Empty = left out." },
  { field: "telephone", label: "Customer service phone", hint: "With the country code." },
  { field: "email", label: "Customer service email" },
  { field: "priceRange", label: "Price range", hint: "Empty = left out.", placeholder: "PKR 50,000 – 600,000" },
];

const addressFields: { field: keyof Draft["organization"]; label: string; hint?: string; placeholder?: string }[] = [
  { field: "streetAddress", label: "Street address" },
  { field: "addressLocality", label: "City" },
  { field: "addressRegion", label: "Province / region" },
  { field: "postalCode", label: "Postal code", hint: "Empty = left out.", placeholder: "54792" },
  { field: "addressCountry", label: "Country code (2 letters)" },
  { field: "latitude", label: "Latitude", hint: "From Google Maps: right-click the office, copy the first number.", placeholder: "31.4794" },
  { field: "longitude", label: "Longitude", hint: "The second number.", placeholder: "74.4022" },
];

function PageCard({ page, value, tokens, onChange }: { page: (typeof seoPages)[number]; value: Draft["pages"][SeoKey]; tokens: SeoTokens; onChange: (field: "title" | "description", v: string) => void }) {
  const absolute = "absolute" in page && page.absolute;
  const title = fillSeo(value.title.trim() || page.title, tokens);
  const description = fillSeo(value.description.trim() || page.description, tokens);
  const branded = `${title} | ${site.name}`;
  const shown = absolute || branded.length > seoLimits.title ? title : branded;
  const edited = Boolean(value.title || value.description);

  return (
    <section id={`seo-${page.key}`} className={`${cardCls} scroll-mt-24`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className={headCls}>
          {page.label}
          {edited ? <span className="ml-2 rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-brand-dark">Edited</span> : null}
        </p>
        <a href={page.path} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-xs text-brand-dark hover:underline">
          {page.path} <ExternalLink className="size-3" />
        </a>
      </div>

      <div className="mt-4 grid gap-4">
        <label className="flex flex-col gap-1.5">
          <span className={`flex items-center justify-between gap-2 ${labelCls}`}>
            <span>Search title {absolute ? "(shown exactly)" : `(" | ${site.name}" is added when it fits)`}</span>
            <LengthHint length={title.length} max={seoLimits.title} />
          </span>
          <input value={value.title} placeholder={page.title} onChange={(e) => onChange("title", e.target.value)} className={inputCls} />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={`flex items-center justify-between gap-2 ${labelCls}`}>
            <span>Meta description</span>
            <LengthHint length={description.length} min={seoLimits.descriptionMin} max={seoLimits.descriptionMax} />
          </span>
          <textarea rows={3} value={value.description} placeholder={page.description} onChange={(e) => onChange("description", e.target.value)} className={inputCls} />
        </label>

        <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
          <p className="text-xs text-slate-500">Google preview</p>
          <p className="mt-1 truncate text-xs text-slate-600">
            {site.url.replace(/^https?:\/\//, "")}
            {page.path === "/" ? "" : ` › ${page.path.slice(1)}`}
          </p>
          <p className="truncate text-lg leading-snug text-[#1a0dab]">{shown}</p>
          <p className="line-clamp-2 text-sm text-slate-600">{description}</p>
        </div>
      </div>
    </section>
  );
}

export function SeoEditor({
  initial,
  defaultShareImage,
  profileDefaults,
  tokens,
  configured,
}: {
  initial: SeoSettings;
  defaultShareImage: string;
  profileDefaults: ProfileDefaults;
  tokens: SeoTokens;
  configured: boolean;
}) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial, defaultShareImage));
  const [saved, setSaved] = useState<Draft>(draft);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setMessage("");
  };
  const setOrg = (field: keyof Draft["organization"], v: string) => update({ organization: { ...draft.organization, [field]: v } });
  const setPage = (key: SeoKey, field: "title" | "description", v: string) => update({ pages: { ...draft.pages, [key]: { ...draft.pages[key], [field]: v } } });

  function save() {
    setMessage("");
    setError("");
    startSaving(async () => {
      const payload = { ...draft, organization: { ...draft.organization, sameAs: splitLines(draft.sameAs), openingHours: splitLines(draft.openingHours) } };
      const res = await saveSeoSettings(payload).catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : "Could not save." }));
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const next = toDraft(res.seo, defaultShareImage);
      setDraft(next);
      setSaved(next);
      setMessage(res.message);
    });
  }

  const orgInput = (field: keyof Draft["organization"], placeholder?: string) => (
    <input value={draft.organization[field]} onChange={(e) => setOrg(field, e.target.value)} placeholder={profileDefaults[field] || placeholder} className={inputCls} />
  );

  return (
    <div className="space-y-6">
      <section className={cardCls}>
        <p className={headCls}>Business profile (structured data)</p>
        <p className="mt-2 text-sm text-slate-600">
          What Google reads about the company (TravelAgency schema). Only fill in details that are accurate. An empty field uses the value shown in grey,
          from Settings → Contact Details; fields with nothing in grey are left out.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {profileFields.map(({ field, label, hint, placeholder }) => (
            <label key={field} className="flex flex-col gap-1.5">
              <span className={labelCls}>{label}</span>
              {orgInput(field, placeholder)}
              {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
            </label>
          ))}
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelCls}>Logo for Google</span>
            <MediaUrlInput value={draft.organization.logoUrl} onChange={(v) => setOrg("logoUrl", v)} folder="general" placeholder={profileDefaults.logoUrl} />
            <span className="text-xs text-slate-500">Square or wide, at least 112 × 112. Empty = the default share logo.</span>
          </div>

          <p className={`${headCls} pt-2 sm:col-span-2`}>Head office (must match the Google Business Profile exactly)</p>
          {addressFields.map(({ field, label, hint, placeholder }) => (
            <label key={field} className="flex flex-col gap-1.5">
              <span className={labelCls}>{label}</span>
              {orgInput(field, placeholder)}
              {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
            </label>
          ))}
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelCls}>Google Maps link for the office (https)</span>
            {orgInput("mapUrl", "https://maps.app.goo.gl/…")}
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelCls}>Opening hours (one rule per line, e.g. Mo-Sa 10:00-19:00)</span>
            <textarea rows={3} value={draft.openingHours} onChange={(e) => update({ openingHours: e.target.value })} placeholder={profileDefaults.openingHours} className={inputCls} />
            <span className="text-xs text-slate-500">Days: Mo Tu We Th Fr Sa Su. 24-hour times. Empty = the hours in Contact Details.</span>
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelCls}>Other profiles and listings (one https link per line: Google Business Profile, YouTube, TikTok…)</span>
            <textarea rows={3} value={draft.sameAs} onChange={(e) => update({ sameAs: e.target.value })} placeholder="https://g.page/…" className={inputCls} />
            <span className="text-xs text-slate-500">
              {profileDefaults.sameAs ? `Added automatically from Contact Details: ${profileDefaults.sameAs}` : "Facebook, Instagram and LinkedIn from Contact Details are added automatically."}
            </span>
          </label>
        </div>
      </section>

      <section className={cardCls}>
        <p className={headCls}>Share image</p>
        <p className="mt-2 text-sm text-slate-600">Shown in link previews (Facebook, WhatsApp, X) for pages without their own photo. 1200 × 630.</p>
        <div className="mt-4">
          <MediaUrlInput value={draft.shareImage} onChange={(v) => update({ shareImage: v })} folder="general" placeholder={defaultShareImage} />
        </div>
      </section>

      <div className="grid gap-4">
        {seoPages.map((p) => (
          <PageCard key={p.key} page={p} value={draft.pages[p.key]} tokens={tokens} onChange={(field, v) => setPage(p.key, field, v)} />
        ))}
      </div>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-2xl bg-white/95 p-4 shadow-lg ring-1 ring-slate-200 backdrop-blur">
        <button
          type="button"
          onClick={save}
          disabled={saving || !configured || !dirty}
          className="rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save SEO settings"}
        </button>
        <button type="button" disabled={saving || !dirty} onClick={() => setDraft(saved)} className="rounded-lg px-4 py-2 text-sm font-semibold text-navy-900 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-40">
          Discard changes
        </button>
        {dirty && !saving ? <p className="text-sm text-amber-700">Unsaved changes</p> : null}
        {message ? <p role="status" className="text-sm text-green-700">{message}</p> : null}
        {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      </div>
    </div>
  );
}
