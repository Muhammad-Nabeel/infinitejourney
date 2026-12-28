"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ShieldCheck } from "lucide-react";
import { href, type Locale } from "@/lib/i18n";
import { coverAmount, durationLabel, listPrice, meetsSchengenMinimum, type InsuranceDuration, type InsurancePlan, type InsuranceType } from "@/lib/insurance";
import { Amount } from "./Amount";

type Match = { plan: InsurancePlan; price: number };
type Choice = { code: string; label: string };

/** One group of radio buttons in the sidebar; left out when there is nothing to choose between. */
function Filter({ name, title, options, selected, busy, onChange }: { name: string; title: string; options: Choice[]; selected: string; busy?: boolean; onChange: (code: string) => void }) {
  if (options.length < 2) return null;
  return (
    <fieldset disabled={busy} className="min-w-0">
      <legend className="mb-2 w-full rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold">{title}</legend>
      <div className="flex flex-wrap gap-x-5 lg:block">
        {options.map((o) => (
          <label key={o.code || "all"} className="flex cursor-pointer items-center gap-2.5 px-1 py-1.5 text-sm text-slate-700 hover:text-navy-900 has-[:checked]:font-semibold has-[:checked]:text-navy-900">
            <input type="radio" name={name} checked={selected === o.code} onChange={() => onChange(o.code)} className="size-4 accent-logo-navy" /> {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * The plans for one search with their filters, as EasyTrip's insurance-results.tsx. Duration and type run the search
 * again, because plans are priced for each of them; vendor and medical cover filter the list on the page. "Book" opens
 * /travel-insurance/book with the plan and the search.
 */
export function InsuranceResults({ matches, duration, type, query, durations, types, schengen, locale }: {
  matches: Match[];
  duration: InsuranceDuration;
  type: InsuranceType;
  /** The search, passed on to the booking page. */
  query: string;
  /** Lengths and types that have a plan for this country. */
  durations: Choice[];
  types: Choice[];
  /** The destination asks for a Schengen visa: plans that meet its cover rule are marked. */
  schengen: boolean;
  locale: Locale;
}) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [insurer, setInsurer] = useState("");
  const [cover, setCover] = useState("");

  const all = { code: "", label: "All" };
  const insurers = [...new Set(matches.map((m) => m.plan.insurer))].sort();
  const covers = [...new Set(matches.map((m) => m.plan.coverage))].sort((a, b) => coverAmount(a) - coverAmount(b));
  const shown = matches.filter((m) => (!insurer || m.plan.insurer === insurer) && (!cover || m.plan.coverage === cover));

  function search(key: "duration" | "type", value: string) {
    const q = new URLSearchParams(query);
    q.set(key, value);
    startTransition(() => router.push(href(locale, `/travel-insurance/search?${q}`), { scroll: false }));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div className="card h-fit space-y-5 p-4">
        <Filter name="duration" title="Duration" options={durations} selected={duration} busy={busy} onChange={(v) => search("duration", v)} />
        <Filter name="type" title="Type" options={types} selected={type} busy={busy} onChange={(v) => search("type", v)} />
        <Filter name="vendor" title="Insurer" options={insurers.length > 1 ? [all, ...insurers.map((x) => ({ code: x, label: x }))] : []} selected={insurer} onChange={setInsurer} />
        <Filter name="cover" title="Medical cover" options={covers.length > 1 ? [all, ...covers.map((x) => ({ code: x, label: x }))] : []} selected={cover} onChange={setCover} />
      </div>

      <section aria-labelledby="plans-title" aria-busy={busy} className={`min-w-0 transition-opacity ${busy ? "opacity-60" : ""}`}>
        <h2 id="plans-title" className="text-xl font-semibold" aria-live="polite">{busy ? "Updating plans…" : `${shown.length} plan${shown.length === 1 ? "" : "s"} found`}</h2>
        <ul className="mt-5 space-y-4">
          {shown.map(({ plan, price }) => {
            const list = listPrice(plan, duration, type) ?? price;
            return (
              <li key={plan.id} className="card transition duration-200 hover:border-brand/40 hover:shadow-md">
                <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:items-center">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-600">{plan.insurer}</p>
                    <h3 className="text-xl font-semibold">{plan.name} plan</h3>
                    <p className="mt-1.5 text-lg font-bold">{plan.coverage} <span className="text-sm font-normal text-slate-600">medical cover</span></p>
                    {schengen && meetsSchengenMinimum(plan) ? (
                      <p className="chip mt-2 border-brand/25 bg-accent-soft py-0.5 text-xs text-brand-dark"><ShieldCheck className="size-3.5" aria-hidden /> Above the EUR 30,000 Schengen minimum</p>
                    ) : null}
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="text-slate-600">Validity</dt><dd className="font-medium">{durationLabel(duration)}</dd>
                    <dt className="text-slate-600">Plan</dt><dd className="font-medium">{type === "family" ? "Family" : "Individual"}</dd>
                    <dt className="text-slate-600">Price</dt><dd className="font-medium">{type === "family" ? "Per family" : "Per person"}</dd>
                  </dl>
                  <div className="flex items-center justify-between gap-5 md:flex-col md:items-end">
                    <div className="md:text-end">
                      {list > price ? <p className="text-sm text-slate-500 line-through"><Amount value={list} currency={plan.currency} /></p> : null}
                      <p className="text-2xl font-bold whitespace-nowrap"><Amount value={price} currency={plan.currency} /></p>
                      {plan.discount_percent ? <p className="text-sm font-semibold text-wa-dark">{plan.discount_percent}% discount</p> : null}
                    </div>
                    <Link rel="nofollow" href={href(locale, `/travel-insurance/book?plan=${encodeURIComponent(plan.id)}&${query}`)} aria-label={`Book the ${plan.name} plan`} className="btn-primary px-8">Book</Link>
                  </div>
                </div>
                {plan.features.length ? (
                  <details className="group/covers border-t border-slate-100">
                    <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-b-[var(--radius-card)] px-5 py-3 text-sm font-semibold text-brand-dark focus-visible:outline-2 focus-visible:outline-brand sm:px-6 [&::-webkit-details-marker]:hidden">
                      What the plan covers <ChevronDown className="size-4 transition-transform group-open/covers:rotate-180" aria-hidden />
                    </summary>
                    <PlanFeatures features={plan.features} className="grid gap-x-6 px-5 pt-1 pb-5 sm:grid-cols-2 sm:px-6" />
                  </details>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function PlanFeatures({ features, className = "" }: { features: InsurancePlan["features"]; className?: string }) {
  return (
    <ul className={`gap-y-2 text-sm text-slate-700 ${className}`}>
      {features.map((f) => (
        <li key={f.label} className="flex gap-2">
          <Check className="mt-0.5 size-4 shrink-0 text-wa-dark" aria-hidden />
          <span>{f.label}{f.value ? `: ${f.value}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}
