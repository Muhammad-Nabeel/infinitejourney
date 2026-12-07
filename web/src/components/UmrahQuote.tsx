import type { Dictionary } from "@/lib/dictionaries/en";
import { getReplyPromise } from "@/lib/site-pages";
import { searchOptions } from "@/lib/search-props";
import { QuoteForm } from "./client/QuoteForm";

const stars = ["3-star (economy)", "4-star (standard)", "5-star (premium)"];

export async function UmrahQuote({ t, preset = {} }: { t: Dictionary; preset?: { nights?: string; month?: string; city?: string } }) {
  return (
    <QuoteForm
      kind="umrah"
      title={t.home.umrahTitle + " – " + t.common.getQuote}
      intro="Assalam o Alaikum, I would like an Umrah quote."
      submitLabel={t.search.submitUmrah}
      note={await getReplyPromise()}
      fields={[
        { name: "nights", label: t.search.nights, type: "select", options: ["7", "14", "21", "28", "Flexible"], defaultValue: preset.nights ?? "14" },
        preset.month && !/^\d/.test(preset.month)
          ? { name: "month", label: t.search.month, type: "text", defaultValue: preset.month }
          : { name: "month", label: t.search.month, type: "month" },
        { name: "city", label: t.search.departureCity, type: "select", options: searchOptions.departureCities, defaultValue: preset.city ?? "Lahore" },
        { name: "travellers", label: t.search.travellers, type: "number", defaultValue: "2" },
        { name: "makkah", label: "Makkah hotel", type: "select", options: stars, defaultValue: stars[1] },
        { name: "madinah", label: "Madinah hotel", type: "select", options: stars, defaultValue: stars[1] },
        { name: "name", label: t.common.name },
      ]}
    />
  );
}
