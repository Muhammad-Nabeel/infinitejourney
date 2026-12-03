"use client";

import { useState } from "react";
import { inputCls } from "./ui";

/** A text input with preset buttons that fill it (Sabre base URL, SMTP port). */
export function PresetInput({
  name,
  defaultValue,
  presets,
  type = "text",
}: {
  name: string;
  defaultValue: string;
  presets: { label: string; value: string }[];
  type?: "text" | "number";
}) {
  const [value, setValue] = useState(defaultValue);
  return (
    <span className="block space-y-2">
      <span className="inline-flex rounded-lg bg-slate-100 p-0.5" role="group">
        {presets.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => setValue(p.value)}
            aria-pressed={value === p.value}
            className={`rounded-md px-3 py-1 text-xs font-medium ${value === p.value ? "bg-white text-navy-900 shadow-sm" : "text-slate-600 hover:text-navy-900"}`}
          >
            {p.label}
          </button>
        ))}
      </span>
      <input type={type} name={name} value={value} onChange={(e) => setValue(e.target.value)} className={inputCls} />
    </span>
  );
}
