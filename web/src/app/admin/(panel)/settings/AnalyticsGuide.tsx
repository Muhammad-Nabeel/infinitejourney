/** Setup instructions under Site Analytics: the GTM tags, events and the Flights example. */

const code = "rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-navy-900";
const th = "p-2 text-left font-medium text-slate-600";
const td = "border-t border-slate-200 p-2 align-top";

const ga4Tags = [
  ["Google Tag - GA4", "Google tag with Measurement ID", "All Pages"],
  ["GA4 Event - Ecommerce", "GA4 Event, event name {{Event}}", "CE - GA4 ecommerce events"],
  ["GA4 Event - Standard", "GA4 Event, event name {{Event}}", "CE - GA4 standard events"],
];

const events = ["view_item", "select_item", "begin_checkout", "add_payment_info", "purchase", "search", "payment_page_viewed", "generate_lead", "contact_click", "sign_up"];

const flightSteps = [
  ["Flight search submitted", "trip_type, origin, destination, dates, cabin_class, passengers"],
  ["Book clicked on a result", "ecommerce (value, currency, items), stops"],
  ["Passenger details submitted", "ecommerce, trip_type, passenger_count"],
  ["Payment page opened", "trip_type, origin, destination, value, currency"],
  ["Pay clicked with a payment method", "ecommerce incl. payment_type"],
  ["Booking request saved (Cash on Delivery / Pay at Branch)", "ecommerce incl. transaction_id (booking reference)"],
  ["Flight enquiry form sent", "item_name"],
];

const dimensions = ["lead_type", "lead_source", "search_type", "trip_type", "origin", "destination", "cabin_class", "method", "search_surface", "tour_type", "visa_type"];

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
        Setup instructions <span className="text-sm font-normal text-slate-500">(tags, events and how to test)</span>
      </summary>
      <div className="space-y-6 border-t border-slate-200 px-5 py-5 text-sm text-slate-700">
        <div>
          <h3 className="font-semibold text-navy-900">Tags that cover every service (GA4)</h3>
          <div className="mt-2">
            <Table head={["Tag", "Type", "Trigger"]} rows={ga4Tags} />
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-navy-900">Events tracked</h3>
          <p className="mt-2 flex flex-wrap gap-1.5">
            {events.map((e) => <code key={e} className={code}>{e}</code>)}
          </p>
          <p className="mt-2 text-xs text-slate-500">Services: Flights · Hotels · Umrah · Tours · Visa · Contact · Sign-up</p>
        </div>

        <div>
          <h3 className="font-semibold text-navy-900">Example: Flights</h3>
          <p className="mt-1">The full funnel from search to confirmed booking request, plus the enquiry form.</p>
          <div className="mt-2">
            <Table head={["Step", "Parameters sent"]} rows={flightSteps} />
          </div>
          <ul className="mt-3 list-disc space-y-2 ps-5">
            <li>
              <strong>GTM triggers:</strong> <code className={code}>CE - Flight booking (purchase)</code>: Custom Event equals <code className={code}>purchase</code>.{" "}
              <code className={code}>CE - Lead - Flight enquiry</code>: Custom Event equals <code className={code}>generate_lead</code> AND{" "}
              <code className={code}>lead_type</code> equals <code className={code}>flight</code>.
            </li>
            <li>
              <strong>GTM tags for this service:</strong> GA4 is already handled by the Standard and Ecommerce tags. Add Google Ads Conversion Tracking on the
              purchase trigger (value, currency and order ID from the data layer) and on the flight-enquiry lead trigger.
            </li>
            <li>
              <strong>GA4 key events:</strong> create <code className={code}>lead_flight</code> (event_name = <code className={code}>generate_lead</code> AND
              lead_type = <code className={code}>flight</code>) under Admin → Events, then mark it as a key event. Keep &quot;Copy parameters from the source
              event&quot; ticked.
            </li>
            <li>
              <strong>How to test:</strong> search a flight → book a result → fill passengers → choose Pay at Branch or Cash on Delivery → confirm. Expect all six
              funnel events, then <code className={code}>purchase</code>. Test bookings are saved for real in Bookings, so delete them afterwards.
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-navy-900">GA4 custom dimensions</h3>
          <p className="mt-1">Admin → Custom definitions, event scope:</p>
          <p className="mt-2 flex flex-wrap gap-1.5">
            {dimensions.map((d) => <code key={d} className={code}>{d}</code>)}
          </p>
          <p className="mt-2">With Lead type registered, lead reports can be split into Flight, Hotel, Umrah, Tour, Visa and Contact.</p>
        </div>

        <p className="rounded-lg bg-amber-50 p-3 text-amber-900 ring-1 ring-amber-200">
          <strong>Not tracked yet:</strong> hotel, Umrah, tour and visa searches; package page views; online card payments (<code className={code}>purchase</code> fires
          only for Cash on Delivery and Pay at Branch).
        </p>
      </div>
    </details>
  );
}
