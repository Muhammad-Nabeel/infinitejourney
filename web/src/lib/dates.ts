/** "29 November 2026" from a YYYY-MM-DD date, the same on every server (read as UTC, so it never shifts a day). */
export const formatDay = (iso: string, month: "long" | "short" = "long") =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });
