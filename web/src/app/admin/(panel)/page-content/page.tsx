import type { Metadata } from "next";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { getPageContents } from "@/lib/page-content-store";
import { faqGroups } from "@/lib/service-faqs";
import { tokenHelp } from "@/lib/tokens";
import { Note } from "../settings/ui";
import { PageContentEditor } from "./PageContentEditor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Page Content | Infinite Journey admin" };

export default async function PageContentPage() {
  const contents = await getPageContents({ fresh: true });
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">Page Content</h1>
      <p className="mt-1 max-w-3xl text-sm text-slate-600">
        The heading, sections and FAQs on the Umrah, flights, hotels, visa, tours, visa consultancy, travel insurance and deals pages, and the blog and homepage headings. Sections marked{" "}
        <span className="font-semibold text-amber-700">Automatic list</span> fill themselves from packages, routes, visas, tours and deals; you edit their heading and
        text, order and visibility. About, Contact and the policies are in Site Pages.
      </p>
      {!siteSettingsConfigured ? (
        <div className="mt-4">
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
        </div>
      ) : null}
      <PageContentEditor
        initial={contents}
        configured={siteSettingsConfigured}
        tokenHelp={tokenHelp}
        faqShownOn={Object.fromEntries(faqGroups.map((g) => [g.key, g.shownOn]))}
      />
    </div>
  );
}
