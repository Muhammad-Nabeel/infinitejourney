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

/** Short reference shown to the customer and in /admin/bookings, e.g. "IJ-1A2B3C4D". */
export const leadRef = (id: string) => `IJ-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;

/*
 * Storage, in order of preference:
 * 1. Supabase (PostgreSQL) when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set (see supabase/schema.sql).
 * 2. Netlify Blobs when running on Netlify (no setup needed; Netlify's disk is read-only).
 * 3. A local JSON file (.data/leads.json) for development or a single VPS.
 */
const sbUrl = process.env.SUPABASE_URL;
const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const useSupabase = Boolean(sbUrl && sbKey);
const file = path.join(process.cwd(), ".data", "leads.json");

/** Netlify Blobs store, or null when not running on Netlify. */
async function blobStore() {
  if (useSupabase) return null;
  try {
    const { getStore } = await import("@netlify/blobs");
    return getStore({ name: "leads", consistency: "strong" });
  } catch {
    return null; // MissingBlobsEnvironmentError: not on Netlify
  }
}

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

/**
 * Saves a request. `emailDetails` replaces the details in the staff alert email when some of them (passport and CNIC
 * numbers) must stay in the database: staff read those in Admin → Bookings.
 */
export async function saveLead(input: NewLead, { emailDetails }: { emailDetails?: Record<string, string> } = {}): Promise<Lead> {
  const lead: Lead = { ...input, id: randomUUID(), created_at: new Date().toISOString(), status: "new" };
  const store = await blobStore();
  if (useSupabase) {
    await sb("leads", { method: "POST", body: JSON.stringify(lead) });
  } else if (store) {
    await store.setJSON(lead.id, lead);
  } else {
    const all = await readFile();
    all.unshift(lead);
    await writeFile(all);
  }
  await notifyStaff(emailDetails ? { ...lead, details: emailDetails } : lead).catch((e) => console.error("Lead email failed", e));
  return lead;
}

export async function listLeads(): Promise<Lead[]> {
  if (useSupabase) return (await sb("leads?select=*&order=created_at.desc&limit=500")) as Lead[];
  const store = await blobStore();
  if (store) {
    const { blobs } = await store.list();
    const leads = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }) as Promise<Lead | null>));
    return leads.filter((l): l is Lead => Boolean(l)).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 500);
  }
  return readFile();
}

export async function setLeadStatus(id: string, status: LeadStatus) {
  if (useSupabase) {
    await sb(`leads?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
    return;
  }
  const store = await blobStore();
  if (store) {
    const lead = (await store.get(id, { type: "json" })) as Lead | null;
    if (lead) await store.setJSON(id, { ...lead, status });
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
    `Ref: ${leadRef(lead.id)}`,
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
