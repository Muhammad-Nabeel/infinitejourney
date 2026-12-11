import type { Metadata } from "next";
import { seasonYear } from "@/lib/seo";
import { seoLimits } from "@/lib/seo-copy";
import { defaultSeo, getSeo } from "@/lib/seo-settings";
import { getContact } from "@/lib/contact";
import { fullAddress } from "@/lib/contact-info";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { Note } from "../settings/ui";
import { SeoEditor, type ProfileDefaults } from "./SeoEditor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "SEO | Infinite Journey admin" };

const dayCode = { Monday: "Mo", Tuesday: "Tu", Wednesday: "We", Thursday: "Th", Friday: "Fr", Saturday: "Sa", Sunday: "Su" } as const;

export default async function SeoPage() {
  const [seo, contact] = await Promise.all([getSeo({ fresh: true }), getContact({ fresh: true })]);
  const days = contact.hours.days.map((d) => dayCode[d]);
  // Contact Details hours as one rule, when the days run on (Mo-Sa); otherwise one line per day.
  const consecutive = days.every((d, i) => i === 0 || Object.values(dayCode).indexOf(d) === Object.values(dayCode).indexOf(days[i - 1]) + 1);
  const time = `${contact.hours.opens}-${contact.hours.closes}`;
  const hours = !days.length || !contact.hours.opens ? "" : consecutive && days.length > 1 ? `${days[0]}-${days.at(-1)} ${time}` : days.map((d) => `${d} ${time}`).join("\n");

  const profileDefaults: ProfileDefaults = {
    logoUrl: "/images/logo-og.jpg",
    telephone: contact.phoneE164,
    email: contact.email,
    streetAddress: contact.address.street,
    addressLocality: contact.address.city,
    addressRegion: contact.address.region,
    addressCountry: contact.address.country,
    openingHours: hours,
    sameAs: Object.values(contact.social).filter(Boolean).join(", "),
  };

  return (
    <div id="top" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-navy-900">SEO</h1>
      <p className="mt-1 text-sm text-slate-600">
        Search titles and descriptions for each main page, and the business details Google shows about the company. Leave a field empty to use the
        recommended default shown in grey. Saving updates the website straight away.
      </p>

      <div className="mt-6 space-y-3">
        {!siteSettingsConfigured ? (
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
        ) : null}
        <Note>
          You can write <code>{"{year}"}</code> (Umrah season year), <code>{"{phone}"}</code> and <code>{"{address}"}</code> in titles and descriptions; they are
          filled in from Contact Details. &quot; | Infinite Journey&quot; is added to titles when it fits in {seoLimits.title} characters. The policy pages&apos;
          SEO title and description are in Site Pages, with each policy. About and Contact can be edited here or in Site Pages; both change the same values.
        </Note>
      </div>

      <div className="mt-6">
        <SeoEditor
          initial={seo}
          defaultShareImage={defaultSeo.shareImage}
          profileDefaults={profileDefaults}
          tokens={{ year: seasonYear(), phone: contact.phoneDisplay, address: fullAddress(contact) }}
          configured={siteSettingsConfigured}
        />
      </div>
    </div>
  );
}
