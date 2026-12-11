import { leadRef, saveLead } from "@/lib/leads";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (str(body.website)) return Response.json({ ok: true });

  const kind = str(body.kind, 40) || "enquiry";
  const page = str(body.page, 300) || "/";
  const rawDetails = (body.details && typeof body.details === "object" ? body.details : {}) as Record<string, unknown>;
  const details: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawDetails).slice(0, 30)) {
    const value = typeof v === "number" || typeof v === "boolean" ? String(v) : str(v, 1000);
    if (value) details[str(k, 60)] = value;
  }

  try {
    const lead = await saveLead({
      kind,
      page,
      locale: str(body.locale, 5) || "en",
      name: str(body.name, 120) || null,
      phone: str(body.phone, 40) || null,
      email: str(body.email, 200) || null,
      details,
    });
    return Response.json({ ok: true, ref: leadRef(lead.id) });
  } catch (e) {
    console.error("Saving lead failed", e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
