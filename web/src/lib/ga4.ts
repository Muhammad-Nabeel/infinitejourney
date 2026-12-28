import "server-only";
import { createSign } from "node:crypto";
import type { Settings } from "./settings";

/*
 * Visitor numbers for the admin dashboard, read from the GA4 Data API with the service account saved in
 * Admin → Settings → Site Analytics. Two HTTPS calls, so Google's large client library is not needed.
 * This only reads reports. The tag that records visits is components/client/Analytics.tsx.
 */

type Credentials = Settings["ga4Reports"];

export type Hour = {
  /** Time all visitors together spent on the site in this hour of the day. */
  seconds: number;
  visitors: number;
};

export type Ga4Report = {
  visitors: number;
  activeVisitors: number;
  sessions: number;
  avgSessionSeconds: number;
  /** 24 items, index 0 = midnight; empty when no time was recorded. */
  hours: Hour[];
  /** The property's time zone, e.g. "Asia/Karachi": GA4 counts hours in it. */
  timeZone: string;
  /** The four largest sources, then "Other"; share is a percentage of all sessions. */
  sources: { label: string; share: number }[];
};

export type Ga4Result = { ok: true; report: Ga4Report } | { ok: false; reason: string };

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
/** For both calls together: a slow Google must not hold the dashboard past the host's function time limit. */
const TIMEOUT_MS = 5000;
const TOP_SOURCES = 4;

export const ga4ReportsConfigured = (c: Credentials) => Boolean(c.propertyId && c.clientEmail && c.privateKey);

const encode = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");

/** Signs in as the service account (OAuth 2.0 JWT bearer grant). */
async function accessToken({ clientEmail, privateKey }: Credentials, signal: AbortSignal) {
  const now = Math.floor(Date.now() / 1000);
  const claim = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({ iss: clientEmail, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 })}`;
  const assertion = `${claim}.${createSign("RSA-SHA256").update(claim).sign(privateKey, "base64url")}`;
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    cache: "no-store",
    signal,
  });
  const data = (await res.json()) as { access_token?: string; error?: string; error_description?: string };
  if (!data.access_token) throw new Error(data.error_description || data.error || `sign-in failed (${res.status})`);
  return data.access_token;
}

type Row = { dimensionValues?: { value?: string }[]; metricValues?: { value?: string }[] };
type BatchResponse = { reports?: { rows?: Row[]; metadata?: { timeZone?: string } }[]; error?: { message?: string } };

const names = (...all: string[]) => all.map((name) => ({ name }));
const metric = (row: Row | undefined, i: number) => Number(row?.metricValues?.[i]?.value) || 0;
const dimension = (row: Row) => row.dimensionValues?.[0]?.value ?? "";

/** The last 30 days, today included. Never throws: a failure comes back as a reason staff can act on. */
export async function getGa4Report(c: Credentials): Promise<Ga4Result> {
  if (!ga4ReportsConfigured(c)) return { ok: false, reason: "The GA4 property and service account are not set yet." };
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const token = await accessToken(c, signal);
    const dateRanges = [{ startDate: "29daysAgo", endDate: "today" }];
    const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${c.propertyId}:batchRunReports`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [
          { dateRanges, metrics: names("totalUsers", "activeUsers", "sessions", "averageSessionDuration") },
          { dateRanges, dimensions: names("hour"), metrics: names("userEngagementDuration", "activeUsers") },
          { dateRanges, dimensions: names("sessionSourceMedium"), metrics: names("sessions"), orderBys: [{ metric: { metricName: "sessions" }, desc: true }] },
        ],
      }),
      cache: "no-store",
      signal,
    });
    const data = (await res.json()) as BatchResponse;
    if (!res.ok) throw new Error(data.error?.message || `request failed (${res.status})`);
    return { ok: true, report: toReport(data) };
  } catch (e) {
    const reason = explain(e, c.clientEmail);
    console.error("GA4 reports:", reason);
    return { ok: false, reason };
  }
}

function toReport({ reports = [] }: BatchResponse): Ga4Report {
  const [totals, byHour, bySource] = reports;
  const total = totals?.rows?.[0];

  const hours: Hour[] = Array.from({ length: 24 }, () => ({ seconds: 0, visitors: 0 }));
  for (const row of byHour?.rows ?? []) {
    const hour = Number(dimension(row));
    if (hours[hour]) hours[hour] = { seconds: metric(row, 0), visitors: metric(row, 1) };
  }

  const all = (bySource?.rows ?? []).map((row) => ({ label: dimension(row) || "Unknown", sessions: metric(row, 0) }));
  const sum = (list: typeof all) => list.reduce((n, s) => n + s.sessions, 0);
  const top = all.slice(0, TOP_SOURCES);
  const rest = sum(all.slice(TOP_SOURCES));
  const sources = rest > 0 ? [...top, { label: "Other", sessions: rest }] : top;

  return {
    visitors: metric(total, 0),
    activeVisitors: metric(total, 1),
    sessions: metric(total, 2),
    avgSessionSeconds: metric(total, 3),
    hours: hours.some((h) => h.seconds > 0) ? hours : [],
    timeZone: byHour?.metadata?.timeZone ?? "",
    sources: sources.filter((s) => s.sessions > 0).map((s) => ({ label: s.label, share: (s.sessions / sum(all)) * 100 })),
  };
}

/** Google's error in words that say what to do. */
function explain(e: unknown, email: string) {
  const message = e instanceof Error ? e.message : String(e);
  if (e instanceof Error && e.name === "TimeoutError") return `Google did not answer within ${TIMEOUT_MS / 1000} seconds. Try again in a minute.`;
  if (/account not found/i.test(message)) return `Google does not know the service account ${email}. Check the email address.`;
  if (/invalid jwt signature/i.test(message)) return `Google rejected the key. It was deleted, or it belongs to another account than ${email}. Create a new key and save it.`;
  if (/has not been used|is disabled/i.test(message)) return "The Google Analytics Data API is off in the service account's Google Cloud project. Enable it there, wait a few minutes and try again.";
  if (/permission/i.test(message)) return `${email} cannot open this GA4 property. Check the Property ID, then add that email as a Viewer in GA4 → Admin → Property access management.`;
  return `Google Analytics could not be read: ${message}`;
}
