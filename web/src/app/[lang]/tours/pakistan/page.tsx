import { redirect } from "next/navigation";
import { getLocale } from "@/lib/dictionaries";
import { href } from "@/lib/i18n";

// /tours/pakistan lists domestic tours on the main tours page.
export default async function PakistanTours() {
  redirect(`${href(await getLocale(), "/tours")}#pakistan`);
}
