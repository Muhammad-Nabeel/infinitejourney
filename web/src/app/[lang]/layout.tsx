import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { dir, hasLocale, locales } from "@/lib/i18n";
import { getDictionary } from "@/lib/dictionaries";
import { site } from "@/lib/site";
import { travelAgencySchema } from "@/lib/seo";
import { TopBar, Header, Footer } from "@/components/Chrome";
import { WhatsAppFloat } from "@/components/client/WhatsAppFloat";
import { Analytics } from "@/components/client/Analytics";
import { MobileActionBar } from "@/components/client/MobileActionBar";
import { RevealObserver } from "@/components/client/RevealObserver";
import { JsonLd } from "@/components/ui";
import { getGoogleReviews } from "@/components/Reviews";
import { RatesProvider } from "@/components/client/switchers";
import { getBusiness } from "@/lib/business";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-nastaliq", display: "swap" });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Umrah, Air Tickets & Visas`, template: `%s | ${site.name}` },
  applicationName: site.name,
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
  const [g, business] = await Promise.all([getGoogleReviews(), getBusiness()]);

  return (
    <html lang={lang} dir={dir(lang)} className={`${poppins.variable} ${lang === "ur" ? nastaliq.variable : ""}`}>
      <body className="flex min-h-dvh flex-col">
        <RatesProvider rates={business.currency.rates}>
        <JsonLd data={travelAgencySchema(g ? { value: g.rating, count: g.count } : null)} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
        <TopBar t={t} locale={lang} />
        <Header t={t} locale={lang} />
        <main id="main" className="flex-1">{children}</main>
        <Footer t={t} locale={lang} />
        <WhatsAppFloat label={t.top.whatsapp} />
        <MobileActionBar phone={site.phoneE164} phoneLabel={site.phoneDisplay} callLabel={t.top.call} waLabel={t.top.whatsapp} />
        <RevealObserver />
        <Analytics />
        </RatesProvider>
      </body>
    </html>
  );
}
