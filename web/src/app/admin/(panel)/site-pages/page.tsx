import type { Metadata } from "next";
import { getBanners } from "@/lib/page-banners";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { Actions, Card, Field, Grid, Input, Note, Primary, inputCls } from "../settings/ui";
import { saveAboutPage, saveBanner, saveContactPage, saveFaqs, savePolicy } from "../page-content/actions";
import { getSitePages } from "@/lib/site-pages";
import { policies } from "@/data/policies";
import { seoLimits } from "@/lib/seo-copy";
import { CountedField } from "../seo/CountedField";
import { MediaField } from "../media/MediaPicker";
import { getFaqLists } from "@/lib/service-faqs";
import { tokenHelp } from "@/lib/tokens";

/*
 * Admin → Site Pages, as on EasyTrip (travel-app/src/app/admin/site-pages/page.tsx): About, Contact with
 * the general FAQs, and the policies. The service pages are in Page Content.
 */

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Site Pages | Infinite Journey admin" };

export default async function SitePagesPage({ searchParams }: PageProps<"/admin/site-pages">) {
  const sp = await searchParams;
  const ok = typeof sp.ok === "string" ? sp.ok : "";
  const error = typeof sp.error === "string" ? sp.error : "";
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Site Pages</h1>
      <p className="mt-1 text-sm text-slate-600">
        The About and Contact pages, the general FAQs and the policies. The service pages (Umrah, flights, visa…) are in Page Content. Saving updates the website straight away.
      </p>
      <div className="mt-6 space-y-3">
        {!siteSettingsConfigured ? (
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
        ) : null}
        {ok ? <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">{ok}</p> : null}
        {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p> : null}
      </div>
      <SitePages />
    </div>
  );
}

const formatHelp = (
  <>
    Write <code>## </code> at the start of a line for a heading, <code>- </code> for a list item, and leave a blank line between paragraphs. You can use {tokenHelp}.
  </>
);

async function SitePages() {
  const [pages, banners, faqLists] = await Promise.all([getSitePages({ fresh: true }), getBanners({ fresh: true }), getFaqLists({ fresh: true })]);
  const banner = banners.about;
  const faqRows = [...faqLists.general, ...Array.from({ length: 3 }, () => ({ q: "", a: "" }))];
  const { about, contact } = pages;
  const photoRows = [...about.photos, { src: "", alt: "" }];
  return (
    <div className="mt-6 space-y-6">
      <div id="banner-about" className="scroll-mt-6">
        <Card title="About us: top of the page" description={<>Page: <a href="/about-us" target="_blank" rel="noopener" className="underline">/about-us</a></>}>
          <form action={saveBanner}>
            <input type="hidden" name="key" value="about" />
            <Grid>
              <Field label="Main heading (H1)" wide><Input name="title" defaultValue={banner.title} required maxLength={90} /></Field>
              <Field label="Intro under the heading" wide hint="Empty = no intro.">
                <textarea name="sub" rows={2} defaultValue={banner.sub} maxLength={300} className={inputCls} />
              </Field>
              <Field label="Background photo" hint="Choose from the media library, or a /images/… path. Empty = plain navy background."><MediaField name="image" defaultValue={banner.image} folder="page-banners" /></Field>
              <Field label="What the photo shows (alt text)" hint="Empty = decorative."><Input name="alt" defaultValue={banner.alt} maxLength={150} /></Field>
            </Grid>
            <Actions>
              <Primary disabled={!siteSettingsConfigured}>Save About us top</Primary>
            </Actions>
          </form>
        </Card>
      </div>

      <div id="page-about" className="scroll-mt-6">
        <Card title="About us" description={<>Page: <a href="/about-us" target="_blank" rel="noopener" className="underline">/about-us</a>. Shown under &quot;Who we are&quot;.</>}>
          <form action={saveAboutPage} className="space-y-4">
            <Field label="Who we are" hint={formatHelp}>
              <textarea name="story" rows={8} defaultValue={about.story} className={inputCls} required />
            </Field>
            <Field label="Directors" hint="One name per line. Empty = the Directors heading is hidden.">
              <textarea name="directors" rows={3} defaultValue={about.directors.join("\n")} className={inputCls} />
            </Field>
            <fieldset>
              <legend className="text-sm font-medium text-navy-900">Office photos</legend>
              <p className="mt-1 text-xs text-slate-500">Choose from the media library (or a /images/… path), with a short description. Clear the path to remove a photo.</p>
              <div className="mt-2 space-y-2">
                {photoRows.map((ph, i) => (
                  <div key={i} className="grid items-start gap-2 sm:grid-cols-2">
                    <MediaField name={`photo_${i}`} defaultValue={ph.src} placeholder="/images/office.jpg" ariaLabel={`Photo ${i + 1}`} folder="general" />
                    <Input name={`alt_${i}`} defaultValue={ph.alt} placeholder="What the photo shows" aria-label={`Photo ${i + 1} description`} />
                  </div>
                ))}
              </div>
              <input type="hidden" name="photos" value={photoRows.length} />
            </fieldset>
            <Actions>
              <Primary disabled={!siteSettingsConfigured}>Save About us</Primary>
            </Actions>
          </form>
        </Card>
      </div>

      <div id="page-contact" className="scroll-mt-6">
        <Card title="Contact" description={<>Page: <a href="/contact" target="_blank" rel="noopener" className="underline">/contact</a>. Phone, email and address are in Settings → Contact Details.</>}>
          <form action={saveContactPage}>
            <Grid>
              <Field label="Heading" wide><Input name="heading" defaultValue={contact.heading} required maxLength={90} /></Field>
              <Field label="Reply promise" hint="Shown on the Contact page and next to every enquiry form. Only promise what the team keeps to." wide>
                <Input name="replyPromise" defaultValue={contact.replyPromise} required maxLength={160} />
              </Field>
            </Grid>
            <Actions>
              <Primary disabled={!siteSettingsConfigured}>Save Contact</Primary>
            </Actions>
          </form>
        </Card>
      </div>

      <div id="faq-general" className="scroll-mt-6">
        <Card title="General FAQs" description={<>Shown on <a href="/contact" target="_blank" rel="noopener" className="underline">/contact</a>: booking, payment and the office. An empty list hides the section. To remove a question, clear both its boxes; fill an empty row to add one. You can use {tokenHelp}.</>}>
          <form action={saveFaqs}>
            <input type="hidden" name="key" value="general" />
            <ol className="space-y-4">
              {faqRows.map((f, i) => (
                <li key={i} className={`grid gap-2 rounded-lg p-3 ${i < faqLists.general.length ? "ring-1 ring-slate-200" : "border border-dashed border-slate-300 bg-slate-50"}`}>
                  <Field label={i < faqLists.general.length ? `Question ${i + 1}` : "New question"}>
                    <Input name={`q_${i}`} defaultValue={f.q} maxLength={200} />
                  </Field>
                  <Field label="Answer">
                    <textarea name={`a_${i}`} rows={2} defaultValue={f.a} maxLength={1000} className={inputCls} />
                  </Field>
                </li>
              ))}
            </ol>
            <input type="hidden" name="rows" value={faqRows.length} />
            <Actions>
              <Primary disabled={!siteSettingsConfigured}>Save general FAQs</Primary>
            </Actions>
          </form>
        </Card>
      </div>

      {policies.map(({ slug }) => {
        const p = pages.policies[slug];
        return (
          <div key={slug} id={`page-${slug}`} className="scroll-mt-6">
            <Card title={p.title} description={<>Page: <a href={`/${slug}`} target="_blank" rel="noopener" className="underline">/{slug}</a> · Last updated {p.updated}. The date changes by itself when the title or text changes.</>}>
              <form action={savePolicy} className="space-y-4">
                <input type="hidden" name="slug" value={slug} />
                <Field label="Title">
                  <CountedField name="title" defaultValue={p.title} placeholder="" max={seoLimits.title} />
                </Field>
                <Field label="Description (for Google)">
                  <CountedField name="description" defaultValue={p.description} placeholder="" min={seoLimits.descriptionMin} max={seoLimits.descriptionMax} rows={2} />
                </Field>
                <Field label="Text" hint={formatHelp}>
                  <textarea name="body" rows={14} defaultValue={p.body} className={`${inputCls} font-mono text-xs`} required />
                </Field>
                <Actions>
                  <Primary disabled={!siteSettingsConfigured}>Save {p.title}</Primary>
                </Actions>
              </form>
            </Card>
          </div>
        );
      })}
    </div>
  );
}
