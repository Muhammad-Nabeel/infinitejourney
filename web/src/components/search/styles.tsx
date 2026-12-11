/** Field box used across the flight search: small label on top, value underneath. */
export const boxClass =
  "relative block w-full rounded-xl border bg-white px-3 py-2 text-start transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30";
export const boxBorder = (invalid?: boolean) => (invalid ? "border-red-500" : "border-slate-300 hover:border-slate-400");
export const boxLabel = "block text-xs font-medium text-slate-500";
export const boxInput = "w-full min-w-0 bg-transparent text-[15px] text-navy-900 outline-none placeholder:text-slate-400";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-red-600">
      {message}
    </p>
  );
}

/** The submit button at the end of a search row, as tall as the field boxes beside it. */
export const searchButton = "btn-primary w-full whitespace-nowrap px-7 lg:h-[3.625rem] lg:w-auto";

/** A native select dressed as a field box. */
export function SelectBox({ label, icon, children, ...props }: { label: string; icon?: React.ReactNode } & React.ComponentProps<"select">) {
  return (
    <label className={`${boxClass} ${boxBorder()}`}>
      <span className={boxLabel}>{label}</span>
      <span className="flex items-center gap-2">
        {icon ? <span className="shrink-0 text-slate-500" aria-hidden>{icon}</span> : null}
        <select {...props} className={`${boxInput} -ms-1 cursor-pointer`}>{children}</select>
      </span>
    </label>
  );
}

/** A native input (month, number) dressed as a field box. */
export function InputBox({ label, icon, ...props }: { label: string; icon?: React.ReactNode } & React.ComponentProps<"input">) {
  return (
    <label className={`${boxClass} ${boxBorder()}`}>
      <span className={boxLabel}>{label}</span>
      <span className="flex items-center gap-2">
        {icon ? <span className="shrink-0 text-slate-500" aria-hidden>{icon}</span> : null}
        <input {...props} className={boxInput} />
      </span>
    </label>
  );
}
