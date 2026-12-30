/** Setup instructions under Site Analytics: what to choose, the events the site sends and how to test. */

const code = "rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-navy-900";
const th = "p-2 text-left font-medium text-slate-600";
const td = "border-t border-slate-200 p-2 align-top";

// Keep in step with the track() calls in the code.
const events = [
  ["search_flights", "Flight search submitted", "from, to, trip"],
  ["search_hotels", "Hotel search submitted", "city, stay"],
  ["search_tours", "Tour search submitted", "destination"],
  ["search_visa", "Visa search submitted", "country"],
  ["search_insurance", "Travel insurance search submitted", "country, duration, plan_type"],
  ["customize_umrah", "Umrah planner submitted", "nights"],
  ["generate_lead", "A request form was saved in Bookings", "lead_type, page"],
  ["newsletter_signup", "Newsletter form sent", "page"],
  ["whatsapp_click", "WhatsApp button or link clicked", "source or page"],
  ["phone_click", "Phone number clicked", "source or page"],
  ["tool_pnr_copy, tool_pnr_whatsapp", "PNR converter result copied or shared", "none"],
];

const gtmTags = [
  ["Google tag", "Google tag with the GA4 Measurement ID", "Initialization - All Pages"],
  ["GA4 event", "GA4 Event, event name {{Event}}, with the event parameters below", "Custom Event matching the pattern below (use regex matching)"],
];
const gtmPattern = "^(search_.+|customize_umrah|generate_lead|newsletter_signup|whatsapp_click|phone_click|tool_pnr_.+)$";

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg ring-1 ring-slate-200">
      <table className="w-full min-w-[480px] text-sm">
        <thead className="bg-slate-50">
          <tr>{head.map((h) => <th key={h} className={th}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>{r.map((c, i) => <td key={i} className={td}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AnalyticsGuide() {
  return (
    <details className="group mt-6 rounded-xl bg-white ring-1 ring-slate-200">
      <summary className="cursor-pointer list-none px-5 py-4 font-semibold text-navy-900">
        Tracking tag instructions <span className="text-sm font-normal text-slate-500">(which mode, events and how to test)</span>
      </summary>
      <div className="space-y-6 border-t border-slate-200 px-5 py-5 text-sm text-slate-700">
        <div>
          <h3 className="font-semibold text-navy-900">Which mode to choose</h3>
          <ul className="mt-2 list-disc space-y-2 ps-5">
            <li>
              <strong>Google Analytics 4:</strong> enter the Measurement ID (GA4 → Admin → Data streams) and save. Page views and every event below reach GA4 without
              any other setup.
            </li>
            <li>
              <strong>Google Tag Manager:</strong> choose this if you also run other tags, such as Google Ads. GA4 receives nothing until the two tags below are
              published in the container.
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-navy-900">Events the website sends</h3>
          <div className="mt-2">
            <Table head={["Event", "When", "Parameters"]} rows={events} />
          </div>
          <p className="mt-2">
            In GA4 → Admin → Events, mark <code className={code}>generate_lead</code> as a key event: it is a saved request with contact details. To split reports by
            service, register <code className={code}>lead_type</code> under Admin → Custom definitions (scope: Event).
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-navy-900">Tags for Google Tag Manager</h3>
          <div className="mt-2">
            <Table head={["Tag", "Type", "Trigger"]} rows={gtmTags} />
          </div>
          <p className="mt-2">
            Trigger pattern: <code className={`${code} break-all`}>{gtmPattern}</code>. Each parameter needs a Data Layer Variable with the same name.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-navy-900">How to test</h3>
          <p className="mt-1">
            Open the website in another tab, search a flight and click a phone number. Both show in GA4 → Reports → Realtime within a minute. The admin panel itself is
            never tracked.
          </p>
        </div>
      </div>
    </details>
  );
}
