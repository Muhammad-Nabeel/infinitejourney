"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ImageIcon, ImageUp, Loader2, Search, X } from "lucide-react";
import { fileNameOf, imageExtension, maxUploadBytes, mediaTypeList, mediaTypes, type MediaFile, type MediaType } from "@/lib/media/folders";
import { listMedia, uploadMedia } from "./actions";

/*
 * "Choose from library", as on EasyTrip (travel-app/src/components/admin/media-picker.tsx): a gallery of the
 * Supabase Storage media library, filtered by folder or name; click an image to use it, or upload a new one
 * into the folder. A path or URL can still be typed for images hosted elsewhere (/images/… in the site).
 */

type DialogProps = {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  /** Folder shown first and used for new uploads. */
  folder?: MediaType;
  title?: string;
};

export function MediaPickerDialog(props: DialogProps) {
  // Mounted only while open, so every opening starts from the caller's folder with an empty search.
  return props.open ? <PickerBody {...props} /> : null;
}

function PickerBody({ onClose, onSelect, folder = "general", title = "Choose an image" }: DialogProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState<MediaType | "all">(folder);
  /** The last finished load; loading while it is for another folder. */
  const [loaded, setLoaded] = useState<{ for: MediaType | "all" | null; files: MediaFile[]; error: string }>({ for: null, files: [], error: "" });
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const loading = loaded.for !== active;
  const files = loaded.files;
  const error = uploadError || loaded.error;

  useEffect(() => {
    let cancelled = false;
    listMedia(active === "all" ? undefined : active)
      .then((res) => !cancelled && setLoaded({ for: active, files: res.ok ? res.files : [], error: res.ok ? "" : res.error }))
      .catch(() => !cancelled && setLoaded({ for: active, files: [], error: "Unable to load the media library." }));
    return () => {
      cancelled = true;
    };
  }, [active]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const images = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return files.filter((f) => imageExtension.test(f.key) && (!needle || f.key.toLowerCase().includes(needle)));
  }, [files, query]);

  const uploadTo: MediaType = active === "all" ? folder : active;

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > maxUploadBytes) return setUploadError(`${file.name}: over ${maxUploadBytes / 1024 / 1024} MB.`);
    setUploading(true);
    setUploadError("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("mediaType", uploadTo);
    const res = await uploadMedia(fd).catch(() => ({ ok: false as const, error: "Upload failed." }));
    setUploading(false);
    if (!res.ok) return setUploadError(res.error);
    onSelect(res.file.url);
    onClose();
  }

  // Portal keeps the dialog out of the caller's <form>, so Enter in the search box never submits it.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-3">
          <div className="flex flex-wrap gap-1.5">
            {(["all", ...mediaTypeList] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActive(t)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${active === t ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                {t === "all" ? "All" : mediaTypes[t].label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-48 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by file name"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-brand"
              />
            </div>
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={upload} />
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-3 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
            >
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImageUp className="size-4" />}
              Upload to {mediaTypes[uploadTo].label}
            </button>
          </div>
          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p> : null}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="size-8 animate-spin text-slate-400" />
            </div>
          ) : !images.length ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center text-sm text-slate-500">
              <ImageIcon className="size-8 text-slate-300" />
              {query ? "No images match your search." : "No images in this folder yet."}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {images.map((img) => (
                <button
                  key={img.key}
                  type="button"
                  onClick={() => {
                    onSelect(img.url);
                    onClose();
                  }}
                  title={fileNameOf(img.key)}
                  className="group overflow-hidden rounded-xl text-left ring-1 ring-slate-200 transition hover:ring-2 hover:ring-brand"
                >
                  <div className="flex aspect-[4/3] items-center justify-center bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin preview straight from Storage */}
                    <img src={img.url} alt={fileNameOf(img.key)} loading="lazy" className="max-h-full max-w-full object-contain" />
                  </div>
                  <p className="truncate px-2 py-1.5 text-xs text-slate-600 group-hover:text-navy-900">{fileNameOf(img.key)}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

const defaultInputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

type UrlInputProps = {
  value: string;
  onChange: (url: string) => void;
  folder?: MediaType;
  placeholder?: string;
  /** Submitted with the form under this name. */
  name?: string;
  ariaLabel?: string;
  /** Small thumbnail under the field. Off where the form shows its own preview. */
  preview?: boolean;
  inputClassName?: string;
};

/** Image path / URL field with a "Choose from library" button, for client-side (controlled) forms. */
export function MediaUrlInput({ value, onChange, folder, placeholder = "/images/… or choose from library", name, ariaLabel, preview = true, inputClassName = defaultInputCls }: UrlInputProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input name={name} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={ariaLabel} className={`min-w-0 flex-1 ${inputClassName}`} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-navy-900 ring-1 ring-slate-300 hover:ring-brand"
        >
          <ImageIcon className="size-4" />
          Choose from library
        </button>
      </div>
      {preview && value ? (
        <div className="relative h-24 w-40 overflow-hidden rounded-lg bg-slate-50 ring-1 ring-slate-200">
          {/* eslint-disable-next-line @next/next/no-img-element -- preview of any path or URL */}
          <img src={value} alt="Selected image preview" className="size-full object-cover" />
          <span className="absolute right-1 top-1 rounded-full bg-green-600 p-0.5 text-white">
            <Check className="size-3" />
          </span>
        </div>
      ) : null}
      <MediaPickerDialog open={open} onClose={close} onSelect={onChange} folder={folder} />
    </div>
  );
}

/** The same field for server-rendered <form action={…}> forms: keeps its own value and submits it as `name`. */
export function MediaField({ name, defaultValue = "", ...rest }: Omit<UrlInputProps, "value" | "onChange" | "name"> & { name: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  return <MediaUrlInput {...rest} name={name} value={value} onChange={setValue} />;
}
