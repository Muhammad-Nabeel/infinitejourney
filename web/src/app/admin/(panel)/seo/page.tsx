import type { Metadata } from "next";
import { seoLimits, seoPages } from "@/lib/seo-copy";
import { defaultSeo, getSeo } from "@/lib/seo-settings";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { Actions, Card, Field, Grid, Input, Note, Primary } from "../settings/ui";
import { CountedField } from "./CountedField";
import { MediaField } from "../media/MediaPicker";
import { savePageSeo, saveSiteSeo } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "SEO | Infinite Journey admin" };

export default async function SeoPage({ searchParams }: PageProps<"/admin/seo">) {
  const sp = await searchParams;
  const ok = typeof sp.ok === "string" ? sp.ok : "";
  const error = typeof sp.error === "string" ? sp.error : "";
  const seo = await getSeo({ fresh: true });

  return (
    <div id="top" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">SEO</h1>
      <p className="mt-1 text-sm text-slate-600">
        The title and description Google shows for each main page, the image used when a page is shared, and business details for search engines. Saving
        updates the website straight away.
      </p>

      <div className="mt-6 space-y-3">
        {!siteSettingsConfigured ? (
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
        ) : null}
        <Note>
          Leave a field empty to use the default shown in grey. You can write <code>{"{year}"}</code> (Umrah season year), <code>{"{phone}"}</code> and{" "}
          <code>{"{address}"}</code>; they are filled in from Contact Details. &quot; | Infinite Journey&quot; is added to titles when it fits in {seoLimits.title} characters.
        </Note>
        {ok ? <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">{ok}</p> : null}
        {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p> : null}
      </div>

      <div className="mt-6 space-y-6">
        <div id="site" className="scroll-mt-6">
          <Card title="Site-wide" description="Share image for pages without their own photo, and details added to the TravelAgency schema.">
            <form action={saveSiteSeo}>
              <Grid>
                <Field label="Share image" hint="1200 × 630. Choose from the media library, or a /images/… path. Empty = the default." wide>
                  <MediaField name="shareImage" defaultValue={seo.shareImage === defaultSeo.shareImage ? "" : seo.shareImage} placeholder={defaultSeo.shareImage} folder="general" />
                </Field>
                <Field label="Legal company name" hint="As registered, if different from the brand name. Empty = left out." wide>
                  <Input name="legalName" defaultValue={seo.organization.legalName} />
                </Field>
                <Field label="Office latitude" hint="From Google Maps: right-click the office, copy the first number.">
                  <Input name="latitude" inputMode="decimal" defaultValue={seo.organization.latitude} placeholder="31.4794" />
                </Field>
                <Field label="Office longitude" hint="The second number.">
                  <Input name="longitude" inputMode="decimal" defaultValue={seo.organization.longitude} placeholder="74.4022" />
                </Field>
              </Grid>
              <Actions>
                <Primary disabled={!siteSettingsConfigured}>Save site-wide details</Primary>
              </Actions>
            </form>
          </Card>
        </div>

        {seoPages.map((p) => {
          const saved = seo.pages[p.key];
          return (
            <div key={p.key} id={`seo-${p.key}`} className="scroll-mt-6">
              <Card title={p.label} description={<>Page: <a href={p.path} target="_blank" rel="noopener" className="underline">{p.path}</a>{saved ? " · edited in admin" : " · using the default"}</>}>
                <form action={savePageSeo}>
                  <input type="hidden" name="key" value={p.key} />
                  <div className="space-y-4">
                    <Field label="Title">
                      <CountedField name="title" defaultValue={saved?.title ?? ""} placeholder={p.title} max={seoLimits.title} />
                    </Field>
                    <Field label="Description">
                      <CountedField name="description" defaultValue={saved?.description ?? ""} placeholder={p.description} min={seoLimits.descriptionMin} max={seoLimits.descriptionMax} rows={3} />
                    </Field>
                  </div>
                  <Actions>
                    <Primary disabled={!siteSettingsConfigured}>Save {p.label}</Primary>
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
