import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const leadStatuses = ["new", "quoted", "booked", "travelled", "lost"] as const;
export type LeadStatus = (typeof leadStatuses)[number];

export type Lead = {
  id: string;
  created_at: string;
  kind: string; // flights | umrah | hotels | visa | tours | contact | newsletter | ...
  page: string; // path the visitor was on
  locale: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  details: Record<string, string>;
  status: LeadStatus;
};

export type NewLead = Omit<Lead, "id" | "created_at" | "status">;

/*
 * Storage: Supabase (PostgreSQL) when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 * are set (see supabase/schema.sql). Otherwise a local JSON file, which is fine
 * for development and for a single VPS, but NOT for Vercel (read-only disk).
 */
const sbUrl = process.env.SUPABASE_URL;
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const useSupabase = Boolean(sbUrl && sbKey);
const file = path.join(process.cwd(), ".data", "leads.json");

async function sb(pathAndQuery: string, init: RequestInit = {}) {
  const res = await fetch(`${sbUrl}/rest/v1/${pathAndQuery}`, {
    ...init,
    headers: {
      apikey: sbKey!,
      Authorization: `Bearer ${sbKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res.json();
}

async function readFile(): Promise<Lead[]> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as Lead[];
  } catch {
    return [];
  }
}

async function writeFile(leads: Lead[]) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(leads, null, 2), "utf8");
}

export async function saveLead(input: NewLead): Promise<Lead> {
  const lead: Lead = { ...input, id: randomUUID(), created_at: new Date().toISOString(), status: "new" };
  if (useSupabase) {
    await sb("leads", { method: "POST", body: JSON.stringify(lead) });
  } else {
    const all = await readFile();
    all.unshift(lead);
    await writeFile(all);
  }
  await notifyStaff(lead).catch((e) => console.error("Lead email failed", e));
  return lead;
}

export async function listLeads(): Promise<Lead[]> {
  if (useSupabase) return (await sb("leads?select=*&order=created_at.desc&limit=500")) as Lead[];
  return readFile();
}

export async function setLeadStatus(id: string, status: LeadStatus) {
  if (useSupabase) {
    await sb(`leads?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
    return;
  }
  const all = await readFile();
  const lead = all.find((l) => l.id === id);
  if (lead) {
    lead.status = status;
    await writeFile(all);
  }
}

/** Email alert to staff via Resend when RESEND_API_KEY and LEAD_ALERT_EMAIL are set. */
async function notifyStaff(lead: Lead) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_ALERT_EMAIL;
  if (!key || !to) return;
  const lines = [
    `Type: ${lead.kind}`,
    `Page: ${lead.page}`,
    lead.name && `Name: ${lead.name}`,
    lead.phone && `Phone: ${lead.phone}`,
    lead.email && `Email: ${lead.email}`,
    ...Object.entries(lead.details).map(([k, v]) => `${k}: ${v}`),
  ].filter(Boolean);
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.LEAD_FROM_EMAIL ?? "Infinite Journey <onboarding@resend.dev>",
      to: [to],
      subject: `New ${lead.kind} enquiry from ${lead.page}`,
      text: lines.join("\n"),
    }),
  });
}
