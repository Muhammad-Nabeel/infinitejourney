"use server";

import { createPrivateKey, randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import nodemailer from "nodemailer";
import { requireAdmin } from "@/lib/admin-session";
import { businessTag, getBusiness, saveBusiness, type Business } from "@/lib/business";
import { brandTag, saveBrand, type Brand } from "@/lib/brand";
import { isImageRef } from "@/lib/image-ref";
import { contactTag, saveContact } from "@/lib/contact";
import { secretKeyWorks } from "@/lib/form-protection";
import { getGa4Report } from "@/lib/ga4";
import { toWhatsAppDigits, weekDays, type Contact } from "@/lib/contact-info";
import { site } from "@/lib/site";
import { ga4IdPattern, gtmIdPattern, siteTagCacheTag } from "@/lib/site-tag";
import { currencies, getSettings, paymentMethods, saveSettings, sabreBaseUrls, tracingRates, type Branch, type Currency, type Settings } from "@/lib/settings";
import type { AreaId } from "./areas";

// proxy.ts guards /admin pages; every action also checks the session (actions can be posted to any URL).

const str = (fd: FormData, k: string) => `${fd.get(k) ?? ""}`.trim();
const bool = (fd: FormData, k: string) => fd.get(k) === "on";

function back(area: AreaId, msg: { ok?: string; error?: string }): never {
  revalidatePath("/admin", "layout");
  redirect(`/admin/settings?${new URLSearchParams({ area, ...msg })}`);
}

/** A blank secret field keeps the saved one. */
const secret = (fd: FormData, k: string, saved: string) => str(fd, k) || saved;

/* ---------- 1. Brand (Supabase, read by the public site) ---------- */

export async function saveBrandDetails(fd: FormData) {
  await requireAdmin();
  const value: Brand = { logo: str(fd, "logo"), logoWhite: str(fd, "logoWhite") };
  for (const [k, label] of [["logo", "Header logo"], ["logoWhite", "Footer logo"]] as const) {
    if (value[k] && !isImageRef(value[k])) back("brand", { error: `${label} must be a path like /images/logo.png or a full https:// link to an image.` });
  }
  try {
    await saveBrand(value);
  } catch (e) {
    back("brand", { error: (e as Error).message });
  }
  updateTag(brandTag);
  revalidatePath("/", "layout");
  back("brand", { ok: "Brand saved. The website shows it now." });
}

/* ---------- 2. Site Analytics (the tag is read by the public site) ---------- */

export async function saveAnalytics(fd: FormData) {
  await requireAdmin();
  const mode = str(fd, "mode") === "ga4" ? "ga4" : "gtm";
  const gtmId = str(fd, "gtmId").toUpperCase();
  const ga4Id = str(fd, "ga4Id").toUpperCase();
  if (gtmId && !gtmIdPattern.test(gtmId)) back("analytics", { error: "GTM Container ID looks like GTM-XXXXXXX." });
  if (ga4Id && !ga4IdPattern.test(ga4Id)) back("analytics", { error: "GA4 Measurement ID looks like G-XXXXXXXXXX." });
  // Both empty turns tracking off.
  if (mode === "gtm" && !gtmId && ga4Id) back("analytics", { error: "Google Tag Manager mode needs a GTM Container ID." });
  if (mode === "ga4" && !ga4Id && gtmId) back("analytics", { error: "Google Analytics 4 mode needs a GA4 Measurement ID." });
  await saveSettings("analytics", { mode, gtmId, ga4Id });
  updateTag(siteTagCacheTag);
  revalidatePath("/", "layout");
  back("analytics", { ok: gtmId || ga4Id ? "Site analytics saved. Every page of the website loads the tag now." : "Tracking is off: the website loads no Google tag." });
}

/** Saves the service account the dashboard reads GA4 with, then asks GA4 for a report to prove that it works. */
export async function saveGa4Reports(fd: FormData) {
  await requireAdmin();
  const fail = (error: string) => back("analytics", { error });
  const propertyId = str(fd, "propertyId").replace(/^properties\//, "");
  // The key box takes the private key, or the whole .json key file, which also holds the email.
  const pasted = str(fd, "privateKey").replace(/\\n/g, "\n").replace(/\r/g, "");
  const key = pasted.match(/-----BEGIN PRIVATE KEY-----[\s\S]+?-----END PRIVATE KEY-----/)?.[0] ?? "";
  const clientEmail = pasted.match(/"client_email"\s*:\s*"([^"]+)"/)?.[1] ?? str(fd, "clientEmail");

  if (!propertyId && !clientEmail && !pasted) {
    await saveSettings("ga4Reports", { propertyId, clientEmail, privateKey: "" });
    back("analytics", { ok: "Dashboard reports disconnected." });
  }
  if (!/^\d+$/.test(propertyId)) fail("The Property ID is a number, e.g. 123456789 (GA4 → Admin → Property details). It is not the G- Measurement ID.");
  if (!/^[^\s@]+@[^\s@]+$/.test(clientEmail)) fail("Enter the service account email, or paste the whole .json key file.");
  if (pasted) {
    try {
      createPrivateKey(key);
    } catch {
      fail("That key is not complete. Open the downloaded .json file, copy everything in it and paste it again.");
    }
  }
  const privateKey = key || (await getSettings()).ga4Reports.privateKey;
  if (!privateKey) fail("Paste the service account key.");

  const value = { propertyId, clientEmail, privateKey };
  await saveSettings("ga4Reports", value);
  const result = await getGa4Report(value);
  if (!result.ok) fail(`Saved, but the connection does not work yet. ${result.reason}`);
  else back("analytics", { ok: `Connected. GA4 counted ${result.report.visitors.toLocaleString("en")} visitors in the last 30 days; the dashboard shows the details.` });
}

/* ---------- 3. Google Sign-In ---------- */

export async function saveGoogleSignIn(fd: FormData) {
  await requireAdmin();
  const s = await getSettings();
  const v: Settings["googleSignIn"] = {
    enabled: bool(fd, "enabled"),
    clientId: str(fd, "clientId"),
    clientSecret: secret(fd, "clientSecret", s.googleSignIn.clientSecret),
  };
  if (v.enabled && (!v.clientId || !v.clientSecret)) back("google-sign-in", { error: "Google sign-in needs a Client ID and Client Secret." });
  await saveSettings("googleSignIn", v);
  back("google-sign-in", { ok: "Google sign-in saved." });
}

/* ---------- 4. Form Protection ---------- */

export async function saveFormProtection(fd: FormData) {
  await requireAdmin();
  const s = await getSettings();
  const v: Settings["formProtection"] = {
    enabled: bool(fd, "enabled"),
    siteKey: str(fd, "siteKey"),
    secretKey: secret(fd, "secretKey", s.formProtection.secretKey),
  };
  if (v.enabled && (!v.siteKey || !v.secretKey)) back("form-protection", { error: "Form protection needs a site key and secret key." });
  if (v.enabled && !(await secretKeyWorks(v.secretKey))) back("form-protection", { error: "Cloudflare does not accept this secret key. Copy it again from Cloudflare → Turnstile." });
  await saveSettings("formProtection", v);
  updateTag(siteTagCacheTag); // same settings row: every public page carries the site key
  revalidatePath("/", "layout");
  back("form-protection", { ok: v.enabled ? "Form protection is on. Send a test enquiry on the website to check it." : "Form protection saved. It is off." });
}

/* ---------- 5. Error Tracking ---------- */

function parseDsn(dsn: string) {
  try {
    const u = new URL(dsn);
    const project = u.pathname.replace(/^\/+|\/+$/g, "");
    if (!u.username || !project) return null;
    return { key: u.username, host: u.host, protocol: u.protocol, project };
  } catch {
    return null;
  }
}

function errorTrackingFrom(fd: FormData): Settings["errorTracking"] {
  const rate = str(fd, "tracesSampleRate");
  return {
    enabled: bool(fd, "enabled"),
    dsn: str(fd, "dsn"),
    environment: str(fd, "environment") || "production",
    tracesSampleRate: tracingRates.some((r) => r.value === rate) ? rate : "0",
  };
}

export async function saveErrorTracking(fd: FormData) {
  await requireAdmin();
  const v = errorTrackingFrom(fd);
  if (v.dsn && !parseDsn(v.dsn)) back("error-tracking", { error: "That DSN is not valid. Copy it from Sentry: Project settings > Client Keys (DSN)." });
  if (v.enabled && !v.dsn) back("error-tracking", { error: "Error tracking needs the DSN." });
  await saveSettings("errorTracking", v);
  back("error-tracking", { ok: "Error tracking saved." });
}

export async function sendTestError(fd: FormData) {
  await requireAdmin();
  const v = errorTrackingFrom(fd);
  const dsn = parseDsn(v.dsn);
  if (!dsn) back("error-tracking", { error: "Enter a valid DSN first." });
  const eventId = randomUUID().replace(/-/g, "");
  const now = new Date().toISOString();
  const event = {
    event_id: eventId,
    timestamp: now,
    platform: "javascript",
    level: "error",
    environment: v.environment,
    server_name: "admin-settings",
    exception: { values: [{ type: "Error", value: "Test error sent from Admin > Settings > Error Tracking" }] },
    tags: { source: "admin-test" },
  };
  const body = [JSON.stringify({ event_id: eventId, sent_at: now, dsn: v.dsn }), JSON.stringify({ type: "event" }), JSON.stringify(event)].join("\n");
  let result: { ok?: string; error?: string };
  try {
    const res = await fetch(`${dsn.protocol}//${dsn.host}/api/${dsn.project}/envelope/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-sentry-envelope",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${dsn.key}, sentry_client=infinitejourney-admin/1.0`,
      },
      body,
      cache: "no-store",
    });
    result = res.ok
      ? { ok: `Test error sent (event ${eventId.slice(0, 8)}). It should appear in Sentry under environment "${v.environment}" within a minute.` }
      : { error: `Sentry refused the test error (${res.status}): ${(await res.text()).slice(0, 200)}` };
  } catch (e) {
    result = { error: `Could not reach Sentry: ${(e as Error).message}` };
  }
  back("error-tracking", result);
}

/* ---------- 6. Pricing ---------- */

export async function savePricing(fd: FormData) {
  await requireAdmin();
  const n = Number(str(fd, "serviceChargePercent") || "0");
  if (!Number.isFinite(n) || n < 0 || n > 100) back("pricing", { error: "Service charge must be between 0 and 100 percent." });
  await saveSettings("pricing", { serviceChargePercent: Math.round(n * 100) / 100 });
  back("pricing", { ok: "Site pricing saved." });
}

/* ---------- 7. Payments ---------- */

export async function savePayments(fd: FormData) {
  await requireAdmin();
  const v = Object.fromEntries(paymentMethods.map((m) => [m.id, m.available && bool(fd, m.id)])) as Settings["payments"];
  if (!Object.values(v).some(Boolean)) back("payments", { error: "Keep at least one payment method on, or customers cannot check out." });
  await saveSettings("payments", v);
  back("payments", { ok: "Payment methods saved." });
}

/* ---------- 8. Branches ---------- */

function branchFrom(fd: FormData, id: string): Branch {
  return {
    id,
    name: str(fd, "name"),
    city: str(fd, "city"),
    address: str(fd, "address"),
    phone: str(fd, "phone"),
    sortOrder: Number(str(fd, "sortOrder")) || 0,
    active: bool(fd, "active"),
  };
}

const sortBranches = (b: Branch[]) => [...b].sort((x, y) => x.sortOrder - y.sortOrder || x.name.localeCompare(y.name));

export async function addBranch(fd: FormData) {
  await requireAdmin();
  const b = branchFrom(fd, randomUUID());
  if (!b.name || !b.city) back("branches", { error: "A branch needs at least a name and city." });
  const s = await getSettings();
  await saveSettings("branches", sortBranches([...s.branches, b]));
  back("branches", { ok: `Branch "${b.name}" added.` });
}

export async function updateBranch(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const b = branchFrom(fd, id);
  if (!b.name || !b.city) back("branches", { error: "A branch needs at least a name and city." });
  const s = await getSettings();
  if (!s.branches.some((x) => x.id === id)) back("branches", { error: "That branch no longer exists." });
  await saveSettings("branches", sortBranches(s.branches.map((x) => (x.id === id ? b : x))));
  back("branches", { ok: `Branch "${b.name}" saved.` });
}

export async function deleteBranch(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const s = await getSettings();
  await saveSettings("branches", s.branches.filter((x) => x.id !== id));
  back("branches", { ok: "Branch deleted." });
}

/* ---------- 9. Contact Details (Supabase, read by the public site) ---------- */

const httpsUrl = (v: string) => /^https:\/\/\S+\.\S+$/.test(v);
const hhmm = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

export async function saveContactDetails(fd: FormData) {
  await requireAdmin();
  const whatsappRaw = str(fd, "whatsapp");
  const value: Contact = {
    phoneDisplay: str(fd, "phoneDisplay"),
    phoneE164: `+${str(fd, "phoneE164").replace(/\D/g, "")}`,
    whatsapp: toWhatsAppDigits(whatsappRaw),
    email: str(fd, "email"),
    address: { street: str(fd, "street"), city: str(fd, "city"), region: str(fd, "region"), country: str(fd, "country").toUpperCase() },
    mapQuery: str(fd, "mapQuery"),
    hours: { days: weekDays.filter((d) => bool(fd, `day_${d}`)), opens: str(fd, "opens"), closes: str(fd, "closes"), display: str(fd, "hoursDisplay") },
    social: { facebook: str(fd, "facebook"), instagram: str(fd, "instagram"), linkedin: str(fd, "linkedin") },
  };

  const problem =
    (!value.phoneDisplay && "Enter the phone number as shown.") ||
    (!/^\+\d{10,15}$/.test(value.phoneE164) && "International phone should look like +923111147247 (country code, then the number).") ||
    (!value.whatsapp && `"${whatsappRaw}" does not look like a WhatsApp number. Use e.g. 0311 1147247 or +92 311 1147247.`) ||
    (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email) && "Email is not a valid address.") ||
    ((!value.address.street || !value.address.city) && "Enter the street and city of the office.") ||
    (!/^[A-Z]{2}$/.test(value.address.country) && "Country code is two letters, e.g. PK.") ||
    (!value.hours.days.length && "Tick at least one office day.") ||
    ((!hhmm(value.hours.opens) || !hhmm(value.hours.closes)) && "Enter opening and closing times.") ||
    (value.hours.opens >= value.hours.closes && "Closing time must be after opening time.") ||
    (!value.hours.display && "Enter the office hours sentence shown on the site.") ||
    (Object.entries(value.social).find(([, v]) => v && !httpsUrl(v))?.[0] &&
      `Social links must be full https:// links (check ${Object.entries(value.social).find(([, v]) => v && !httpsUrl(v))?.[0]}).`);
  if (problem) back("contact", { error: problem });

  try {
    await saveContact(value);
  } catch (e) {
    back("contact", { error: (e as Error).message });
  }
  // Clear the cached details, then rebuild every public page that shows them.
  updateTag(contactTag);
  revalidatePath("/", "layout");
  back("contact", { ok: "Contact details saved. The website shows them now." });
}

/* ---------- 9b. Business Details (Supabase, read by the public site) ---------- */

/** Blank = null (hidden on the site). Otherwise a whole number from min to max, or an error message. */
function wholeNumber(fd: FormData, k: string, label: string, max = Number.MAX_SAFE_INTEGER): number | null | string {
  const v = str(fd, k).replace(/,/g, "");
  if (!v) return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : `${label} must be a whole number from 0 to ${max.toLocaleString("en-GB")}.`;
}

export async function saveBusinessDetails(fd: FormData) {
  await requireAdmin();
  const saved = await getBusiness({ fresh: true });

  const stats = {
    foundedYear: wholeNumber(fd, "foundedYear", "Year founded", new Date().getFullYear()),
    travellersServed: wholeNumber(fd, "travellersServed", "Travellers served"),
    toursPlanned: wholeNumber(fd, "toursPlanned", "Tours planned"),
    visaSuccessPercent: wholeNumber(fd, "visaSuccessPercent", "Visa success rate", 100),
  };
  const statError = Object.values(stats).find((v) => typeof v === "string");
  if (statError) back("business", { error: statError });

  // One licence per line: "Name | Number"
  const licences: Business["licences"] = [];
  for (const line of str(fd, "licences").split("\n").map((l) => l.trim()).filter(Boolean)) {
    const [name, number] = line.split("|").map((x) => x.trim());
    if (!name || !number) back("business", { error: `Licence line "${line}" needs a name and a number, separated by |.` });
    licences.push({ name, number });
  }

  const bank = { bank: str(fd, "bank"), title: str(fd, "bankTitle"), account: str(fd, "bankAccount"), iban: str(fd, "iban").replace(/\s+/g, "").toUpperCase() };
  const bankFilled = Object.values(bank).filter(Boolean).length;
  if (bankFilled && bankFilled < 4) back("business", { error: "Fill in all four bank fields, or leave all of them empty." });
  if (bank.iban && !/^PK\d{2}[A-Z]{4}\d{16}$/.test(bank.iban)) back("business", { error: "IBAN should look like PK36SCBL0000001123456702 (24 characters)." });

  const rates = {} as Business["currency"]["rates"];
  for (const c of ["GBP", "AED", "SAR"] as const) {
    const v = str(fd, `rate_${c}`);
    const n = Number(v);
    if (v && !(n > 0)) back("business", { error: `${c} rate must be a number above 0 (PKR per 1 ${c}).` });
    rates[c] = v ? n : null;
  }
  const ratesChanged = JSON.stringify(rates) !== JSON.stringify(saved.currency.rates);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" }); // YYYY-MM-DD

  try {
    await saveBusiness({
      stats: stats as Business["stats"],
      licences,
      bankAccount: bankFilled ? bank : null,
      currency: { rates, updated: ratesChanged ? today : saved.currency.updated },
    });
  } catch (e) {
    back("business", { error: (e as Error).message });
  }
  // Clear the cached details, then rebuild every public page that shows them.
  updateTag(businessTag);
  revalidatePath("/", "layout");
  back("business", { ok: "Business details saved. The website shows them now." });
}

/* ---------- 10. Currency ---------- */

export async function saveCurrency(fd: FormData) {
  await requireAdmin();
  const defaultCurrency = str(fd, "defaultCurrency") === "USD" ? "USD" : "PKR";
  const picked = currencies.filter((c) => bool(fd, `cur_${c}`));
  // The default must always be selectable.
  const selectable: Currency[] = picked.includes(defaultCurrency) ? picked : [defaultCurrency, ...picked];
  await saveSettings("currency", { selectorEnabled: bool(fd, "selectorEnabled"), defaultCurrency, selectable });
  back("currency", { ok: "Currency settings saved." });
}

/* ---------- 11. Flight Provider (Sabre) ---------- */

function sabreFrom(fd: FormData, saved: Settings["sabre"]): Settings["sabre"] {
  return {
    enabled: bool(fd, "enabled"),
    baseUrl: str(fd, "baseUrl").replace(/\/+$/, ""),
    clientId: str(fd, "clientId"),
    pcc: str(fd, "pcc").toUpperCase(),
    cpaId: str(fd, "cpaId"),
    requestorCompanyCode: str(fd, "requestorCompanyCode"),
    isoCountry: str(fd, "isoCountry").toUpperCase(),
    isoCurrency: str(fd, "isoCurrency").toUpperCase(),
    searchEndpoint: str(fd, "searchEndpoint"),
    fareCalendarEndpoint: str(fd, "fareCalendarEndpoint"),
    clientSecret: secret(fd, "clientSecret", saved.clientSecret),
    airlines: str(fd, "airlines")
      .toUpperCase()
      .split(/[\s,]+/)
      .filter(Boolean)
      .join(", "),
    ndc: bool(fd, "ndc"),
  };
}

export async function saveSabre(fd: FormData) {
  await requireAdmin();
  const s = await getSettings();
  const v = sabreFrom(fd, s.sabre);
  if (v.baseUrl && !/^https:\/\//.test(v.baseUrl)) back("sabre", { error: "API Base URL must start with https://" });
  const bad = v.airlines.split(", ").filter((c) => c && !/^[A-Z0-9]{2}$/.test(c));
  if (bad.length) back("sabre", { error: `Airline codes must be two letters: ${bad.join(", ")}` });
  if (v.enabled) {
    const required: [string, string][] = [
      [v.baseUrl, "API Base URL"], [v.clientId, "Client ID"], [v.pcc, "PCC"], [v.cpaId, "CPA ID"],
      [v.requestorCompanyCode, "Requestor Company Code"], [v.isoCountry, "ISO Country"], [v.isoCurrency, "ISO Currency"],
      [v.searchEndpoint, "Flight Search Endpoint"], [v.fareCalendarEndpoint, "Fare Calendar Endpoint"], [v.clientSecret, "Client Secret"],
    ];
    const missing = required.filter(([val]) => !val).map(([, name]) => name);
    if (missing.length) back("sabre", { error: `Live Sabre search needs: ${missing.join(", ")}.` });
  }
  await saveSettings("sabre", v);
  back("sabre", { ok: "Sabre settings saved." });
}

/** Asks Sabre for an access token (OAuth v2) with the credentials in the form. */
export async function testSabre(fd: FormData) {
  await requireAdmin();
  const s = await getSettings();
  const v = sabreFrom(fd, s.sabre);
  if (!v.baseUrl || !v.clientId || !v.clientSecret) back("sabre", { error: "Enter the API Base URL, Client ID and Client Secret to test." });
  const b64 = (x: string) => Buffer.from(x, "utf8").toString("base64");
  let result: { ok?: string; error?: string };
  try {
    const res = await fetch(`${v.baseUrl}/v2/auth/token`, {
      method: "POST",
      headers: { Authorization: `Basic ${b64(`${b64(v.clientId)}:${b64(v.clientSecret)}`)}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=client_credentials",
      cache: "no-store",
    });
    const text = await res.text();
    const env = v.baseUrl === sabreBaseUrls.prod ? "production" : v.baseUrl === sabreBaseUrls.cert ? "certification" : v.baseUrl;
    result = res.ok
      ? { ok: `Connected to Sabre (${env}): the credentials were accepted.` }
      : { error: `Sabre refused the credentials (${res.status}): ${text.slice(0, 200)}` };
  } catch (e) {
    result = { error: `Could not reach Sabre: ${(e as Error).message}` };
  }
  back("sabre", result);
}

/* ---------- 12. Email (SMTP) ---------- */

function smtpFrom(fd: FormData, saved: Settings["smtp"]): Settings["smtp"] {
  return {
    host: str(fd, "host"),
    port: Number(str(fd, "port")) || 587,
    username: str(fd, "username"),
    password: secret(fd, "password", saved.password),
    fromName: str(fd, "fromName"),
    fromEmail: str(fd, "fromEmail"),
  };
}

export async function saveSmtp(fd: FormData) {
  await requireAdmin();
  const s = await getSettings();
  const v = smtpFrom(fd, s.smtp);
  if (!v.host || !v.username || !v.password || !v.fromEmail) back("email", { error: "SMTP needs a host, username, password and From email." });
  if (v.port < 1 || v.port > 65535) back("email", { error: "Port must be between 1 and 65535." });
  await saveSettings("smtp", v);
  back("email", { ok: "SMTP settings saved." });
}

export async function testSmtp(fd: FormData) {
  await requireAdmin();
  const s = await getSettings();
  const v = smtpFrom(fd, s.smtp);
  const to = str(fd, "testTo");
  if (!v.host || !v.username || !v.password) back("email", { error: "Enter the host, username and password to test." });
  const transport = nodemailer.createTransport({
    host: v.host,
    port: v.port,
    secure: v.port === 465, // 465: SSL/TLS from the start; 587: STARTTLS
    auth: { user: v.username, pass: v.password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
  });
  let result: { ok?: string; error?: string };
  try {
    await transport.verify();
    if (to) {
      await transport.sendMail({
        from: { name: v.fromName || site.name, address: v.fromEmail || v.username },
        to,
        subject: `${site.name}: SMTP test`,
        text: "This test email was sent from Admin > Settings > Email (SMTP). If you can read it, sending works.",
      });
      result = { ok: `The server accepted the login and a test email was sent to ${to}.` };
    } else {
      result = { ok: "The server accepted the login." };
    }
  } catch (e) {
    result = { error: `SMTP test failed: ${(e as Error).message}` };
  } finally {
    transport.close();
  }
  back("email", result);
}
