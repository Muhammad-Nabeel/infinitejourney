import Link from "next/link";
import { waLink } from "@/lib/whatsapp";
import { getContact } from "@/lib/contact";
import { WhatsAppIcon } from "@/components/brand-icons";

export default async function NotFound() {
  const { whatsapp } = await getContact();
  return (
    <section className="container-page py-24 text-center">
      <p className="text-sm font-semibold text-brand-dark">404</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">We couldn&apos;t find that page</h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-600">It may have moved when we updated our website. Try one of these, or ask us on WhatsApp.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Home</Link>
        <Link href="/umrah-packages" className="btn-outline">Umrah packages</Link>
        <Link href="/flights" className="btn-outline">Flights</Link>
        <a href={waLink(whatsapp, "Assalam o Alaikum, I couldn't find a page on your website.")} target="_blank" rel="noopener" className="btn-wa"><WhatsAppIcon /> WhatsApp</a>
      </div>
    </section>
  );
}
