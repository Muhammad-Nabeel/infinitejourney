import type { Metadata } from "next";
import { bannerPages, defaultBanners, getBanners } from "@/lib/page-banners";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { Actions, Card, Field, Grid, Input, Note, Primary, inputCls } from "../settings/ui";
import { saveBanner } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Page Content | Infinite Journey admin" };

export default async function PageContentPage({ searchParams }: PageProps<"/admin/page-content">) {
  const sp = await searchParams;
  const ok = typeof sp.ok === "string" ? sp.ok : "";
  const error = typeof sp.error === "string" ? sp.error : "";
  const banners = await getBanners({ fresh: true });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Page Content</h1>
      <p className="mt-1 text-sm text-slate-600">The banner at the top of each main page: its heading, the line under it and the background photo. Saving updates the website straight away.</p>

      <div className="mt-6 space-y-3">
        {!siteSettingsConfigured ? (
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
        ) : null}
        <Note>
          Photo upload comes with Supabase Storage. Until then, enter a path to a photo the site already has (for example <code>/images/visa.jpg</code>) or a
          full <code>https://</code> link. Use a different photo for each page where you can.
        </Note>
        {ok ? <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">{ok}</p> : null}
        {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p> : null}
      </div>

      <div className="mt-6 space-y-6">
        {bannerPages.map(({ key, label, path }) => {
          const b = banners[key];
          return (
            <div key={key} id={`banner-${key}`} className="scroll-mt-6">
              <Card title={`${label} banner`} description={<>Page: <a href={path} target="_blank" rel="noopener" className="underline">{path}</a></>}>
                <form action={saveBanner}>
                  <input type="hidden" name="key" value={key} />
                  <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
                    <Grid>
                      <Field label="Title (main heading)" wide hint={key === "home" ? "English homepage. The Urdu homepage keeps its translated heading." : undefined}>
                        <Input name="title" defaultValue={b.title} required maxLength={90} />
                      </Field>
                      <Field label="Subtitle" wide hint="Leave empty to show no subtitle.">
                        <textarea name="sub" rows={2} defaultValue={b.sub} maxLength={300} className={inputCls} />
                      </Field>
                      <Field label="Background photo" hint="Empty = plain navy background.">
                        <Input name="image" defaultValue={b.image} placeholder={defaultBanners[key].image || "/images/…"} />
                      </Field>
                      <Field label="Photo alt text" hint="Describe the photo. Empty = decorative.">
                        <Input name="alt" defaultValue={b.alt} maxLength={150} />
                      </Field>
                    </Grid>
                    <div className="relative flex h-36 items-end overflow-hidden rounded-lg bg-navy-900 p-3 text-white">
                      {b.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.image} alt="" className="absolute inset-0 size-full object-cover opacity-35" />
                      ) : null}
                      <p className="relative line-clamp-3 text-sm font-semibold">{b.title}</p>
                    </div>
                  </div>
                  <Actions>
                    <Primary disabled={!siteSettingsConfigured}>Save {label} banner</Primary>
                  </Actions>
                </form>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}
