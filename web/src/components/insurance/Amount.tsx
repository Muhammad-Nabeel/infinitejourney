import { money } from "@/lib/insurance";
import { Price } from "../client/switchers";

/** PKR goes through the site's currency switcher; any other currency is shown as stored. */
export function Amount({ value, currency }: { value: number; currency: string }) {
  return currency === "PKR" ? <Price pkr={value} /> : <>{money(value, currency)}</>;
}
