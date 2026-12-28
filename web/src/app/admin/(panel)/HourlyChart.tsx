import type { Hour } from "@/lib/ga4";

const hourLabel = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? "AM" : "PM"}`;
const range = (h: number) => `${hourLabel(h)} – ${hourLabel(h + 1)}`;
const people = (n: number) => `${n.toLocaleString("en")} ${n === 1 ? "visitor" : "visitors"}`;

function duration(seconds: number) {
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60).toLocaleString("en")} hr${rest ? ` ${rest} min` : ""}`;
}

const TICK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 180, 300, 600];

/** Round axis values in minutes, at most five, that reach the tallest bar. */
function ticks(maxMinutes: number) {
  const step = TICK_STEPS.find((s) => maxMinutes / s <= 4) ?? Math.ceil(maxMinutes / 4 / 600) * 600;
  return Array.from({ length: Math.max(1, Math.ceil(maxMinutes / step)) + 1 }, (_, i) => i * step);
}

/** Time spent on the site by hour of the day, on a navy card. Hover shows an hour's numbers; the table lists them all. */
export function HourlyChart({ hours, timeZone }: { hours: Hour[]; timeZone: string }) {
  const peak = Math.max(...hours.map((h) => h.seconds));
  const peakHour = hours.findIndex((h) => h.seconds === peak);
  const axis = ticks(peak / 60);
  const top = axis[axis.length - 1] * 60;

  return (
    <div className="mt-4 flex flex-1 flex-col">
      <p className="text-sm text-white/80">
        Busiest hour: <strong className="font-semibold text-white">{range(peakHour)}</strong> ({duration(peak)})
      </p>

      <div aria-hidden className="mt-8 flex flex-1 flex-col text-[11px] text-white/60">
        <div className="relative ms-12 min-h-52 flex-1">
          {axis.map((minutes) => (
            <div key={minutes} className={`absolute inset-x-0 border-t ${minutes ? "border-white/10" : "border-white/40"}`} style={{ bottom: `${((minutes * 60) / top) * 100}%` }}>
              <span className="absolute end-full top-0 me-2 -translate-y-1/2 whitespace-nowrap tabular-nums">
                {minutes === 0 ? "0" : minutes % 60 === 0 ? `${(minutes / 60).toLocaleString("en")} hr` : `${minutes} min`}
              </span>
            </div>
          ))}
          <div className="absolute inset-0 grid grid-cols-24">
            {hours.map(({ seconds, visitors }, h) => (
              <div key={h} className="group relative flex h-full items-end px-px hover:bg-white/5">
                <div
                  className={`mx-auto w-full max-w-6 rounded-t group-hover:bg-white ${h === peakHour ? "bg-horizon-to" : "bg-[#4478b5]"}`}
                  style={{ height: `${(seconds / top) * 100}%`, minHeight: seconds > 0 ? 2 : 0 }}
                />
                <div className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-white px-2.5 py-1.5 text-xs text-slate-600 shadow-lg group-hover:block ${h < 12 ? "start-0" : "end-0"}`}>
                  <p className="text-sm font-semibold text-navy-900">{duration(seconds)}</p>
                  <p>{people(visitors)}</p>
                  <p>{range(h)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="ms-12 mt-2 grid grid-cols-24">
          {hours.map((_, h) => (
            <span key={h} className="flex justify-center whitespace-nowrap">
              {h % 4 === 0 ? <span className="w-0"><span className="inline-block -translate-x-1/2">{hourLabel(h)}</span></span> : null}
            </span>
          ))}
        </div>
        <p className="ms-12 mt-2 text-center">Hour of the day{timeZone ? ` (${timeZone.replace("_", " ")})` : ""}</p>
      </div>

      <details className="mt-3 text-xs text-white/80">
        <summary className="w-fit cursor-pointer rounded hover:text-white">Show as a table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto">
          <table className="w-full text-left">
            <thead><tr><th scope="col" className="py-1 font-semibold">Hour</th><th scope="col" className="py-1 text-right font-semibold">Visitors</th><th scope="col" className="py-1 pe-2 text-right font-semibold">Time spent</th></tr></thead>
            <tbody className="tabular-nums">
              {hours.map(({ seconds, visitors }, h) => (
                <tr key={h} className="border-t border-white/10"><th scope="row" className="py-1 font-normal">{range(h)}</th><td className="py-1 text-right">{visitors.toLocaleString("en")}</td><td className="py-1 pe-2 text-right">{duration(seconds)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
