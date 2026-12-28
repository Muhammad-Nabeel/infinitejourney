"use client";

import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { boxBorder, boxClass, boxInput, boxLabel, FieldError } from "./styles";

export type CountryOption = { code: string; name: string; hint?: string; popular?: boolean };

type Props = {
  id: string;
  label: string;
  countries: CountryOption[];
  /** The chosen country's code, or "". */
  value: string;
  onChange: (code: string) => void;
  placeholder: string;
  noResults: string;
  popularLabel: string;
  error?: string;
};

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/**
 * Country search box, built like AirportField: focusing it shows the popular countries; typing matches the start of
 * any word of the name ("kingdom" finds United Kingdom), or the ISO code. Keyboard: arrows, Enter, Escape.
 */
export function CountryField({ id, label, countries, value, onChange, placeholder, noResults, popularLabel, error }: Props) {
  const chosen = countries.find((c) => c.code === value);
  const [text, setText] = useState(chosen?.name ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = `${id}-list`;
  const errId = `${id}-error`;

  const results = useMemo(() => {
    if (!open) return [];
    const q = norm(text);
    if (!q || q === norm(chosen?.name ?? "\0")) return countries.filter((c) => c.popular);
    return countries
      .filter((c) => c.code.toLowerCase() === q || norm(c.name).split(/[\s-]+/).some((w) => w.startsWith(q)) || norm(c.name).startsWith(q))
      .slice(0, 12);
  }, [open, text, countries, chosen]);
  const showList = open && (results.length > 0 || text.trim().length > 0);

  function pick(i: number) {
    const c = results[i];
    if (!c) return;
    setText(c.name);
    onChange(c.code);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") return setOpen(false);
    if (!showList || !results.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % results.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i - 1 + results.length) % results.length); }
    else if (e.key === "Enter") { e.preventDefault(); pick(active); }
  }

  return (
    <div className="min-w-0 flex-1">
      <div className={`${boxClass} ${boxBorder(Boolean(error))}`}>
        <label htmlFor={id} className={boxLabel}>{label}</label>
        <div className="flex items-center gap-2">
          <span className="shrink-0 text-slate-500" aria-hidden><MapPin className="size-4" /></span>
          <input
            id={id}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
              setActive(0);
              // Typing clears the choice until a country is picked again; an exact name still counts.
              const exact = countries.find((c) => norm(c.name) === norm(e.target.value));
              onChange(exact?.code ?? "");
            }}
            onKeyDown={onKeyDown}
            onBlur={() => setOpen(false)}
            onFocus={(e) => { e.target.select(); setOpen(true); setActive(0); }}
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
          <ul id={listId} role="listbox" aria-label={!text.trim() ? popularLabel : undefined} className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 min-w-[16rem] overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
            {!text.trim() || norm(text) === norm(chosen?.name ?? "\0") ? (
              <li role="presentation" className="px-3 pt-1.5 pb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">{popularLabel}</li>
            ) : null}
            {results.length ? (
              results.map((c, i) => (
                <li
                  key={c.code}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // mousedown, not click: runs before the input's blur closes the list
                  onMouseDown={(e) => { e.preventDefault(); pick(i); }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-2.5 ${i === active ? "bg-accent-soft" : ""}`}
                >
                  <span className="font-semibold text-navy-900">{c.name}</span>
                  {c.hint ? <span className="text-xs text-slate-500">{c.hint}</span> : null}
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
