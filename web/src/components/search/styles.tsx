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
