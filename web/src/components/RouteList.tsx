import { getDictionary } from "@/lib/dictionaries";
import { flagOf } from "@/lib/flags";
import { href, type Locale } from "@/lib/i18n";
import { routePath, routeSlug, type Route } from "@/lib/flights";
import { getFlights } from "@/lib/flights-data";
import { Price } from "./client/switchers";
import { LinkCard } from "./ij";

/**
 * Flight routes as cards, on every page that lists them: the destination's flag, the airport codes, the route in words
 * (the anchor text) and the flight time. With `airline` (IATA code) each card says how that airline flies the route.
 */
export async function RouteList({ routes: list, locale, airline, heading }: { routes: Route[]; locale: Locale; airline?: string; heading?: "h3" | "h4" }) {
  const [t, flights] = await Promise.all([getDictionary(), getFlights()]);
  return (
    <ul className="grid-even">
      {list.map((r) => {
        const v = flights.view(r);
        const own = v.airlineRows.find((a) => a.code === airline);
        const flight = !own ? v.timeText : own.nonStop ? ["Non-stop", r.duration].filter(Boolean).join(" · ") : "1 stop";
        return (
          <li key={routeSlug(r)}>
            <LinkCard
              heading={heading}
              href={href(locale, routePath(r))}
              flag={flagOf(v.to.country)}
              label={
                <span dir="ltr">
                  <abbr title={v.from.name} className="no-underline">{v.from.airport}</abbr> – <abbr title={v.to.name} className="no-underline">{v.to.airport}</abbr>
                </span>
              }
              title={t.home.routeLabel.replace("{from}", v.from.name).replace("{to}", v.to.name)}
              text={r.fareFromPKR ? <>{flight} · {t.common.from} <Price pkr={r.fareFromPKR} /></> : flight}
            />
          </li>
        );
      })}
    </ul>
  );
}
