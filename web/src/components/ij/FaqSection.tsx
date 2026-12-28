import { faqSchema } from "@/lib/seo";
import { JsonLd } from "../ui";
import { Section, type Tone } from "./Section";

/**
 * FAQ section of the redesign. The questions and answers come from one list, which feeds both the visible
 * <details> and the FAQPage schema, so the two always match (rule 23). Answers are in the HTML even when
 * closed (rule 6). Nothing is rendered when there are no FAQs (rule 8).
 */
export function FaqSection({ id = "faq", title, faqs, tone = "white" }: { id?: string; title: string; faqs: { q: string; a: string }[]; tone?: Tone }) {
  if (!faqs.length) return null;
  return (
    <Section id={id} title={title} tone={tone} split>
      <JsonLd data={faqSchema(faqs)} />
      <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {faqs.map((f) => (
          <details key={f.q} className="group p-5 text-navy-900 [&_summary::-webkit-details-marker]:hidden">
            <summary dir="auto" className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {f.q}
              <span className="text-xl leading-none text-brand-dark transition group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p dir="auto" className="mt-3 leading-relaxed text-slate-700">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
