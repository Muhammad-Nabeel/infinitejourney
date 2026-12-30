/** Economy baggage of one airline: a row per fare (Admin → Airline Partners). */
export function BaggageTable({ rows, label }: { rows: [string, string][]; /** What the table shows, for screen readers. */ label: string }) {
  return (
    <table aria-label={label} className="w-full border-collapse text-sm">
      <tbody>
        {rows.map(([fare, allowance]) => (
          <tr key={fare} className="border-b border-slate-200 last:border-0">
            <th scope="row" className="py-2 pe-4 text-start align-top font-medium whitespace-nowrap">{fare}</th>
            <td className="py-2 text-end align-top text-slate-700">{allowance}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
