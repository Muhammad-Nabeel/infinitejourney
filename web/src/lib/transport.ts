/* Transport search rules, shared by /transport and its form in the browser (Admin → Transport Locations, Vehicle Types, Transport Routes). */

export type TransportLocation = { id: string; name: string; city: string; kind: "airport" | "hotel" | "area" | "station" | "other" };
export type TransportVehicle = { id: string; name: string; seats: number; bags: number; image: string; image_alt: string };
export type TransportRoute = { id: string; from: TransportLocation; to: TransportLocation; bothWays: boolean; notes: string; checked: string | null; fares: { vehicle: TransportVehicle; price: number }[] };

/** The route a journey uses: the exact direction first, then a both-ways route the other way. */
export const findTransport = (routes: TransportRoute[], from: string, to: string) =>
  routes.find((r) => r.from.id === from && r.to.id === to) ?? routes.find((r) => r.bothWays && r.from.id === to && r.to.id === from);

/** Every pick-up a visitor can choose, or with `from` every drop-off it can go to. By city, then name. */
export function transportPlaces(routes: TransportRoute[], from?: string): TransportLocation[] {
  const found = new Map<string, TransportLocation>();
  for (const r of routes) {
    for (const [a, b] of r.bothWays ? [[r.from, r.to], [r.to, r.from]] : [[r.from, r.to]]) {
      if (from === undefined) found.set(a.id, a);
      else if (a.id === from) found.set(b.id, b);
    }
  }
  return [...found.values()].sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
}

/** Why a vehicle can't take this group, or "" when it can. */
export const vehicleMisfit = (v: Pick<TransportVehicle, "seats" | "bags">, passengers: number, bags: number) =>
  v.seats < passengers ? `Too small for ${passengers} passengers` : v.bags < bags ? `Takes ${v.bags} large ${v.bags === 1 ? "bag" : "bags"}` : "";
