import { getDictionary, getLocale } from "@/lib/dictionaries";
import { seoMeta } from "@/lib/seo";
import { getContact } from "@/lib/contact";
import { fullAddress, whatsappDisplay } from "@/lib/contact-info";
import { getBusiness } from "@/lib/business";
import { waLink } from "@/lib/whatsapp";
import { QuoteForm } from "@/components/client/QuoteForm";
import { Breadcrumbs, PageHero } from "@/components/ui";
import { FaqSection, Icon3d } from "@/components/ij";
import { WhatsAppIcon } from "@/components/brand-icons";
import { OfficeMap } from "@/components/OfficeMap";
import { getFaqs } from "@/lib/service-faqs";
import { getSitePages } from "@/lib/site-pages";

export async function generateMetadata() {
  return seoMeta("contact");
}

export default async function ContactPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [{ bankAccount }, contact, { contact: page }] = await Promise.all([getBusiness(), getContact(), getSitePages()]);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.contact, path: "/contact" }]} />
      <PageHero title={page.heading} sub={page.replyPromise} image="/images/office.jpg" />
      <section className="container-page grid gap-10 py-10 sm:pt-14 lg:grid-cols-2">
        <div>
          <ul className="space-y-5">
            <li className="flex items-center gap-4"><Icon3d name="phone" className="size-12" /><div><p className="font-semibold">Phone (UAN)</p><a href={`tel:${contact.phoneE164}`} dir="ltr" className="text-lg hover:underline">{contact.phoneDisplay}</a></div></li>
            <li className="flex items-center gap-4"><span className="grid size-12 shrink-0 place-items-center"><WhatsAppIcon className="size-9 text-wa-dark" /></span><div><p className="font-semibold">WhatsApp</p><a href={waLink(contact.whatsapp, "Assalam o Alaikum, I have a travel enquiry.")} target="_blank" rel="noopener" className="text-lg hover:underline" dir="ltr">{whatsappDisplay(contact)}</a></div></li>
            <li className="flex items-center gap-4"><Icon3d name="email" className="size-12" /><div><p className="font-semibold">Email</p><a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a></div></li>
            <li className="flex items-center gap-4"><Icon3d name="location" className="size-12" /><div><p className="font-semibold">Office</p><p>{fullAddress(contact)}</p></div></li>
            <li className="flex items-center gap-4"><Icon3d name="clock" className="size-12" /><div><p className="font-semibold">Office hours</p><p>{contact.hours.display}</p></div></li>
          </ul>
          <div className="mt-8 rounded-[var(--radius-card)] bg-accent-soft/70 p-5 text-sm text-slate-700">
            <p className="font-semibold text-navy-900">Payment</p>
            <p className="mt-1">Pay at our DHA Lahore office or by bank transfer. Only pay into the company account below; we will never ask you to pay into a personal account.</p>
            {bankAccount ? (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1" dir="ltr">
                <dt>Bank</dt><dd className="font-semibold">{bankAccount.bank}</dd>
                <dt>Account title</dt><dd className="font-semibold">{bankAccount.title}</dd>
                <dt>Account no.</dt><dd className="font-semibold">{bankAccount.account}</dd>
                <dt>IBAN</dt><dd className="font-semibold">{bankAccount.iban}</dd>
              </dl>
            ) : (
              <p className="mt-2">Your adviser shares the company account details in writing with your quote.</p>
            )}
          </div>
        </div>
        <QuoteForm
          kind="contact"
          title="Send us a message"
          submitLabel={t.common.send}
          labels={{ sending: t.common.sending, thanks: t.common.thanks, error: t.common.error, ref: t.enquiry.ref }}
          fields={[
            { name: "name", label: t.common.name, required: true },
            { name: "phone", label: t.common.phone, type: "tel", required: true },
            { name: "email", label: t.common.email, type: "email", full: true },
            { name: "message", label: t.common.message, type: "textarea", required: true },
          ]}
        />
      </section>
      <FaqSection title={t.common.faq} faqs={await getFaqs("general")} />
      <OfficeMap contact={contact} waLabel={t.top.whatsapp} />
    </>
  );
}
