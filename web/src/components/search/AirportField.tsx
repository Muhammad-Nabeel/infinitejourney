"use client";

import { useMemo, useState } from "react";
import { Plane } from "lucide-react";
import { airportLabel, searchAirports } from "@/data/airports";
import { boxBorder, boxClass, boxInput, boxLabel, FieldError } from "./styles";

type Props = {
  id: string;
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  noResults: string;
  error?: string;
};

/**
 * Airport search box: the list stays closed until the visitor types, then matches the airport code (LHE),
 * the city (Lahore), the airport name (Allama Iqbal) or the country. Keyboard: arrows, Enter, Escape.
 * Free text is still accepted for airports not in the list.
 */
export function AirportField({ id, label, icon, value, onChange, placeholder, noResults, error }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = `${id}-list`;
  const errId = `${id}-error`;
  const results = useMemo(() => (open ? searchAirports(value) : []), [open, value]);
  const showList = open && value.trim().length > 0;

  function pick(i: number) {
    const a = results[i];
    if (!a) return;
    onChange(airportLabel(a));
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!showList || !results.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % results.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i - 1 + results.length) % results.length); }
    else if (e.key === "Enter") { e.preventDefault(); pick(active); }
    else if (e.key === "Escape") { setOpen(false); }
  }

  return (
    <div className="min-w-0 flex-1">
      <div className={`${boxClass} ${boxBorder(Boolean(error))}`}>
        <label htmlFor={id} className={boxLabel}>{label}</label>
        <div className="flex items-center gap-2">
          <span className="shrink-0 text-slate-500" aria-hidden>{icon}</span>
          <input
            id={id}
            value={value}
            onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(0); }}
            onKeyDown={onKeyDown}
            onBlur={() => setOpen(false)}
            onFocus={(e) => e.target.select()}
            placeholder={placeholder}
            className={boxInput}
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showList}
            aria-controls={listId}
            aria-activedescendant={showList && results.length ? `${listId}-${active}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errId : undefined}
          />
        </div>
        {showList ? (
          <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 min-w-[18rem] overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
            {results.length ? (
              results.map((a, i) => (
                <li
                  key={a.code}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // mousedown, not click: runs before the input's blur closes the list
                  onMouseDown={(e) => { e.preventDefault(); pick(i); }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-start gap-3 px-3 py-2.5 ${i === active ? "bg-accent-soft" : ""}`}
                >
                  <Plane className="mt-1 size-4 shrink-0 text-slate-400" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-navy-900">{a.city}, {a.country}</span>
                    <span className="block text-sm leading-snug text-slate-600">{a.name}</span>
                  </span>
                  <span className="mt-0.5 shrink-0 rounded-md bg-navy-900 px-2 py-0.5 text-xs font-bold tracking-wide text-white">{a.code}</span>
                </li>
              ))
            ) : (
              <li className="px-3 py-2.5 text-sm text-slate-600">{noResults}</li>
            )}
          </ul>
        ) : null}
      </div>
      <FieldError id={errId} message={error} />
    </div>
  );
}
