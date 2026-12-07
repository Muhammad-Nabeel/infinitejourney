import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getDictionary, getLocale } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { getContact } from "@/lib/contact";
import { fullAddress, mapEmbedSrc, whatsappDisplay } from "@/lib/contact-info";
import { getBusiness } from "@/lib/business";
import { waLink } from "@/lib/whatsapp";
import { QuoteForm } from "@/components/client/QuoteForm";
import { Breadcrumbs } from "@/components/ui";
import { WhatsAppIcon } from "@/components/brand-icons";

export async function generateMetadata() {
  const contact = await getContact();
  return pageMeta({
    locale: await getLocale(),
    path: "/contact",
    title: "Contact Us: DHA Lahore Travel Agency",
    description: `Call ${contact.phoneDisplay}, WhatsApp us or visit ${fullAddress(contact)} for Umrah, flights, visas and tours.`,
  });
}

export default async function ContactPage() {
  const t = await getDictionary();
  const locale = await getLocale();
  const [{ bankAccount }, contact] = await Promise.all([getBusiness(), getContact()]);
  const mapSrc = mapEmbedSrc(contact);
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ name: t.common.home, path: "/" }, { name: t.nav.contact, path: "/contact" }]} />
      <section className="container-page grid gap-10 py-10 lg:grid-cols-2">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Contact Infinite Journey</h1>
          <p className="mt-3 text-lg text-slate-700">{site.replyPromise}</p>
          <ul className="mt-8 space-y-5">
            <li className="flex gap-3"><Phone className="mt-1 size-5 text-brand" aria-hidden /><div><p className="font-semibold">Phone (UAN)</p><a href={`tel:${contact.phoneE164}`} dir="ltr" className="text-lg hover:underline">{contact.phoneDisplay}</a></div></li>
            <li className="flex gap-3"><WhatsAppIcon className="mt-1 size-5 text-wa-dark" /><div><p className="font-semibold">WhatsApp</p><a href={waLink(contact.whatsapp, "Assalam o Alaikum, I have a travel enquiry.")} target="_blank" rel="noopener" className="text-lg hover:underline" dir="ltr">{whatsappDisplay(contact)}</a></div></li>
            <li className="flex gap-3"><Mail className="mt-1 size-5 text-brand" aria-hidden /><div><p className="font-semibold">Email</p><a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a></div></li>
            <li className="flex gap-3"><MapPin className="mt-1 size-5 text-brand" aria-hidden /><div><p className="font-semibold">Office</p><p>{fullAddress(contact)}</p></div></li>
            <li className="flex gap-3"><Clock className="mt-1 size-5 text-brand" aria-hidden /><div><p className="font-semibold">Office hours</p><p>{contact.hours.display}</p></div></li>
          </ul>
          <div className="mt-8 rounded-[var(--radius-card)] bg-sand p-5 text-sm text-slate-700">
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
          mode="direct"
          title="Send us a message"
          intro=""
          submitLabel={t.common.send}
          labels={{ sending: t.common.sending, thanks: t.common.thanks, error: t.common.error }}
          fields={[
            { name: "name", label: t.common.name, required: true },
            { name: "phone", label: t.common.phone, type: "tel", required: true },
            { name: "email", label: t.common.email, type: "email", full: true },
            { name: "message", label: t.common.message, type: "textarea", required: true },
          ]}
        />
      </section>
      <iframe src={mapSrc} title="Map of the Infinite Journey office" loading="lazy" className="h-96 w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
    </>
  );
}
