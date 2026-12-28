"use client";

import { lazy, Suspense, useMemo } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useLazyPopover } from "./lazy-popover";
import { boxBorder, boxClass, boxLabel, FieldError } from "./styles";

// Radix Popover loads when the field is first reached for (as for the travellers and date fields)
const loadPopover = () => import("./popover");
const PopoverPanel = lazy(() => loadPopover().then((m) => ({ default: m.PopoverPanel })));

export type Option = { value: string; label: string; hint?: string };

type Props = {
  id: string;
  label: string;
  icon: React.ReactNode;
  value: string;
  /** Text shown in the box; defaults to the chosen option's label, or the value itself. */
  display?: string;
  placeholder?: string;
  /** A list, or a function that builds it when the panel opens (for lists that depend on today, such as months). */
  options: Option[] | (() => Option[]);
  onChange: (value: string) => void;
  error?: string;
};

/**
 * A search field that opens a list of choices: departure city, month, hotel level, tour, length.
 * Looks like the flight search's date and travellers fields (label on top, icon, value). The choices are buttons
 * in a popover: Tab or the arrow keys move between them, Enter picks one, Escape closes and returns to the field.
 */
export function OptionField({ id, label, icon, value, display, placeholder, options, onChange, error }: Props) {
  const { open, setOpen, armed, trigger, panel } = useLazyPopover(loadPopover);
  const list = useMemo(() => (open ? (typeof options === "function" ? options() : options) : []), [open, options]);
  const shown = display ?? (typeof options === "function" ? undefined : options.find((o) => o.value === value)?.label) ?? value;
  const errId = `${id}-error`;
  const optId = (i: number) => `${id}-opt-${i}`;

  function onKeyDown(e: React.KeyboardEvent<HTMLUListElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(i + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
  }

  return (
    <div className="min-w-0">
      <button
        type="button"
        id={id}
        {...trigger}
        aria-describedby={error ? errId : undefined}
        className={`${boxClass} ${boxBorder(Boolean(error))} cursor-pointer focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none`}
      >
        <span className={boxLabel}>{label}</span>
        <span className="flex items-center gap-2">
          <span className="shrink-0 text-slate-500" aria-hidden>{icon}</span>
          <span dir="auto" className={`truncate text-[15px] ${shown ? "font-medium text-navy-900" : "text-slate-500"}`}>{shown || placeholder}</span>
          <ChevronDown className="ms-auto size-4 shrink-0 text-slate-500" aria-hidden />
        </span>
      </button>
      {armed ? (
        <Suspense fallback={null}>
          <PopoverPanel
            {...panel}
            label={label}
            className="w-[min(20rem,calc(100vw-1.5rem))] p-1.5"
            // Start on the chosen option, not the first one
            onOpenAutoFocus={(e) => {
              const i = list.findIndex((o) => o.value === value);
              const el = document.getElementById(optId(Math.max(0, i)));
              if (el) {
                e.preventDefault();
                el.focus();
              }
            }}
          >
            <ul className="max-h-80 overflow-y-auto" onKeyDown={onKeyDown}>
              {list.map((o, i) => {
                const picked = o.value === value;
                return (
                  <li key={o.value}>
                    <button
                      type="button"
                      id={optId(i)}
                      aria-pressed={picked}
                      onClick={() => {
                        onChange(o.value);
                        setOpen(false);
                      }}
                      className="flex w-full items-start gap-3 rounded-xl px-3 py-2 text-start transition-colors hover:bg-accent-soft focus-visible:bg-accent-soft focus-visible:outline-none aria-pressed:bg-accent-soft"
                    >
                      <span className="min-w-0 flex-1">
                        <span dir="auto" className="block font-semibold text-navy-900">{o.label}</span>
                        {o.hint ? <span dir="auto" className="block text-sm leading-snug text-slate-600">{o.hint}</span> : null}
                      </span>
                      {picked ? <Check className="mt-1 size-4 shrink-0 text-brand-dark" aria-hidden /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </PopoverPanel>
        </Suspense>
      ) : null}
      <FieldError id={errId} message={error} />
    </div>
  );
}
