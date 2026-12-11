"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { FaqItem } from "@/lib/service-faqs";
import { Field, Input, inputCls } from "../settings/ui";

/*
 * The FAQ rows of Admin → Site Pages → FAQ, as on EasyTrip: "Add FAQ" appends a row, "Remove" drops one.
 * It only edits the form: the rows post as q_0/a_0 … plus `rows`, which saveFaqs reads; nothing is
 * stored until the form is saved.
 */

const maxRows = 100; // saveFaqs reads at most 100 rows

let nextId = 0;
const withId = (f: FaqItem) => ({ ...f, id: nextId++ });

export function FaqListEditor({ initial }: { initial: FaqItem[] }) {
  const [rows, setRows] = useState(() => (initial.length ? initial : [{ q: "", a: "" }]).map(withId));
  const update = (id: number, patch: Partial<FaqItem>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{rows.length === 1 ? "1 question" : `${rows.length} questions`}</p>
        <button
          type="button"
          disabled={rows.length >= maxRows}
          onClick={() => setRows([...rows, withId({ q: "", a: "" })])}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-navy-900 transition hover:bg-slate-50 disabled:opacity-40"
        >
          <Plus className="size-4" /> Add FAQ
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
          No questions: saving now hides the FAQ section. Use Add FAQ to add one.
        </p>
      ) : (
        <ol className="space-y-4">
          {rows.map((f, i) => (
            <li key={f.id} className="grid gap-2 rounded-lg p-3 ring-1 ring-slate-200">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-navy-900">FAQ {i + 1}</span>
                <button
                  type="button"
                  onClick={() => setRows(rows.filter((r) => r.id !== f.id))}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="size-4" /> Remove
                </button>
              </div>
              <Field label="Question">
                <Input name={`q_${i}`} value={f.q} onChange={(e) => update(f.id, { q: e.target.value })} maxLength={200} />
              </Field>
              <Field label="Answer">
                <textarea name={`a_${i}`} rows={3} value={f.a} onChange={(e) => update(f.id, { a: e.target.value })} maxLength={1000} className={inputCls} />
              </Field>
            </li>
          ))}
        </ol>
      )}
      <input type="hidden" name="rows" value={rows.length} />
    </div>
  );
}
