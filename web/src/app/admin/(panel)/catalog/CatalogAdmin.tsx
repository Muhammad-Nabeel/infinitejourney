"use client";

import { Fragment } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { slugify, todayPk } from "@/lib/blog-rules";
import { catalogDef, fieldsOf, type CatalogKey, type CatalogRow, type Choice, type Field as FieldDef, type Refs, type RowColumn } from "@/lib/catalog";
import { formatDay } from "@/lib/dates";
import { MediaUrlInput } from "../media/MediaPicker";
import { addBtn, cardCls, Count, EditorBar, Field, headCls, iconBtn, labelCls, moveUp, removeAt, replaceAt, RowButtons, SeoFields, usePackages } from "../package-editor";
import { inputCls } from "../settings/ui";
import { moveCatalogRow, removeCatalogRow, saveCatalogRow, setCatalogRowActive } from "./actions";

/* The list and the editor of the ten sections in src/lib/catalog.ts. Lists and numbers are typed as text; check.ts reads them. */

type Row = Record<string, string>;
type Price = { vehicle_id: string; price_pkr: string };
type FieldValue = string | boolean | string[] | Row[] | Price[];
type Draft = { id: string | null; slug: string; is_active: boolean; seo_title: string; seo_description: string; values: Record<string, FieldValue> };

const text = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const joined = (v: unknown, by: string) => (Array.isArray(v) ? v.join(by) : text(v));

/** A stored value as it is typed; undefined = a new row. */
function toField(f: FieldDef, v: unknown): FieldValue {
  switch (f.kind) {
    case "lines":
      return joined(v, "\n");
    case "paras":
      return joined(v, "\n\n");
    case "check":
      return v === undefined ? (f.initial ?? false) : v === true;
    case "multi":
      return (v as string[]) ?? [];
    case "rows":
      return ((v as Record<string, unknown>[]) ?? []).map((r) => Object.fromEntries(f.columns.map((c) => [c.key, joined(r[c.key], "\n")])));
    case "prices":
      return ((v as { vehicle_id: string; price_pkr: number }[]) ?? []).map((p) => ({ vehicle_id: p.vehicle_id, price_pkr: String(p.price_pkr) }));
    case "select":
      return v === undefined ? (f.initial ?? "") : text(v);
    default:
      return text(v);
  }
}

const toDraft = (fields: FieldDef[], r?: CatalogRow): Draft => ({
  id: r?.id ?? null,
  slug: r?.slug ?? "",
  is_active: r?.is_active ?? false,
  seo_title: text(r?.seo_title),
  seo_description: text(r?.seo_description),
  values: Object.fromEntries(fields.map((f) => [f.key, toField(f, r?.[f.key])])),
});

/** A caption above a group of inputs, which a <label> can't hold. */
function Group({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className={labelCls}>{label}</p>
      <div className="mt-1.5">{children}</div>
      {hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

function RowsInput({ f, value, onChange }: { f: Extract<FieldDef, { kind: "rows" }>; value: Row[]; onChange: (v: Row[]) => void }) {
  const wide = f.columns.some((c) => c.kind);
  const cell = (r: Row, i: number, c: RowColumn) => {
    const props = { value: r[c.key], placeholder: c.label, "aria-label": `${c.label}, row ${i + 1}`, className: inputCls };
    const set = (v: string) => onChange(replaceAt(value, i, { [c.key]: v } as Partial<Row>));
    return c.kind ? <textarea key={c.key} {...props} rows={4} onChange={(e) => set(e.target.value)} /> : <input key={c.key} {...props} onChange={(e) => set(e.target.value)} />;
  };
  return (
    <>
      <ul className="space-y-3">
        {value.map((r, i) => (
          <li key={i} className="flex gap-2">
            <div className={`grid flex-1 gap-2 ${wide ? "" : "sm:auto-cols-fr sm:grid-flow-col"}`}>{f.columns.map((c) => cell(r, i, c))}</div>
            <RowButtons what="row" i={i} onUp={() => onChange(moveUp(value, i))} onRemove={() => onChange(removeAt(value, i))} />
          </li>
        ))}
      </ul>
      {value.length < f.items ? (
        <button type="button" onClick={() => onChange([...value, Object.fromEntries(f.columns.map((c) => [c.key, ""]))])} className={addBtn}><Plus className="size-4" /> {f.add}</button>
      ) : null}
    </>
  );
}

function Input({ f, value, values, refs, locked, onChange }: { f: FieldDef; value: FieldValue; values: Draft["values"]; refs: Refs; locked: boolean; onChange: (v: FieldValue) => void }) {
  const label = f.required === true ? `${f.label} *` : f.label;
  const { hint, placeholder } = f;
  const choices: readonly Choice[] = "options" in f ? (typeof f.options === "string" ? (refs[f.options] ?? []) : f.options) : [];
  const s = typeof value === "string" ? value : "";
  switch (f.kind) {
    case "text":
      return <Field label={label} hint={hint} count={<Count n={s.length} max={f.max} />}><input value={s} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} /></Field>;
    case "area":
      return <Field label={label} hint={hint} count={<Count n={s.length} max={f.max} />}><textarea value={s} placeholder={placeholder} rows={f.max > 1000 ? 8 : 3} onChange={(e) => onChange(e.target.value)} className={inputCls} /></Field>;
    case "lines":
      return <Field label={label} hint={hint ?? `One per line, up to ${f.items}.`}><textarea value={s} rows={5} onChange={(e) => onChange(e.target.value)} className={inputCls} /></Field>;
    case "paras":
      return <Field label={label} hint={hint}><textarea value={s} rows={9} onChange={(e) => onChange(e.target.value)} className={inputCls} /></Field>;
    case "number":
      return <Field label={label} hint={hint}><input value={s} inputMode="numeric" placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} /></Field>;
    case "date":
      return <Field label={label} hint={hint}><input type="date" value={s} max={f.past ? todayPk() : undefined} onChange={(e) => onChange(e.target.value)} className={inputCls} /></Field>;
    case "image":
      return <Group label={label} hint={hint}><MediaUrlInput value={s} onChange={onChange} ariaLabel={f.label} /></Group>;
    case "check":
      return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-brand" /> {f.label}</label>;
    case "select":
      return (
        <Field label={label} hint={locked ? "Locked: this page has been live." : hint}>
          <select value={s} disabled={locked} onChange={(e) => onChange(e.target.value)} className={`${inputCls} disabled:bg-slate-50`}>
            {f.initial === undefined ? <option value="">{f.required ? "Choose…" : "None"}</option> : null}
            {choices.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </Field>
      );
    case "multi": {
      const chosen = value as string[];
      const list = f.within ? choices.filter((c) => (values[f.within!] as string[]).includes(c.value)) : choices;
      return (
        <Group label={label} hint={hint}>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {list.map((c) => (
              <label key={c.value} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={chosen.includes(c.value)} onChange={(e) => onChange(e.target.checked ? [...chosen, c.value] : chosen.filter((x) => x !== c.value))} className="size-4 accent-brand" /> {c.label}
              </label>
            ))}
            {list.length ? null : <p className="text-sm text-slate-500">{f.within ? "Tick the airlines on this route first." : "Nothing to choose yet."}</p>}
          </div>
        </Group>
      );
    }
    case "rows":
      return <Group label={label} hint={hint}><RowsInput f={f} value={value as Row[]} onChange={onChange} /></Group>;
    case "prices": {
      const prices = value as Price[];
      return choices.length ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {choices.map((c) => (
            <Field key={c.value} label={c.label}>
              <input value={prices.find((p) => p.vehicle_id === c.value)?.price_pkr ?? ""} inputMode="numeric" onChange={(e) => onChange([...prices.filter((p) => p.vehicle_id !== c.value), { vehicle_id: c.value, price_pkr: e.target.value }])} className={inputCls} />
            </Field>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">Add a vehicle type in Vehicle Types first.</p>
      );
    }
  }
}

/** Short fields sit two in a row; the rest take the full width. */
const isShort = (f: FieldDef) => ["text", "number", "date", "select", "image"].includes(f.kind);

export function CatalogAdmin({ section, initial, refs, configured }: { section: CatalogKey; initial: CatalogRow[]; refs: Refs; configured: boolean }) {
  const def = catalogDef(section)!;
  const fields = fieldsOf(def);
  const { rows, editing, busy, run, open, close, saved, set, setSlug, notice } = usePackages<CatalogRow, Draft>(initial);
  const edit = (r: CatalogRow) => open(toDraft(fields, r), r.was_live === true);

  if (editing) {
    const d = editing.draft;
    const change = (f: FieldDef, v: FieldValue) =>
      set({ values: { ...d.values, [f.key]: v }, ...(f.key === def.slug?.from && !editing.slugTouched ? { slug: slugify(String(v)) } : {}) });
    const forShowing = fields.filter((f) => f.required === "shown").map((f) => f.label.toLowerCase());
    return (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const { values, ...rest } = d;
          run(() => saveCatalogRow(section, { ...values, ...rest }), saved);
        }}
      >
        <EditorBar what={def.one} many={def.many} isNew={!d.id} busy={busy} configured={configured} onClose={close} />
        {notice}
        {def.groups.map((g, n) => (
          <section key={g.title} className={cardCls}>
            <h2 className={headCls}>{g.title}</h2>
            {g.note ? <p className="mt-1 text-sm text-slate-600">{g.note}</p> : null}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {g.fields.filter((f) => !f.when || f.when(d.values)).map((f) => (
                <Fragment key={f.key}>
                  <div className={isShort(f) ? "" : "sm:col-span-2"}>
                    <Input f={f} value={d.values[f.key]} values={d.values} refs={refs} locked={editing.locked && (f.key === "from_city" || f.key === "to_city")} onChange={(v) => change(f, v)} />
                  </div>
                  {f.key === def.slug?.from ? (
                    <Field label="Address *" hint={editing.locked ? "Locked: this page has been live." : `${def.slug.prefix}${d.slug || "…"}`}>
                      <input value={d.slug} disabled={editing.locked} onChange={(e) => setSlug(e.target.value)} className={`${inputCls} disabled:bg-slate-50`} />
                    </Field>
                  ) : null}
                </Fragment>
              ))}
              {n === 0 ? (
                <label className="flex items-center gap-2 text-sm sm:col-span-2">
                  <input type="checkbox" checked={d.is_active} onChange={(e) => set({ is_active: e.target.checked })} className="size-4 accent-brand" /> Shown on the website{forShowing.length ? ` (needs: ${forShowing.join(", ")})` : ""}
                </label>
              ) : null}
            </div>
          </section>
        ))}
        {def.slug ? (
          <section className={cardCls}>
            <h2 className={headCls}>Search</h2>
            <SeoFields d={d} set={set} title="" titleHint="Empty = the standard title;" descriptionHint="Empty = made from the page's own text." />
          </section>
        ) : null}
      </form>
    );
  }

  const groups = [...Map.groupBy(rows, (r) => def.groupBy?.(r) ?? "")];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{rows.length} {rows.length === 1 ? def.one : def.many}, {rows.filter((r) => r.is_active).length} shown on the website.</p>
        <button type="button" onClick={() => open(toDraft(fields))} disabled={!configured} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
          <Plus className="size-4" /> Add {def.one}
        </button>
      </div>
      {notice}
      {rows.length ? (
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Name</th>
                {def.columns.map((c) => <th key={c.label} className="px-4 py-3 text-start font-semibold">{c.label}</th>)}
                {def.slug ? <th className="px-4 py-3 text-start font-semibold">Last updated</th> : null}
                <th className="px-4 py-3 text-center font-semibold">Shown</th>
                <th className="px-4 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            {groups.map(([title, group]) => (
              <tbody key={title} className="divide-y divide-slate-100 border-t border-slate-200 first-of-type:border-t-0">
                {title ? <tr><th colSpan={def.columns.length + (def.slug ? 4 : 3)} scope="rowgroup" className="bg-slate-50 px-4 py-2 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</th></tr> : null}
                {group.map((r, i) => {
                  const name = def.name(r, refs);
                  const page = def.page?.(r);
                  return (
                    <tr key={r.id} className={r.is_active ? "" : "bg-slate-50 text-slate-500"}>
                      <td className="px-4 py-2.5">
                        <button type="button" onClick={() => edit(r)} className="text-start font-semibold text-navy-900 hover:underline">{name}</button>
                        {page ? <span className="block text-xs text-slate-500">{page}</span> : null}
                      </td>
                      {def.columns.map((c) => <td key={c.label} className="px-4 py-2.5">{c.value(r, refs)}</td>)}
                      {def.slug ? <td className="px-4 py-2.5">{r.revised_on ? formatDay(r.revised_on, "short") : "—"}</td> : null}
                      <td className="px-4 py-2.5 text-center">
                        <input type="checkbox" checked={r.is_active} disabled={busy} onChange={(e) => { const on = e.target.checked; run(() => setCatalogRowActive(section, r.id, on)); }} aria-label={`${name}: shown`} className="size-4 cursor-pointer accent-brand disabled:cursor-default" />
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex justify-end gap-0.5">
                          <button type="button" className={iconBtn} disabled={busy || i === 0} onClick={() => run(() => moveCatalogRow(section, r.id, -1))} aria-label={`Move ${name} up`}><ArrowUp className="size-4" /></button>
                          <button type="button" className={iconBtn} disabled={busy || i === group.length - 1} onClick={() => run(() => moveCatalogRow(section, r.id, 1))} aria-label={`Move ${name} down`}><ArrowDown className="size-4" /></button>
                          {r.is_active && page ? <a href={page} target="_blank" rel="noopener" className={iconBtn} aria-label={`View ${name}`}><ExternalLink className="size-4" /></a> : null}
                          <button type="button" className={iconBtn} disabled={busy} onClick={() => edit(r)} aria-label={`Edit ${name}`}><Pencil className="size-4" /></button>
                          <button type="button" className={`${iconBtn} hover:text-red-700`} disabled={busy} onClick={() => confirm(`Delete ${name}? It is gone for good. Unticking "Shown" keeps it.`) && run(() => removeCatalogRow(section, r.id))} aria-label={`Delete ${name}`}>
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
      ) : configured ? (
        <p className={cardCls}>No {def.many} yet. Add the first one.</p>
      ) : null}
    </div>
  );
}
