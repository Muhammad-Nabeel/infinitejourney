import { notFound } from "next/navigation";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { fillContact, policies, policyBySlug } from "@/data/policies";
import { getContact } from "@/lib/contact";
import { Breadcrumbs } from "@/components/ui";

// Top-level policy pages: /privacy-policy, /terms-and-conditions, /refund-policy, /cookie-policy, /umrah-terms
export const dynamicParams = false;
export const generateStaticParams = () => policies.map((p) => ({ policy: p.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/[policy]">) {
  const p = policyBySlug((await params).policy);
  if (!p) return {};
  return pageMeta({ locale: await getLocale(), path: `/${p.slug}`, title: p.title, description: p.description });
}

export default async function PolicyPage({ params }: PageProps<"/[lang]/[policy]">) {
  const p = policyBySlug((await params).policy);
  if (!p) notFound();
  const t = await getDictionary();
  const locale = await getLocale();
  const contact = await getContact();
  const fill = (text: string) => fillContact(text, contact);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: p.title, path: `/${p.slug}` }]} />
      <article className="container-page max-w-3xl py-10" dir="ltr" lang="en">
        <h1 className="text-3xl font-bold sm:text-4xl">{p.title}</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: 29 November 2026</p>
        <div className="prose-ij mt-8">
          {p.body.map((b, i) => ("h2" in b ? <h2 key={i}>{b.h2}</h2> : "p" in b ? <p key={i}>{fill(b.p)}</p> : <ul key={i}>{b.ul.map((x) => <li key={x}>{fill(x)}</li>)}</ul>))}
        </div>
      </article>
    </>
  );
}
