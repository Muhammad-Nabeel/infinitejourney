import type { Metadata } from "next";
import Link from "next/link";
import { getBanners } from "@/lib/page-banners";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { Actions, Card, Field, Grid, Input, Note, Primary, inputCls } from "../settings/ui";
import { saveAboutPage, saveBanner, saveContactPage, saveFaqs, savePolicy } from "../page-content/actions";
import { getSitePages } from "@/lib/site-pages";
import { policies } from "@/data/policies";
import { seoLimits, seoPages, type SeoKey } from "@/lib/seo-copy";
import { getSeo, type SeoSettings } from "@/lib/seo-settings";
import { savePageSeo } from "../seo/actions";
import { CountedField } from "../seo/CountedField";
import { MediaField } from "../media/MediaPicker";
import { getFaqLists } from "@/lib/service-faqs";
import { tokenHelp } from "@/lib/tokens";
import { FaqListEditor } from "./FaqListEditor";

/*
 * Admin → Site Pages, laid out like EasyTrip (travel-app/src/app/admin/site-pages/page.tsx): the page sections
 * in a column on the left, the chosen one's editor on the right. About, Contact, the general FAQs and the
 * policies; the service pages are in Page Content.
 */

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Site Pages | Infinite Journey admin" };

/** The sections in the left column, in EasyTrip's order. `page` in the URL picks one. */
const sections = [
  { key: "about", label: "About Us" },
  { key: "contact", label: "Contact Us" },
  { key: "faq", label: "FAQ" },
  ...policies.map((p) => ({ key: p.slug, label: p.title })),
];

export default async function SitePagesPage({ searchParams }: PageProps<"/admin/site-pages">) {
  const sp = await searchParams;
  const ok = typeof sp.ok === "string" ? sp.ok : "";
  const error = typeof sp.error === "string" ? sp.error : "";
  const active = sections.find((s) => s.key === sp.page)?.key ?? null;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Site Pages</h1>
      <p className="mt-1 text-sm text-slate-600">
        The About and Contact pages, the general FAQs and the policies. The service pages (Umrah, flights, visa…) are in Page Content. Saving updates the website straight away.
      </p>
      {!siteSettingsConfigured ? (
        <div className="mt-4">
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
        </div>
      ) : null}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[15rem_1fr]">
        <aside className="rounded-xl bg-white p-4 ring-1 ring-slate-200 lg:sticky lg:top-6">
          <p className="px-1 text-xs font-semibold uppercase tracking-[0.15em] text-navy-900">Page sections</p>
          <nav aria-label="Page sections" className="mt-3 space-y-2">
            {sections.map((s) => (
              <Link
                key={s.key}
                href={`/admin/site-pages?page=${s.key}`}
                aria-current={s.key === active ? "page" : undefined}
                className={`block rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                  s.key === active ? "border-brand bg-accent-soft text-brand-dark" : "border-slate-200 text-navy-900 hover:bg-slate-50"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 space-y-4">
          {ok ? <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">{ok}</p> : null}
          {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p> : null}
          {active ? (
            <SitePages active={active} />
          ) : (
            <div className="rounded-xl bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">Select any section from the left to start editing content.</div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Title and meta description Google shows for About / Contact: the same values as Admin → SEO (row 'seo'),
 * so editing either place changes both. Not the heading visitors see on the page.
 */
function SeoCard({ k, seo }: { k: Extract<SeoKey, "about" | "contact">; seo: SeoSettings }) {
  const page = seoPages.find((p) => p.key === k)!;
  const saved = seo.pages[k];
  return (
    <div id={`seo-${k}`} className="scroll-mt-6">
      <Card
        title={`${page.label}: search engines (SEO)`}
        description={
          <>
            The title and description Google shows in search results and link previews, not the heading on the page.{" "}
            {saved ? "Edited in admin." : "Using the default."} Also in Admin → SEO; both edit the same values. You can write <code>{"{year}"}</code>, <code>{"{phone}"}</code> and{" "}
            <code>{"{address}"}</code>. &quot; | Infinite Journey&quot; is added to the title when it fits.
          </>
        }
      >
        <form action={savePageSeo}>
          <input type="hidden" name="key" value={k} />
          <input type="hidden" name="from" value={k} />
          <div className="space-y-4">
            <Field label="SEO title" hint="Empty = the default shown in grey.">
              <CountedField name="title" defaultValue={saved?.title ?? ""} placeholder={page.title} max={seoLimits.title} />
            </Field>
            <Field label="SEO description (meta description)" hint="Empty = the default shown in grey.">
              <CountedField name="description" defaultValue={saved?.description ?? ""} placeholder={page.description} min={seoLimits.descriptionMin} max={seoLimits.descriptionMax} rows={3} />
            </Field>
          </div>
          <Actions>
            <Primary disabled={!siteSettingsConfigured}>Save {page.label} SEO</Primary>
          </Actions>
        </form>
      </Card>
    </div>
  );
}

const formatHelp = (
  <>
    Write <code>## </code> at the start of a line for a heading, <code>- </code> for a list item, and leave a blank line between paragraphs. You can use {tokenHelp}.
  </>
);

async function SitePages({ active }: { active: string }) {
  const [pages, banners, faqLists, seo] = await Promise.all([getSitePages({ fresh: true }), getBanners({ fresh: true }), getFaqLists({ fresh: true }), getSeo({ fresh: true })]);
  const banner = banners.about;
  const { about, contact } = pages;
  const photoRows = [...about.photos, { src: "", alt: "" }];
  if (active === "about")
    return (
      <div className="space-y-6">
      <SeoCard k="about" seo={seo} />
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
      </div>
    );

  if (active === "contact")
    return (
      <div className="space-y-6">
      <SeoCard k="contact" seo={seo} />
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
      </div>
    );

  if (active === "faq")
    return (
      <div id="faq-general" className="scroll-mt-6">
        <Card title="General FAQs" description={<>Shown on <a href="/contact" target="_blank" rel="noopener" className="underline">/contact</a>: booking, payment and the office. Use Add FAQ and Remove, then save. An empty list hides the section. You can use {tokenHelp}.</>}>
          <form action={saveFaqs}>
            <input type="hidden" name="key" value="general" />
            <FaqListEditor initial={faqLists.general} />
            <Actions>
              <Primary disabled={!siteSettingsConfigured}>Save general FAQs</Primary>
            </Actions>
          </form>
        </Card>
      </div>
    );

  const p = pages.policies[active];
  if (!p) return null;
  const slug = active;
  return (
          <div key={slug} id={`page-${slug}`} className="scroll-mt-6">
            <Card title={p.title} description={<>Page: <a href={`/${slug}`} target="_blank" rel="noopener" className="underline">/{slug}</a> · Last updated {p.updated}. The date changes by itself when the title or text changes.</>}>
              <form action={savePolicy} className="space-y-4">
                <input type="hidden" name="slug" value={slug} />
                <Field label="Page heading (H1)" hint="What visitors see at the top of the page and in the breadcrumb.">
                  <Input name="title" defaultValue={p.title} required maxLength={90} />
                </Field>
                <Field label="SEO title" hint={`The title Google shows. Empty = the page heading. " | Infinite Journey" is added when it fits.`}>
                  <CountedField name="seoTitle" defaultValue={p.seoTitle ?? ""} placeholder={p.title} max={seoLimits.title} />
                </Field>
                <Field label="SEO description (meta description)" hint="Shown by Google under the title; not shown on the page.">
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
}
