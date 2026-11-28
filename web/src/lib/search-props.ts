import { airportOptions } from "@/data/places";
import { visas } from "@/data/visas";
import { tours } from "@/data/tours";

/** Options for the search box, built on the server so the data isn't shipped twice. */
export const searchOptions = {
  airports: airportOptions,
  visaOptions: visas.map((v) => ({ value: `/visa/${v.slug}`, label: v.label })),
  tourOptions: tours.map((t) => t.name),
  departureCities: ["Lahore", "Karachi", "Islamabad", "Multan", "Faisalabad", "Sialkot", "Peshawar"],
};
