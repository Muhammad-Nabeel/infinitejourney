import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { dir, hasLocale, locales } from "@/lib/i18n";
import { getDictionary } from "@/lib/dictionaries";
import { site } from "@/lib/site";
import { travelAgencySchema, websiteSchema } from "@/lib/seo";
import { TopBar, Header, Footer } from "@/components/Chrome";
import { WhatsAppFloat } from "@/components/client/WhatsAppFloat";
import { Analytics } from "@/components/client/Analytics";
import { MobileActionBar } from "@/components/client/MobileActionBar";
import { RevealObserver } from "@/components/client/RevealObserver";
import { JsonLd } from "@/components/ui";
import { RatesProvider } from "@/components/client/switchers";
import { getBusiness } from "@/lib/business";
import { getTransport } from "@/lib/catalog-views";
import { orNone } from "@/lib/insurance-data";
import { getContact } from "@/lib/contact";
import { getBrand } from "@/lib/brand";
import { getSeo } from "@/lib/seo-settings";
import { getSiteTag } from "@/lib/site-tag";
import { getFormSiteKey } from "@/lib/form-protection";
import { ContactProvider } from "@/components/client/ContactProvider";
import { FormCheckProvider } from "@/components/client/FormCheck";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-nastaliq", display: "swap", preload: false }); // 239 KB: not preloaded on English pages

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Umrah, Air Tickets & Visas`, template: `%s | ${site.name}` },
  applicationName: site.name,
  manifest: "/site.webmanifest",
  icons: { apple: "/apple-touch-icon.png" },
  // Search Console / Bing Webmaster Tools ownership tags (the Google HTML file in public/ also stays).
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: "#001f3f",
  viewportFit: "cover",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary();
  const [business, contact, brand, seo, tag, formSiteKey, transportRoutes] = await Promise.all([getBusiness(), getContact(), getBrand(), getSeo(), getSiteTag(), getFormSiteKey(), orNone(getTransport())]);
  const transport = transportRoutes.length > 0;

  return (
    <html lang={lang} dir={dir(lang)} className={`${poppins.variable} ${lang === "ur" ? nastaliq.variable : ""}`}>
      <body className="flex min-h-dvh flex-col">
        <RatesProvider rates={business.currency.rates}>
        <ContactProvider whatsapp={contact.whatsapp}>
        <FormCheckProvider siteKey={formSiteKey}>
        <JsonLd data={travelAgencySchema(contact, seo.organization)} />
        <JsonLd data={websiteSchema()} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
        <TopBar t={t} locale={lang} contact={contact} />
        <Header t={t} locale={lang} brand={brand} contact={contact} transport={transport} />
        <main id="main" className="flex-1">{children}</main>
        <Footer t={t} locale={lang} contact={contact} brand={brand} transport={transport} />
        <WhatsAppFloat label={t.top.whatsapp} />
        <MobileActionBar phone={contact.phoneE164} phoneLabel={contact.phoneDisplay} callLabel={t.top.call} waLabel={t.top.whatsapp} />
        <RevealObserver />
        <Analytics tag={tag} />
        </FormCheckProvider>
        </ContactProvider>
        </RatesProvider>
      </body>
    </html>
  );
}
