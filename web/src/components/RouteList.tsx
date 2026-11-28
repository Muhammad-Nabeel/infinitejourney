import Link from "next/link";
import { href } from "@/lib/i18n";
import { routeSlug, type Route } from "@/data/routes";
import { routePath, routeView } from "@/lib/route-helpers";
import { Price } from "./client/switchers";
export function RouteList({ routes: list, locale }: { routes: Route[]; locale: "en" | "ur" }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((r) => {
        const v = routeView(r);
        return (
          <li key={routeSlug(r)}>
            <Link href={href(locale, routePath(r))} className="card flex items-center justify-between gap-3 p-4 hover:border-brand hover:shadow-md">
              <span>
                <span className="block font-semibold">{v.from.name} → {v.to.name}</span>
                <span className="text-sm text-slate-500">{v.from.airport}–{v.to.airport} · {v.stopsText}{r.duration ? ` · ${r.duration}` : ""}</span>
              </span>
              {r.fareFromPKR ? <span className="text-sm font-semibold"><Price pkr={r.fareFromPKR} /></span> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
