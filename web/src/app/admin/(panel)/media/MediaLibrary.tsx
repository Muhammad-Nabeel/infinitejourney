"use client";

import { useMemo, useRef, useState } from "react";
import {
  BadgeCheck, Building2, ChevronDown, Compass, Copy, Download, ExternalLink, FolderOpen, ImageUp, LayoutPanelTop, Loader2,
  MapPin, MoonStar, Newspaper, Plane, Shapes, Stamp, Trash2, Briefcase, type LucideIcon,
} from "lucide-react";
import type { Brand } from "@/lib/brand";
import { fileNameOf, formatFileSize, imageExtension, maxUploadBytes, mediaTypeList, mediaTypes, type MediaFile, type MediaType } from "@/lib/media/folders";
import { deleteMedia, listMedia, setLogo, uploadMedia } from "./actions";

/*
 * Admin → Media, as on EasyTrip (travel-app/src/app/admin/media/page.tsx): one row per folder, opened one at a
 * time, with drag-and-drop upload, a paged gallery (copy URL, open, download, delete) and, under Logo, the
 * header and footer logo choice. Anything uploaded here can be picked with "Choose from library" on admin forms.
 */

const icons: Record<MediaType, LucideIcon> = {
  "website-logo": BadgeCheck,
  "page-banners": LayoutPanelTop,
  icons: Shapes,
  "umrah-images": MoonStar,
  "tour-images": Briefcase,
  "destination-images": MapPin,
  "activities-images": Compass,
  "visa-images": Stamp,
  "hotel-images": Building2,
  "airline-images": Plane,
  "blog-media": Newspaper,
  general: FolderOpen,
};

const logoSlots = [
  { slot: "logo", label: "Header logo", use: "Header", bg: "bg-white" },
  { slot: "logoWhite", label: "Footer logo", use: "Footer", bg: "bg-navy-950" },
] as const;

const pageSize = 20;

export function MediaLibrary({
  initialFiles,
  initialLogos,
  defaultLogos,
  canSetLogo,
}: {
  initialFiles: MediaFile[];
  /** Saved values; empty = built-in logo. */
  initialLogos: Brand;
  defaultLogos: Brand;
  /** False while site_settings (Supabase database) is not connected. */
  canSetLogo: boolean;
}) {
  const [open, setOpen] = useState<MediaType | null>("website-logo");
  const [files, setFiles] = useState(initialFiles);
  const [logos, setLogos] = useState(initialLogos);
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [savingLogo, setSavingLogo] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const byType = useMemo(() => {
    const grouped = Object.fromEntries(mediaTypeList.map((t) => [t, [] as MediaFile[]])) as Record<MediaType, MediaFile[]>;
    for (const f of files) grouped[f.mediaType].push(f);
    for (const t of mediaTypeList) grouped[t].sort((a, b) => b.lastModified.localeCompare(a.lastModified));
    return grouped;
  }, [files]);

  function flash(text: string) {
    setError("");
    setMessage(text);
    setTimeout(() => setMessage(""), 2500);
  }

  async function reload() {
    const res = await listMedia();
    if (res.ok) setFiles(res.files);
    else setError(res.error);
  }

  async function upload(type: MediaType, selected: File[]) {
    if (!selected.length) return;
    setUploading(true);
    setMessage("");
    setError("");
    const failed: string[] = [];
    let done = 0;
    // One request per file keeps each under Netlify's request size limit.
    for (const file of selected) {
      if (file.size > maxUploadBytes) {
        failed.push(`${file.name}: over ${maxUploadBytes / 1024 / 1024} MB`);
        continue;
      }
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mediaType", type);
      const res = await uploadMedia(fd).catch(() => ({ ok: false as const, error: `${file.name}: upload failed.` }));
      if (res.ok) done++;
      else failed.push(res.error);
    }
    await reload();
    setPage(1);
    setUploading(false);
    if (fileInput.current) fileInput.current.value = "";
    if (done) flash(done === 1 ? "File uploaded." : `${done} files uploaded.`);
    if (failed.length) setError(failed.join(" | "));
  }

  async function remove(file: MediaFile) {
    if (!window.confirm(`Delete ${fileNameOf(file.key)}? Pages using this image will show a broken image.`)) return;
    setBusyKey(file.key);
    setMessage("");
    setError("");
    const res = await deleteMedia(file.key, file.url);
    setBusyKey(null);
    if (!res.ok) return setError(res.error);
    setLogos((l) => ({ logo: l.logo === file.url ? "" : l.logo, logoWhite: l.logoWhite === file.url ? "" : l.logoWhite }));
    setFiles((fs) => fs.filter((f) => f.key !== file.key));
    flash("File deleted.");
  }

  async function chooseLogo(slot: keyof Brand, url: string) {
    setSavingLogo(true);
    setMessage("");
    setError("");
    const res = await setLogo(slot, url);
    setSavingLogo(false);
    if (!res.ok) return setError(res.error);
    setLogos(res.brand);
    const label = slot === "logo" ? "Header" : "Footer";
    flash(url ? `${label} logo updated. The website shows it now.` : `${label} logo set back to the built-in one.`);
  }

  async function copy(url: string) {
    await navigator.clipboard.writeText(url);
    flash("URL copied.");
  }

  function download(file: MediaFile) {
    const a = document.createElement("a");
    a.href = file.url;
    a.download = fileNameOf(file.key);
    a.click();
  }

  function body(type: MediaType) {
    const all = byType[type];
    const pages = Math.max(1, Math.ceil(all.length / pageSize));
    const current = Math.min(page, pages);
    const shown = all.slice((current - 1) * pageSize, current * pageSize);
    const isLogo = type === "website-logo";

    return (
      <div className="space-y-5">
        {isLogo ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {logoSlots.map(({ slot, label, bg }) => (
              <div key={slot} className="flex items-center gap-4 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <div className={`flex h-14 w-28 shrink-0 items-center justify-center rounded-lg p-2 ring-1 ring-slate-200 ${bg}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                  <img src={logos[slot] || defaultLogos[slot]} alt={`Current ${label.toLowerCase()}`} className="max-h-full max-w-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy-900">{label}</p>
                  <p className="text-xs text-slate-500">{logos[slot] ? "From the library. Pick another below to replace it." : "Built-in logo. Pick one below to replace it."}</p>
                </div>
                {logos[slot] ? (
                  <button type="button" onClick={() => chooseLogo(slot, "")} disabled={savingLogo} className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50 disabled:opacity-60">
                    Reset
                  </button>
                ) : null}
              </div>
            ))}
            {!canSetLogo ? (
              <p className="text-xs text-amber-800 sm:col-span-2">The database is not connected, so logos can be uploaded but not chosen yet.</p>
            ) : null}
          </div>
        ) : null}

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void upload(type, Array.from(e.dataTransfer.files));
          }}
          className={`flex flex-col items-center justify-between gap-3 rounded-xl border-2 border-dashed px-5 py-4 text-center transition sm:flex-row sm:text-left ${
            dragging ? "border-brand bg-brand/5" : "border-slate-300 bg-slate-50"
          }`}
        >
          <div>
            <p className="text-sm font-semibold text-navy-900">Drop images here or upload from your computer</p>
            <p className="text-xs text-slate-500">
              JPG, PNG, WebP, GIF, SVG or ICO, up to {maxUploadBytes / 1024 / 1024} MB each. Photos are resized and saved as WebP.
            </p>
          </div>
          <input ref={fileInput} type="file" accept="image/*" multiple disabled={uploading} onChange={(e) => upload(type, Array.from(e.target.files ?? []))} className="hidden" />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
          >
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImageUp className="size-4" />}
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </div>

        {!all.length ? (
          <p className="py-8 text-center text-sm text-slate-500">Nothing here yet. Uploaded images will appear in this gallery.</p>
        ) : (
          <>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {shown.map((file) => {
                const name = fileNameOf(file.key);
                const inUse = isLogo ? logoSlots.filter((s) => logos[s.slot] === file.url) : [];
                return (
                  <li key={file.key} className={`group overflow-hidden rounded-xl bg-white transition hover:shadow-md ${inUse.length ? "ring-2 ring-brand" : "ring-1 ring-slate-200"}`}>
                    <div className={`relative flex aspect-[4/3] items-center justify-center ${isLogo ? "bg-slate-100" : "bg-slate-50"}`}>
                      {imageExtension.test(file.key) ? (
                        // eslint-disable-next-line @next/next/no-img-element -- admin preview straight from Storage
                        <img src={file.url} alt={name} loading="lazy" className={isLogo || type === "icons" ? "max-h-full max-w-full object-contain p-3" : "size-full object-cover"} />
                      ) : (
                        <span className="text-xs font-medium uppercase text-slate-400">{name.split(".").pop()}</span>
                      )}
                      {inUse.length ? (
                        <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
                          {inUse.map((s) => s.use).join(" + ")}
                        </span>
                      ) : null}
                      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-gradient-to-t from-navy-900/60 to-transparent p-2 opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100">
                        {[
                          { label: "Copy URL", icon: Copy, onClick: () => copy(file.url) },
                          { label: "Open", icon: ExternalLink, onClick: () => window.open(file.url, "_blank") },
                          { label: "Download", icon: Download, onClick: () => download(file) },
                        ].map((a) => (
                          <button key={a.label} type="button" onClick={a.onClick} title={a.label} aria-label={`${a.label}: ${name}`} className="rounded-lg bg-white/90 p-1.5 text-navy-900 hover:bg-white">
                            <a.icon className="size-3.5" />
                          </button>
                        ))}
                        <button type="button" onClick={() => remove(file)} disabled={busyKey === file.key} title="Delete" aria-label={`Delete ${name}`} className="rounded-lg bg-white/90 p-1.5 text-red-700 hover:bg-white disabled:opacity-60">
                          {busyKey === file.key ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-navy-900" title={name}>{name}</p>
                        <p className="text-[11px] text-slate-500">{formatFileSize(file.size)}</p>
                      </div>
                      {isLogo && canSetLogo ? (
                        <div className="flex shrink-0 gap-1">
                          {logoSlots
                            .filter((s) => logos[s.slot] !== file.url)
                            .map((s) => (
                              <button key={s.slot} type="button" onClick={() => chooseLogo(s.slot, file.url)} disabled={savingLogo} title={`Use as ${s.label.toLowerCase()}`} className="rounded-md bg-brand/10 px-2 py-1 text-[11px] font-semibold text-navy-900 hover:bg-brand/20 disabled:opacity-60">
                                {s.use}
                              </button>
                            ))}
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
            {pages > 1 ? (
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>{all.length} files</span>
                <div className="flex items-center gap-2">
                  <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className="rounded-lg px-3 py-1 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-40">Previous</button>
                  <span>Page {current} of {pages}</span>
                  <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} className="rounded-lg px-3 py-1 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-40">Next</button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Media Library</h1>
      <p className="mt-1 text-sm text-slate-600">
        Images stored in Supabase Storage. Anything uploaded here can be picked with the &ldquo;Choose from library&rdquo; button on admin forms.
      </p>

      {message ? <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">{message}</p> : null}
      {error ? <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p> : null}

      <div className="mt-6 space-y-3">
        {mediaTypeList.map((type) => {
          const { label, description } = mediaTypes[type];
          const Icon = icons[type];
          const isOpen = open === type;
          return (
            <section key={type} className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
              <button
                type="button"
                onClick={() => {
                  setOpen(isOpen ? null : type);
                  setPage(1);
                }}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-slate-50"
              >
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${isOpen ? "bg-navy-900 text-white" : "bg-brand/10 text-navy-900"}`}>
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-navy-900">{label}</span>
                  <span className="block truncate text-xs text-slate-500">{description}</span>
                </span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{byType[type].length}</span>
                <ChevronDown className={`size-5 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen ? <div className="border-t border-slate-200 p-5">{body(type)}</div> : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
