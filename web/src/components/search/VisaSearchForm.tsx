"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Stamp } from "lucide-react";
import type { Dictionary } from "@/lib/dictionaries/en";
import { track } from "@/lib/client";
import { OptionField } from "./OptionField";
import { ChoicePills, controlsRow, searchButton, searchForm } from "./styles";

/** value = the visa page's path, in the page's language */
type VisaChoice = { value: string; label: string; hint?: string };

type Props = {
  s: Dictionary["visaSearch"];
  visas: VisaChoice[];
  /** A few countries as one-click choices in the controls row (short names). */
  popular: VisaChoice[];
};

/**
 * The visa search, built like the flight search: popular countries at the start of the controls row, then the
 * country field and the button. As on EasyTrip, the destination is the only choice: the visa page lists the documents,
 * fee and steps. A search never creates a ?query URL (§7 rule 15); every country is also linked in the grid below.
 */
export function VisaSearchForm({ s, visas, popular }: Props) {
  const router = useRouter();
  const id = `${useId()}-country`;
  const [path, setPath] = useState("");
  const [error, setError] = useState("");

  function choose(next: string) {
    setPath(next);
    setError("");
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!path) {
      setError(s.errCountry);
      document.getElementById(id)?.focus();
      return;
    }
    track("search_visa", { country: path });
    router.push(path);
  }

  return (
    <form onSubmit={submit} noValidate className={searchForm}>
      {popular.length ? (
        <div className={controlsRow}>
          <ChoicePills legend={s.popular} showLegend name="visa" value={path} onChange={choose} options={popular.map((p) => [p.value, p.label] as const)} />
        </div>
      ) : null}

      {/* Fields row: country | button */}
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
        <OptionField id={id} label={s.goingTo} icon={<Stamp className="size-4" />} value={path} placeholder={s.placeholder} options={visas} onChange={choose} error={error} />
        <button type="submit" className={searchButton}>
          {s.submit} <ArrowRight className="btn-arrow size-5" aria-hidden />
        </button>
      </div>
    </form>
  );
}
