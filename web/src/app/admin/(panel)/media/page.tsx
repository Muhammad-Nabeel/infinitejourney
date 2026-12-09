import type { Metadata } from "next";
import { defaultBrand } from "@/lib/brand";
import type { MediaFile } from "@/lib/media/folders";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { isStorageConfigured } from "@/lib/storage/supabase";
import { getLogos, listMedia } from "./actions";
import { MediaLibrary } from "./MediaLibrary";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Media | Infinite Journey admin" };

export default async function MediaPage() {
  if (!isStorageConfigured()) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-navy-900">Media Library</h1>
        <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Supabase Storage is not connected. Set <code>SUPABASE_URL</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code> and <code>SUPABASE_STORAGE_BUCKET</code>{" "}
          (see <code>web/.env.example</code>), create the bucket with <code>web/supabase/storage.sql</code>, then redeploy.
        </p>
      </div>
    );
  }

  const [list, logos] = await Promise.all([listMedia(), getLogos()]);
  const files: MediaFile[] = list.ok ? list.files : [];

  return (
    <>
      {!list.ok ? (
        <p className="mx-auto mt-6 max-w-5xl rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{list.error}</p>
      ) : null}
      <MediaLibrary initialFiles={files} initialLogos={logos} defaultLogos={defaultBrand} canSetLogo={siteSettingsConfigured} />
    </>
  );
}
