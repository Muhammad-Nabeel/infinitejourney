/**
 * Live deals and group departures, shown on the homepage strip and /deals.
 * Add a row when you have real group seats. Remove it when it sells out or expires.
 * Example:
 * { id: "lhe-jed-14feb", title: "Umrah group: 14 nights", route: "Lahore → Jeddah", airline: "Saudia",
 *   date: "2027-02-14", priceFromPKR: 385000, sharing: "quad", seatsLeft: 8, kind: "umrah" }
 * Deals whose date has passed are hidden automatically.
 */
export type Deal = {
  id: string;
  title: string;
  route: string;
  airline: string;
  date: string; // YYYY-MM-DD
  priceFromPKR: number;
  sharing?: "double" | "triple" | "quad";
  seatsLeft: number;
  kind: "flight" | "umrah" | "tour";
};

export const deals: Deal[] = [];

export const activeDeals = (today = new Date()) =>
  deals.filter((d) => new Date(d.date) >= new Date(today.toDateString())).sort((a, b) => a.date.localeCompare(b.date));
