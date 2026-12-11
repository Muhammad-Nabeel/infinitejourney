"use client";

import { useState } from "react";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { boxBorder, boxClass, boxLabel } from "./styles";

export type CountRow = {
  key: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
};

type Props = {
  id: string;
  /** Small label on top of the box; leave out for the compact pill used in the flight controls row. */
  label?: string;
  summary: string;
  icon: React.ReactNode;
  rows: CountRow[];
  labels: { increase: string; decrease: string; done: string };
  variant?: "box" | "pill";
};

/** Travellers / rooms picker: a box (or pill) that opens a panel of − / + steppers. */
export function CountPopover({ id, label, summary, icon, rows, labels, variant = "box" }: Props) {
  const [open, setOpen] = useState(false);
  const trigger =
    variant === "pill"
      ? "inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-navy-900 hover:border-slate-400"
      : `${boxClass} ${boxBorder()}`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" id={id} className={`${trigger} cursor-pointer focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none`}>
          {variant === "box" ? (
            <>
              {label ? <span className={boxLabel}>{label}</span> : null}
              <span className="flex items-center gap-2">
                <span className="shrink-0 text-slate-500" aria-hidden>{icon}</span>
                <span className="truncate text-[15px] font-medium text-navy-900">{summary}</span>
                <ChevronDown className="ms-auto size-4 shrink-0 text-slate-500" aria-hidden />
              </span>
            </>
          ) : (
            <>
              <span className="text-slate-500" aria-hidden>{icon}</span>
              {summary}
              <ChevronDown className="size-3.5 text-slate-500" aria-hidden />
            </>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={label ?? summary} className="w-72">
        <ul className="divide-y divide-slate-100">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center justify-between gap-3 py-2.5">
              <span>
                <span className="block text-sm font-semibold text-navy-900">{r.label}</span>
                {r.hint ? <span className="block text-xs text-slate-500">{r.hint}</span> : null}
              </span>
              <span className="flex items-center gap-2">
                <StepButton label={`${labels.decrease}: ${r.label}`} disabled={r.value <= r.min} onClick={() => r.onChange(Math.max(r.min, r.value - 1))}>
                  <Minus className="size-4" aria-hidden />
                </StepButton>
                <output aria-live="polite" className="w-6 text-center text-[15px] font-semibold tabular-nums text-navy-900">{r.value}</output>
                <StepButton label={`${labels.increase}: ${r.label}`} disabled={r.value >= r.max} onClick={() => r.onChange(Math.min(r.max, r.value + 1))}>
                  <Plus className="size-4" aria-hidden />
                </StepButton>
              </span>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setOpen(false)} className="mt-2 w-full rounded-full bg-navy-900 py-2 text-sm font-semibold text-white hover:brightness-125">
          {labels.done}
        </button>
      </PopoverContent>
    </Popover>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-full border border-slate-300 text-navy-900 transition-colors hover:border-brand hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-300 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
