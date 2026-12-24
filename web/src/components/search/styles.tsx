import { ChevronDown } from "lucide-react";

/*
 * The look of the search engines. Every service's search (flights, hotels, Umrah, tours, visa) is built from these,
 * so they all match the flight search: a white card, a controls row of pills, a row of field boxes, the blue button.
 */

/** The white card around a search form. */
export function SearchCard({ id, children }: { id?: string; children: React.ReactNode }) {
  // No overflow-hidden on the card: it would cut off the airport and country dropdowns.
  return (
    <div id={id} className="card scroll-mt-28 text-navy-900 shadow-xl">
      {children}
    </div>
  );
}

/** The form inside the card: the controls row, then the fields row. */
export const searchForm = "grid gap-4 p-4 sm:p-6";

/** Controls row: choice pills at the start, toggles and pill pickers at the end. Wraps on phones. */
export const controlsRow = "flex flex-wrap items-center justify-between gap-3";
export const controlsEnd = "flex flex-wrap items-center gap-x-4 gap-y-2 text-sm";
/** Pill pickers that stay together at the end of the controls row (travellers and cabin, guests and hotel level). */
export const pillGroup = "flex flex-wrap items-center gap-2";

/** A checkbox in the controls row (direct flights, flexible dates). */
export function CheckToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-navy-900" /> {label}
    </label>
  );
}

/** Field box used across the searches: small label on top, value underneath. */
export const boxClass =
  "relative block w-full rounded-xl border bg-white px-3 py-2 text-start transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30";
export const boxBorder = (invalid?: boolean) => (invalid ? "border-red-500" : "border-slate-300 hover:border-slate-400");
export const boxLabel = "block text-xs font-medium text-slate-500";
export const boxInput = "w-full min-w-0 bg-transparent text-[15px] text-navy-900 outline-none placeholder:text-slate-500";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-red-600">
      {message}
    </p>
  );
}

/** The submit button at the end of a search row, as tall as the field boxes beside it. */
export const searchButton = "btn-primary w-full whitespace-nowrap px-7 lg:h-[3.625rem] lg:w-auto";

/** A compact pill in the controls row (travellers, cabin, room sharing). */
export const pillTrigger =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-navy-900 hover:border-slate-400";

/**
 * One-of-several pills at the start of the controls row: trip type (flights), stay (hotels), nights (Umrah),
 * trip type (tours), popular countries (visa). showLegend prints the legend before the pills.
 */
export function ChoicePills<T extends string>({ legend, showLegend, name, options, value, onChange }: { legend: string; showLegend?: boolean; name: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">{legend}</legend>
      {showLegend ? <span className="me-1 text-sm font-medium text-slate-500" aria-hidden>{legend}</span> : null}
      {options.map(([v, l]) => (
        <label
          key={v}
          className="cursor-pointer rounded-full border border-slate-300 px-4 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:border-logo-navy has-[:checked]:border-logo-navy has-[:checked]:bg-logo-navy has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40"
        >
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" /> {l}
        </label>
      ))}
    </fieldset>
  );
}

/** A native select as a pill in the controls row (cabin class, room sharing). */
export function PillSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly { value: string; label: string }[] }) {
  return (
    <label className="relative inline-flex items-center rounded-full border border-slate-300 bg-white hover:border-slate-400 focus-within:ring-2 focus-within:ring-brand/30">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer appearance-none rounded-full bg-transparent py-1.5 ps-3.5 pe-8 text-sm font-medium text-navy-900 outline-none">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3 size-3.5 text-slate-500" aria-hidden />
    </label>
  );
}

/** "January 2027" for this month and the next ones. Built in the browser when a list opens, so a static page never shows past months. */
export function upcomingMonths(count = 12): string[] {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i, 1).toLocaleString("en-GB", { month: "long", year: "numeric" }));
}

/** Cities in Pakistan that our Umrah packages and the hotel + flight search fly from. Kept in English: the team reads them. */
export const DEPARTURE_CITIES = ["Lahore", "Karachi", "Islamabad", "Multan", "Faisalabad", "Sialkot", "Peshawar"];

/** "1 Traveller" / "3 Travellers" */
export const travellersText = (n: number, t: { traveller: string; travellers: string }) => `${n} ${n === 1 ? t.traveller : t.travellers}`;

/** "2 adult(s), 1 child(ren)" for the enquiry, in English for the team. */
export const paxText = (adults: number, children: number, infants = 0) =>
  [`${adults} adult(s)`, children ? `${children} child(ren)` : "", infants ? `${infants} infant(s)` : ""].filter(Boolean).join(", ");
