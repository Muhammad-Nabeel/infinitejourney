"use client";

import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { WhatsAppIcon } from "../brand-icons";
import { track } from "@/lib/client";
import { parsePnr, STATUS } from "@/lib/pnr";

type Props = { airlines: Record<string, string>; airports: Record<string, string> };

export function PnrConverter({ airlines, airports }: Props) {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const segs = useMemo(() => parsePnr(text), [text]);

  const place = (c: string) => (airports[c] ? `${airports[c]} (${c})` : c);
  const lines = segs.map((s) => {
    const day = s.date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    return [
      `✈️ ${airlines[s.airline] ?? s.airline} ${s.airline} ${s.flight}${s.cls ? ` · Class ${s.cls}` : ""}`,
      `📅 ${day}`,
      `🛫 ${place(s.from)} ${s.dep}`,
      `🛬 ${place(s.to)} ${s.arr}${s.nextDay ? " (+1 day)" : ""}`,
      `Status: ${STATUS[s.status] ?? s.status}`,
    ].join("\n");
  });
  const output = lines.length ? `Your itinerary\n\n${lines.join("\n\n")}\n\nTimes are local. Please arrive at the airport 3 hours before international flights.` : "";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <label className="block">
        <span className="label">Paste the PNR / booking text (Amadeus or Sabre)</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          spellCheck={false}
          className="field font-mono text-sm"
          placeholder={" 1  EK 623 Y 15DEC 1 LHEDXB HK2  0450 0715\n 2  EK 001 Y 15DEC 1 DXBLHR HK2  0925 1325"}
        />
        <span className="mt-1 block text-xs text-slate-500">Nothing is uploaded: the conversion happens in your browser.</span>
      </label>
      <div>
        <span className="label">Clean itinerary</span>
        <pre className="card min-h-[18rem] whitespace-pre-wrap p-4 font-sans text-sm" dir="ltr">{output || (text ? "No flight segments recognised. Paste the segment lines from the PNR." : "Your itinerary will appear here.")}</pre>
        {output ? (
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={async () => {
                await navigator.clipboard.writeText(output);
                setCopied(true);
                track("tool_pnr_copy");
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              <Copy className="size-4" aria-hidden /> {copied ? "Copied" : "Copy"}
            </button>
            <a href={`https://wa.me/?text=${encodeURIComponent(output)}`} target="_blank" rel="noopener" className="btn-wa" onClick={() => track("tool_pnr_whatsapp")}>
              <WhatsAppIcon /> Share on WhatsApp
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}
