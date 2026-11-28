/** Parses Amadeus / Sabre flight segment lines from a PNR into structured segments. */
export type Seg = { airline: string; flight: string; cls: string; date: Date; from: string; to: string; status: string; dep: string; arr: string; nextDay: boolean };

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export const STATUS: Record<string, string> = {
  HK: "Confirmed", KK: "Confirmed", TK: "Confirmed (time changed)", RR: "Reconfirmed", GK: "Confirmed", SS: "Sold",
  HL: "Waitlisted", WL: "Waitlisted", UN: "Not confirmed", UC: "Not confirmed", NO: "Cancelled", HX: "Cancelled",
};

/** "0450" | "450A" | "1215P" -> "04:50" */
export function pnrTime(t: string): string {
  const m = t.match(/^(\d{1,2})(\d{2})([APN])?$/);
  if (!m) return t;
  let h = +m[1];
  if (m[3] === "P" && h < 12) h += 12;
  if (m[3] === "A" && h === 12) h = 0;
  if (m[3] === "N") h = 12;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

/** "15DEC" -> the next such date (PNR dates have no year). */
export function pnrDate(d: string, now = new Date()): Date | null {
  const m = d.match(/^(\d{1,2})([A-Z]{3})$/);
  if (!m) return null;
  const mon = MONTHS.indexOf(m[2]);
  if (mon < 0) return null;
  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2);
  const dt = new Date(now.getFullYear(), mon, +m[1]);
  if (dt < cutoff) dt.setFullYear(dt.getFullYear() + 1);
  return dt;
}

// Amadeus:  1  EK 623 Y 15DEC 1 LHEDXB HK2  0450 0715  15DEC  E  EK/ABC123
// Sabre:    1 EK 623Y 15DEC M LHEDXB HK2   450A  715A /DCEK*ABC /E
const SEG = /^\s*\d{1,2}\s*[.\s]\s*([A-Z0-9]{2})\s*(\d{1,4})\s*([A-Z])?\s+(\d{1,2}[A-Z]{3})(?:\s+[A-Z1-7])?\s+([A-Z]{3})\s*([A-Z]{3})\s+([A-Z]{2})\d*\s+(?:\d\s+)?(\d{3,4}[APN]?)\s+(\d{3,4}[APN]?)(?:\s+(\+1|\d{1,2}[A-Z]{3}))?/;

export function parsePnr(text: string, now = new Date()): Seg[] {
  const out: Seg[] = [];
  for (const line of text.toUpperCase().split(/\r?\n/)) {
    const m = line.match(SEG);
    if (!m) continue;
    const d = pnrDate(m[4], now);
    if (!d) continue;
    const dep = pnrTime(m[8]);
    const arr = pnrTime(m[9]);
    const nextDay = Boolean(m[10] && m[10] !== m[4]) || arr < dep;
    out.push({ airline: m[1], flight: m[2], cls: m[3] ?? "", date: d, from: m[5], to: m[6], status: m[7], dep, arr, nextDay });
  }
  return out;
}
