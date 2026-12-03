import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { site } from "./site";

/*
 * Platform settings edited at /admin/settings. One JSON document.
 * Storage: Netlify Blobs when running on Netlify, otherwise .data/settings.json (local dev or a VPS).
 *
 * Secret fields (client secrets, SMTP password, Turnstile secret) are stored here but never sent
 * to the browser: the admin page only shows whether one is saved. See publicView().
 */

export const currencies = ["PKR", "USD", "EUR", "GBP", "SAR", "AED", "JPY"] as const;
export type Currency = (typeof currencies)[number];

export const paymentMethods = [
  { id: "cod", label: "Cash on Delivery", available: true },
  { id: "branch", label: "Pay at Branch", available: true },
  { id: "wise", label: "Wise", available: false },
  { id: "stripe", label: "Stripe", available: false },
  { id: "paypal", label: "PayPal", available: false },
  { id: "sumup", label: "SumUp", available: false },
  { id: "paymob", label: "Paymob", available: false },
] as const;
export type PaymentMethodId = (typeof paymentMethods)[number]["id"];

export const tracingRates = [
  { value: "0", label: "Off (errors only)" },
  { value: "0.05", label: "5% of visits" },
  { value: "0.1", label: "10% of visits" },
  { value: "0.25", label: "25% of visits" },
] as const;

export const sabreBaseUrls = {
  cert: "https://api.cert.platform.sabre.com",
  prod: "https://api.platform.sabre.com",
} as const;

export type Branch = {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  sortOrder: number;
  active: boolean;
};

export type Settings = {
  brand: { name: string; logoUrl: string };
  analytics: { mode: "ga4" | "gtm"; gtmId: string; ga4Id: string };
  googleSignIn: { enabled: boolean; clientId: string; clientSecret: string };
  formProtection: { enabled: boolean; siteKey: string; secretKey: string };
  errorTracking: { enabled: boolean; dsn: string; environment: string; tracesSampleRate: string };
  pricing: { serviceChargePercent: number };
  payments: Record<PaymentMethodId, boolean>;
  branches: Branch[];
  contact: { email: string; whatsapp: string; mobile: string; landline: string; address: string };
  currency: { selectorEnabled: boolean; defaultCurrency: "PKR" | "USD"; selectable: Currency[] };
  sabre: {
    enabled: boolean;
    baseUrl: string;
    clientId: string;
    pcc: string;
    cpaId: string;
    requestorCompanyCode: string;
    isoCountry: string;
    isoCurrency: string;
    searchEndpoint: string;
    fareCalendarEndpoint: string;
    clientSecret: string;
    airlines: string;
    ndc: boolean;
  };
  smtp: { host: string; port: number; username: string; password: string; fromName: string; fromEmail: string };
  updatedAt: string;
};

export const defaultSettings: Settings = {
  brand: { name: site.name, logoUrl: "" },
  analytics: { mode: "gtm", gtmId: "", ga4Id: process.env.NEXT_PUBLIC_GA_ID ?? "" },
  googleSignIn: { enabled: false, clientId: "", clientSecret: "" },
  formProtection: { enabled: false, siteKey: "", secretKey: "" },
  errorTracking: { enabled: false, dsn: "", environment: "production", tracesSampleRate: "0" },
  pricing: { serviceChargePercent: 0 },
  payments: { cod: true, branch: true, wise: false, stripe: false, paypal: false, sumup: false, paymob: false },
  branches: [],
  contact: {
    email: site.email,
    whatsapp: `+${site.whatsapp}`,
    mobile: site.phoneDisplay,
    landline: "",
    address: `${site.address.street}, ${site.address.city}`,
  },
  currency: { selectorEnabled: false, defaultCurrency: "PKR", selectable: ["PKR", "USD"] },
  sabre: {
    enabled: false,
    baseUrl: sabreBaseUrls.cert,
    clientId: "",
    pcc: "",
    cpaId: "",
    requestorCompanyCode: "",
    isoCountry: "PK",
    isoCurrency: "PKR",
    searchEndpoint: "",
    fareCalendarEndpoint: "",
    clientSecret: "",
    airlines: "",
    ndc: false,
  },
  smtp: { host: "", port: 587, username: "", password: "", fromName: site.name, fromEmail: "" },
  updatedAt: "",
};

const file = path.join(process.cwd(), ".data", "settings.json");
const KEY = "platform";

async function blobStore() {
  try {
    const { getStore } = await import("@netlify/blobs");
    return getStore({ name: "settings", consistency: "strong" });
  } catch {
    return null; // not on Netlify
  }
}

/** Fills in any keys added since the settings were last saved. */
function withDefaults(saved: Partial<Settings> | null): Settings {
  const out = structuredClone(defaultSettings) as Record<string, unknown>;
  for (const [k, v] of Object.entries(saved ?? {})) {
    const d = out[k];
    out[k] = d && typeof d === "object" && !Array.isArray(d) && v && typeof v === "object" ? { ...d, ...v } : v;
  }
  return out as Settings;
}

export async function getSettings(): Promise<Settings> {
  const store = await blobStore();
  if (store) {
    try {
      return withDefaults((await store.get(KEY, { type: "json" })) as Partial<Settings> | null);
    } catch {
      // Blobs context missing at runtime (e.g. `next start` locally): fall through to the file.
    }
  }
  try {
    return withDefaults(JSON.parse(await fs.readFile(file, "utf8")));
  } catch {
    return withDefaults(null);
  }
}

/** Replaces one area of the settings and saves the whole document. */
export async function saveSettings<K extends Exclude<keyof Settings, "updatedAt">>(area: K, value: Settings[K]) {
  const current = await getSettings();
  const next: Settings = { ...current, [area]: value, updatedAt: new Date().toISOString() };
  const store = await blobStore();
  if (store) {
    try {
      await store.setJSON(KEY, next);
      return next;
    } catch {
      // fall through to the file
    }
  }
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(next, null, 2), "utf8");
  return next;
}

/** What the admin page may see: secrets replaced by whether one is saved. */
export function publicView(s: Settings) {
  return {
    ...s,
    googleSignIn: { ...s.googleSignIn, clientSecret: "", hasClientSecret: Boolean(s.googleSignIn.clientSecret) },
    formProtection: { ...s.formProtection, secretKey: "", hasSecretKey: Boolean(s.formProtection.secretKey) },
    sabre: { ...s.sabre, clientSecret: "", hasClientSecret: Boolean(s.sabre.clientSecret) },
    smtp: { ...s.smtp, password: "", hasPassword: Boolean(s.smtp.password) },
  };
}
export type PublicSettings = ReturnType<typeof publicView>;
