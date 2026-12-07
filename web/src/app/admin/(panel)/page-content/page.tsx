import type { Metadata } from "next";
import { bannerPages, defaultBanners, getBanners } from "@/lib/page-banners";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { Actions, Card, Field, Grid, Input, Note, Primary, inputCls } from "../settings/ui";
import { saveAboutPage, saveBanner, saveContactPage, saveFaqs, savePolicy } from "./actions";
import { getSitePages } from "@/lib/site-pages";
import { policies } from "@/data/policies";
import { seoLimits } from "@/lib/seo-copy";
import { CountedField } from "../seo/CountedField";
import { faqGroups, getFaqLists } from "@/lib/service-faqs";
import { tokenHelp } from "@/lib/tokens";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Page Content | Infinite Journey admin" };

const tabs = [
  { id: "banners", label: "Banners", intro: "The banner at the top of each main page: its heading, the line under it and the background photo." },
  { id: "faqs", label: "FAQs", intro: "The questions and answers on each service page. An empty list hides the FAQ section on that page." },
  { id: "pages", label: "Site pages", intro: "The text of the About and Contact pages and the policies." },
] as const;
type TabId = (typeof tabs)[number]["id"];

export default async function PageContentPage({ searchParams }: PageProps<"/admin/page-content">) {
  const sp = await searchParams;
  const ok = typeof sp.ok === "string" ? sp.ok : "";
  const error = typeof sp.error === "string" ? sp.error : "";
  const tab: TabId = tabs.some((x) => x.id === sp.tab) ? (sp.tab as TabId) : "banners";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Page Content</h1>
      <p className="mt-1 text-sm text-slate-600">{tabs.find((x) => x.id === tab)!.intro} Saving updates the website straight away.</p>

      <nav aria-label="Page content" className="mt-5 flex gap-1 border-b border-slate-200">
        {tabs.map((x) => (
          <Link
            key={x.id}
            href={`/admin/page-content?tab=${x.id}`}
            aria-current={tab === x.id ? "page" : undefined}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === x.id ? "border-navy-900 text-navy-900" : "border-transparent text-slate-600 hover:text-navy-900"}`}
          >
            {x.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6 space-y-3">
        {!siteSettingsConfigured ? (
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
        ) : null}
        {ok ? <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800 ring-1 ring-green-200">{ok}</p> : null}
        {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p> : null}
      </div>

      {tab === "banners" ? <BannersTab /> : tab === "faqs" ? <FaqsTab /> : <SitePagesTab />}
    </div>
  );
}

async function BannersTab() {
  const banners = await getBanners({ fresh: true });
  return (
    <>
      <div className="mt-3">
        <Note>
          Photo upload comes with Supabase Storage. Until then, enter a path to a photo the site already has (for example <code>/images/visa.jpg</code>) or a
          full <code>https://</code> link. Use a different photo for each page where you can.
        </Note>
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
    </>
  );
}

const EMPTY_ROWS = 3;

async function FaqsTab() {
  const lists = await getFaqLists({ fresh: true });
  return (
    <>
      <div className="mt-3">
        <Note>
          To remove a question, clear both its boxes. To add one, fill an empty row at the bottom (save to get more empty rows). You can write {tokenHelp}; they are
          filled in from Contact Details.
        </Note>
      </div>
      <div className="mt-6 space-y-6">
        {faqGroups.map((g) => {
          const items = lists[g.key];
          const rows = [...items, ...Array.from({ length: EMPTY_ROWS }, () => ({ q: "", a: "" }))];
          return (
            <div key={g.key} id={`faq-${g.key}`} className="scroll-mt-6">
              <Card title={`${g.label} FAQs`} description={`Shown on: ${g.shownOn}. ${items.length ? `${items.length} question${items.length === 1 ? "" : "s"}.` : "Empty: the FAQ section is hidden."}`}>
                <form action={saveFaqs}>
                  <input type="hidden" name="key" value={g.key} />
                  <ol className="space-y-4">
                    {rows.map((f, i) => (
                      <li key={i} className={`grid gap-2 rounded-lg p-3 ${i < items.length ? "ring-1 ring-slate-200" : "border border-dashed border-slate-300 bg-slate-50"}`}>
                        <Field label={i < items.length ? `Question ${i + 1}` : "New question"}>
                          <Input name={`q_${i}`} defaultValue={f.q} maxLength={200} />
                        </Field>
                        <Field label="Answer">
                          <textarea name={`a_${i}`} rows={2} defaultValue={f.a} maxLength={1000} className={inputCls} />
                        </Field>
                      </li>
                    ))}
                  </ol>
                  <input type="hidden" name="rows" value={rows.length} />
                  <Actions>
                    <Primary disabled={!siteSettingsConfigured}>Save {g.label} FAQs</Primary>
                  </Actions>
                </form>
              </Card>
            </div>
          );
        })}
      </div>
    </>
  );
}

const formatHelp = (
  <>
    Write <code>## </code> at the start of a line for a heading, <code>- </code> for a list item, and leave a blank line between paragraphs. You can use {tokenHelp}.
  </>
);

async function SitePagesTab() {
  const pages = await getSitePages({ fresh: true });
  const { about, contact } = pages;
  const photoRows = [...about.photos, { src: "", alt: "" }];
  return (
    <div className="mt-6 space-y-6">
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
              <p className="mt-1 text-xs text-slate-500">A /images/… path or https:// link, with a short description. Clear the path to remove a photo.</p>
              <div className="mt-2 space-y-2">
                {photoRows.map((ph, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-2">
                    <Input name={`photo_${i}`} defaultValue={ph.src} placeholder="/images/office.jpg" aria-label={`Photo ${i + 1}`} />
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
