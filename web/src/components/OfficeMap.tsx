import { InfinityRule } from "./ij/motifs";
import { Clock, MapPin, Navigation } from "lucide-react";
import { fullAddress, mapEmbedSrc, type Contact } from "@/lib/contact-info";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./brand-icons";

/** "Visit our office" on Contact and About: the map framed as a card; the address card sits over its corner on large screens and below it on phones. */
export function OfficeMap({ contact, waLabel }: { contact: Contact; waLabel: string }) {
  return (
    <section className="section container-page">
      <h2 className="h2">Visit our office in {contact.address.city}</h2>
      <InfinityRule className="mt-4 mb-6" />
      <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-slate-200 bg-white shadow-[var(--shadow-lift)]">
        <iframe src={mapEmbedSrc(contact)} title="Map of the Infinite Journey office" loading="lazy" className="block h-80 w-full border-0 sm:h-[28rem]" referrerPolicy="no-referrer-when-downgrade" />
        <div className="border-t border-slate-200 p-6 lg:absolute lg:start-6 lg:top-6 lg:w-80 lg:rounded-[var(--radius-card)] lg:border lg:bg-white/95 lg:shadow-lg lg:backdrop-blur">
          <p className="flex gap-2 font-semibold text-navy-900"><MapPin className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden /> {fullAddress(contact)}</p>
          <p className="mt-2 flex gap-2 text-sm text-slate-700"><Clock className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden /> {contact.hours.display}</p>
          <div className="mt-5 grid gap-2">
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contact.mapQuery || fullAddress(contact))}`} target="_blank" rel="noopener" className="btn-primary">
              <Navigation className="size-4" aria-hidden /> Get directions
            </a>
            <a href={waLink(contact.whatsapp, "Assalam o Alaikum, I would like to visit your office.")} target="_blank" rel="noopener" className="btn-wa">
              <WhatsAppIcon className="size-4" /> {waLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
