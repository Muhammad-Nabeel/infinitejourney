import type { Metadata } from "next";
import Link from "next/link";
import { listObjects, r2Configured, type R2Object } from "@/lib/r2";
import { deleteMedia, uploadMedia } from "./actions";
import { CopyButton } from "./CopyButton";
import { mediaFolders } from "./folders";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Media | Infinite Journey admin" };

const kb = (n: number) => (n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const folder = str("folder");
  const ok = str("ok");
  const error = str("error");

  if (!r2Configured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-navy-900">Media</h1>
        <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Cloudflare R2 is not connected. Set <code>R2_ACCOUNT_ID</code>, <code>R2_ACCESS_KEY_ID</code>, <code>R2_SECRET_ACCESS_KEY</code>,{" "}
          <code>R2_BUCKET</code> and <code>R2_PUBLIC_URL</code> (see <code>web/.env.example</code>), then redeploy.
        </p>
      </div>
    );
  }

  let items: R2Object[] = [];
  let listError = "";
  try {
    items = await listObjects(folder ? `${folder}/` : "");
  } catch (e) {
    listError = (e as Error).message;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Media</h1>
      <p className="mt-1 text-sm text-slate-600">
        Images stored in Cloudflare R2. Upload WebP where you can, sized for where it will be shown (max 4 MB). Copy the URL into a page or
        the content team&apos;s brief.
      </p>

      {ok ? <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">{ok}</p> : null}
      {error || listError ? <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error || listError}</p> : null}

      <form action={uploadMedia} className="mt-6 flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 ring-1 ring-slate-200">
        <label className="text-sm">
          <span className="block font-medium text-navy-900">Folder</span>
          <select name="folder" defaultValue={folder || "general"} className="mt-1 rounded border border-slate-300 px-2 py-1.5 capitalize">
            {mediaFolders.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="block font-medium text-navy-900">Images</span>
          <input type="file" name="files" multiple required accept="image/webp,image/avif,image/jpeg,image/png,image/gif" className="mt-1 text-sm" />
        </label>
        <button className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white">Upload</button>
      </form>

      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/media" className={`rounded-full px-3 py-1 ${!folder ? "bg-navy-900 text-white" : "bg-white ring-1 ring-slate-300"}`}>All</Link>
        {mediaFolders.map((f) => (
          <Link key={f} href={`/admin/media?folder=${f}`} className={`rounded-full px-3 py-1 capitalize ${folder === f ? "bg-navy-900 text-white" : "bg-white ring-1 ring-slate-300"}`}>{f}</Link>
        ))}
      </nav>

      <p className="mt-4 text-sm text-slate-600">{items.length} file(s)</p>
      <ul className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((o) => (
          <li key={o.key} className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
            {/* Plain <img>: admin preview straight from R2, no optimizer needed. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.url} alt="" loading="lazy" className="aspect-[4/3] w-full bg-slate-100 object-contain" />
            <div className="space-y-2 p-2 text-xs">
              <div className="truncate font-mono" title={o.key}>{o.key}</div>
              <div className="text-slate-500">{kb(o.size)} · {o.lastModified ? new Date(o.lastModified).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi" }) : ""}</div>
              <div className="flex items-center justify-between gap-2">
                <CopyButton text={o.url} />
                <form action={deleteMedia}>
                  <input type="hidden" name="key" value={o.key} />
                  <input type="hidden" name="folder" value={folder} />
                  <button className="rounded px-2 py-1 text-red-700 hover:bg-red-50">Delete</button>
                </form>
              </div>
            </div>
          </li>
        ))}
        {!items.length && !listError ? <li className="col-span-full p-6 text-center text-sm text-slate-500">No images yet.</li> : null}
      </ul>
    </div>
  );
}
