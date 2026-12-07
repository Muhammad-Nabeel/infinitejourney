"use client";

import { useState } from "react";
import { inputCls } from "../settings/ui";

/** Text field with a live character count, red when outside min–max. Empty is allowed (= the default). */
export function CountedField({ name, defaultValue, placeholder, min = 0, max, rows }: { name: string; defaultValue: string; placeholder: string; min?: number; max: number; rows?: number }) {
  const [value, setValue] = useState(defaultValue);
  const n = value.trim().length;
  const bad = n > 0 && (n < min || n > max);
  const props = { name, value, placeholder, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(e.target.value), className: inputCls };
  return (
    <span className="block">
      {rows ? <textarea rows={rows} {...props} /> : <input {...props} />}
      <span className={`mt-1 block text-xs ${bad ? "font-semibold text-red-700" : "text-slate-500"}`}>
        {n ? `${n} characters` : "Empty: the default is used"} ({min ? `${min}–${max}` : `max ${max}`})
      </span>
    </span>
  );
}
