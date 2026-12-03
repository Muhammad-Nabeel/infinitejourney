/** Small form building blocks for the settings page (server components). */

export function Card({ title, description, children }: { title: string; description?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white ring-1 ring-slate-200">
      <header className="border-b border-slate-200 px-5 py-4">
        <h2 className="font-semibold text-navy-900">{title}</h2>
        {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
      </header>
      <div className="px-5 py-5">{children}</div>
    </section>
  );
}

export function Field({ label, hint, children, wide }: { label: string; hint?: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block text-sm ${wide ? "sm:col-span-2" : ""}`}>
      <span className="block font-medium text-navy-900">{label}</span>
      <span className="mt-1 block">{children}</span>
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

/** Password field that never shows the saved value; blank keeps it. */
export function SecretInput({ name, saved }: { name: string; saved: boolean }) {
  return <Input type="password" name={name} autoComplete="new-password" placeholder={saved ? "•••••••• saved" : ""} />;
}
export const secretHint = (saved: boolean) => (saved ? "A secret is saved. Leave blank to keep it." : undefined);

export function Check({ name, label, defaultChecked, hint, disabled }: { name: string; label: string; defaultChecked?: boolean; hint?: string; disabled?: boolean }) {
  return (
    <label className={`flex items-start gap-3 text-sm ${disabled ? "opacity-60" : ""}`}>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} disabled={disabled} className="mt-0.5 size-4 rounded border-slate-300 accent-brand" />
      <span>
        <span className="font-medium text-navy-900">{label}</span>
        {hint ? <span className="block text-xs text-slate-500">{hint}</span> : null}
      </span>
    </label>
  );
}

export function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

export function Actions({ children }: { children: React.ReactNode }) {
  return <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">{children}</div>;
}

export function Primary({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="submit" {...props} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800">
      {children}
    </button>
  );
}

export function Secondary({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="submit" {...props} className="rounded-lg px-4 py-2 text-sm font-semibold text-navy-900 ring-1 ring-slate-300 hover:bg-slate-50">
      {children}
    </button>
  );
}

export function Note({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "amber" }) {
  const cls = tone === "amber" ? "bg-amber-50 text-amber-900 ring-amber-200" : "bg-slate-50 text-slate-700 ring-slate-200";
  return <div className={`rounded-lg p-3 text-sm ring-1 ${cls}`}>{children}</div>;
}
