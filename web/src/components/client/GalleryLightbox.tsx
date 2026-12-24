"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/**
 * Lightbox for a detail page's gallery (docs/FRONTEND_REDESIGN_PLAN.md §7.2 "Detail gallery"). The gallery itself
 * is server HTML: every <img> and its alt text is in the page. This only adds a <dialog> that shows one photo
 * large, and loads it only once someone opens it. Escape, a click on the backdrop or Close shuts it, and the
 * browser returns focus to the photo that opened it. Arrow keys step through the photos (flipped for Urdu).
 */

export type LightboxPhoto = { src: string; alt: string; unoptimized?: boolean };
type Labels = { close: string; prev: string; next: string; /** "Photo {n} of {total}" */ photo: string };

const OpenPhoto = createContext<(index: number) => void>(() => {});

export function GalleryLightbox({ photos, labels, children }: { photos: LightboxPhoto[]; labels: Labels; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const open = useCallback((i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  }, []);
  const step = (by: number) => setIndex((i) => (i === null ? null : (i + by + photos.length) % photos.length));
  const photo = index === null ? null : photos[index];
  const many = photos.length > 1;

  return (
    <OpenPhoto.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        aria-label={photo?.alt}
        onClose={() => setIndex(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (!many || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
          const forward = (e.key === "ArrowRight") !== (document.documentElement.dir === "rtl");
          step(forward ? 1 : -1);
        }}
        className="m-0 size-full max-h-none max-w-none bg-transparent p-0 text-white backdrop:bg-night/95"
      >
        {photo ? (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-4 sm:p-8">
            <div className="flex w-full max-w-6xl items-center justify-between gap-4">
              <p aria-live="polite" className="text-sm text-white/80">
                {labels.photo.replace("{n}", String((index ?? 0) + 1)).replace("{total}", String(photos.length))}
              </p>
              <button type="button" onClick={() => dialog.current?.close()} className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-horizon-to">
                <X className="size-5" aria-hidden />
                <span className="sr-only">{labels.close}</span>
              </button>
            </div>
            <div className="relative w-full max-w-6xl flex-1">
              <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" unoptimized={photo.unoptimized} className="object-contain" />
            </div>
            {many ? (
              <div className="flex gap-3">
                <button type="button" onClick={() => step(-1)} className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-horizon-to">
                  <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
                  <span className="sr-only">{labels.prev}</span>
                </button>
                <button type="button" onClick={() => step(1)} className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-horizon-to">
                  <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
                  <span className="sr-only">{labels.next}</span>
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </OpenPhoto.Provider>
  );
}

/** A gallery tile: a button around the server-rendered photo that opens the lightbox on that photo. */
export function PhotoButton({ index, className = "", children }: { index: number; className?: string; children: React.ReactNode }) {
  const open = useContext(OpenPhoto);
  return (
    <button type="button" onClick={() => open(index)} className={`group cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${className}`}>
      {children}
    </button>
  );
}
