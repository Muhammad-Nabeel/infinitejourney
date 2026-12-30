import { currencies, paymentMethods, sabreBaseUrls, tracingRates, type Branch, type PublicSettings } from "@/lib/settings";
import { getBusiness } from "@/lib/business";
import { defaultBrand, getBrand } from "@/lib/brand";
import { getContact } from "@/lib/contact";
import { weekDays } from "@/lib/contact-info";
import { siteSettingsConfigured } from "@/lib/site-settings";
import { site } from "@/lib/site";
import { CopyButton } from "../media/CopyButton";
import { MediaField } from "../media/MediaPicker";
import * as act from "./actions";
import type { AreaId } from "./areas";
import { AnalyticsGuide } from "./AnalyticsGuide";
import { PresetInput } from "./PresetInput";
import { Actions, Card, Check, Field, Grid, Input, Note, Primary, Secondary, SecretInput, inputCls, secretHint } from "./ui";

type S = PublicSettings;

/* 1. Brand: stored in Supabase and shown on the public site */
async function Brand() {
  const b = await getBrand({ fresh: true });
  const slots = [
    { name: "logo", label: "Header logo", hint: "On a white background.", value: b.logo, bg: "bg-white" },
    { name: "logoWhite", label: "Footer logo", hint: "On the navy footer, so a white version.", value: b.logoWhite, bg: "bg-navy-950" },
  ] as const;
  return (
    <Card
      title="Brand"
      description="Logos in the header and footer. These are live: saving updates every page straight away. The brand name is still set in code (site.ts)."
    >
      <StoreNote />
      <div className="mb-5">
        <Note>
          Choose a logo from the media library (or upload one there), or enter a path to a file the site already has (for example{" "}
          <code>{defaultBrand.logo}</code>). Leave a field empty to use the built-in logo. Logos can also be chosen in Media → Logo.
        </Note>
      </div>
      <form action={act.saveBrandDetails}>
        <div className="grid gap-6 sm:grid-cols-2">
          {slots.map((x) => (
            <div key={x.name}>
              <Field label={x.label} hint={x.hint}>
                <MediaField name={x.name} defaultValue={x.value} placeholder={defaultBrand[x.name]} folder="website-logo" preview={false} />
              </Field>
              <div className={`mt-3 flex h-24 items-center justify-center rounded-lg ring-1 ring-slate-200 ${x.bg}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.value} alt={`Current ${x.label.toLowerCase()}`} className="max-h-16 max-w-48 object-contain" />
              </div>
            </div>
          ))}
        </div>
        <Actions>
          <Primary disabled={!siteSettingsConfigured}>Save Brand</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/** Shown on every Supabase-backed area while the database is not connected. */
function StoreNote() {
  return !siteSettingsConfigured ? (
    <div className="mb-5">
      <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
    </div>
  ) : null;
}

/* 2. Site Analytics */
function Analytics({ s }: { s: S }) {
  return (
    <>
      <Card
        title="Website Tracking Tag"
        description="Records visits on every public page. This is live: saving updates the website straight away. Clear both IDs to turn tracking off."
      >
        <form action={act.saveAnalytics}>
          <fieldset>
            <legend className="text-sm font-medium text-navy-900">Tracking mode</legend>
            <div className="mt-2 flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input type="radio" name="mode" value="ga4" defaultChecked={s.analytics.mode === "ga4"} className="accent-brand" /> Google Analytics 4
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="mode" value="gtm" defaultChecked={s.analytics.mode === "gtm"} className="accent-brand" /> Google Tag Manager
              </label>
            </div>
          </fieldset>
          <div className="mt-5">
            <Grid>
              <Field label="GTM Container ID" hint="Used in Google Tag Manager mode. All tags run inside this container.">
                <Input name="gtmId" defaultValue={s.analytics.gtmId} placeholder="GTM-XXXXXXX" />
              </Field>
              <Field label="GA4 Measurement ID" hint="Used in Google Analytics 4 mode. In Tag Manager mode, enter it in the container's Google tag instead.">
                <Input name="ga4Id" defaultValue={s.analytics.ga4Id} placeholder="G-XXXXXXXXXX" />
              </Field>
            </Grid>
          </div>
          <Actions>
            <Primary>Save Site Analytics</Primary>
          </Actions>
        </form>
      </Card>
      <div className="mt-6">
        <DashboardReports s={s} />
      </div>
      <AnalyticsGuide />
    </>
  );
}

const reportSteps = [
  "In Google Cloud Console, open or create a project and enable the “Google Analytics Data API”.",
  "Under IAM & Admin → Service accounts, create an account (no role needed). Open it → Keys → Add key → JSON. A .json file downloads.",
  "In GA4 → Admin → Property access management, add the service account's email as a Viewer.",
  "Enter the Property ID below, paste everything in the .json file into the key box, and save.",
];

function DashboardReports({ s }: { s: S }) {
  const v = s.ga4Reports;
  return (
    <Card title="Dashboard Reports" description="Lets Admin → Dashboard show visitors, sessions and traffic sources from GA4. It only reads reports; the tracking tag above records the visits.">
      <ol className="mb-5 list-decimal space-y-1 ps-5 text-sm text-slate-700">
        {reportSteps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <form action={act.saveGa4Reports}>
        <Grid>
          <Field label="GA4 Property ID" hint="A number, in GA4 → Admin → Property details.">
            <Input name="propertyId" inputMode="numeric" defaultValue={v.propertyId} placeholder="123456789" />
          </Field>
          <Field label="Service account email" hint="Filled in from the .json file when you paste it below.">
            <Input name="clientEmail" defaultValue={v.clientEmail} placeholder="…@….iam.gserviceaccount.com" />
          </Field>
          <Field label="Service account key" hint={v.hasPrivateKey ? "A key is saved. Leave blank to keep it. To disconnect, clear the two fields above." : "The whole .json file, or only its private_key. Never shown again after saving."} wide>
            <textarea name="privateKey" rows={4} autoComplete="off" spellCheck={false} placeholder={v.hasPrivateKey ? "•••••••• saved" : ""} className={`${inputCls} font-mono`} />
          </Field>
        </Grid>
        <Actions>
          <Primary>Save and test connection</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 3. Google Sign-In */
function GoogleSignIn({ s }: { s: S }) {
  const callback = `${site.url}/api/auth/callback/google`;
  return (
    <Card
      title="Continue with Google"
      description="Lets customers sign in and sign up with Google. When off, the Google button is hidden and only email sign-in is offered."
    >
      <form action={act.saveGoogleSignIn} className="space-y-5">
        <Check name="enabled" label="Enable Google sign-in" hint="Requires Client ID and Client Secret" defaultChecked={s.googleSignIn.enabled} />
        <Grid>
          <Field label="Client ID">
            <Input name="clientId" defaultValue={s.googleSignIn.clientId} placeholder="….apps.googleusercontent.com" />
          </Field>
          <Field label="Client Secret" hint={secretHint(s.googleSignIn.hasClientSecret)}>
            <SecretInput name="clientSecret" saved={s.googleSignIn.hasClientSecret} />
          </Field>
        </Grid>
        <div className="text-sm">
          <p className="font-medium text-navy-900">Authorised redirect URI</p>
          <p className="mt-1 text-xs text-slate-500">Add this in Google Cloud Console → Credentials → your OAuth client.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="rounded bg-slate-100 px-2 py-1 font-mono text-xs">{callback}</code>
            <CopyButton text={callback} label="Copy" />
          </div>
        </div>
        <Actions>
          <Primary>Save Google Sign-In</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 4. Form Protection */
function FormProtection({ s }: { s: S }) {
  return (
    <Card
      title="Spam protection (Cloudflare Turnstile)"
      description="Adds a security check to every form on the website: enquiries, contact, visa, Umrah, insurance booking and the newsletter. Most visitors pass automatically without a puzzle. Setup is free. A limit of 10 requests in 10 minutes per internet connection is always on."
    >
      <form action={act.saveFormProtection} className="space-y-5">
        <Check name="enabled" label="Enable form protection" hint="Requires site key and secret key" defaultChecked={s.formProtection.enabled} />
        <Grid>
          <Field label="Site key">
            <Input name="siteKey" defaultValue={s.formProtection.siteKey} placeholder="0x4AAAAAAA…" />
          </Field>
          <Field label="Secret key" hint={secretHint(s.formProtection.hasSecretKey)}>
            <SecretInput name="secretKey" saved={s.formProtection.hasSecretKey} />
          </Field>
        </Grid>
        <Actions>
          <Primary>Save Form Protection</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 5. Error Tracking */
function ErrorTracking({ s }: { s: S }) {
  return (
    <Card title="Issue tracking (Sentry)">
      <form action={act.saveErrorTracking} className="space-y-5">
        <Check name="enabled" label="Enable error tracking" hint="Requires the DSN" defaultChecked={s.errorTracking.enabled} />
        <Grid>
          <Field label="DSN" wide>
            <Input name="dsn" defaultValue={s.errorTracking.dsn} placeholder="https://…@o0.ingest.sentry.io/0" />
          </Field>
          <Field label="Environment" hint="Use staging on a test site to keep its errors apart.">
            <Input name="environment" defaultValue={s.errorTracking.environment} />
          </Field>
          <Field label="Performance tracing" hint="Tracing uses more of Sentry's free quota.">
            <select name="tracesSampleRate" defaultValue={s.errorTracking.tracesSampleRate} className={inputCls}>
              {tracingRates.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </Field>
        </Grid>
        <Actions>
          <Secondary formAction={act.sendTestError}>Send test error</Secondary>
          <Primary>Save Error Tracking</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 6. Pricing */
function Pricing({ s }: { s: S }) {
  return (
    <Card title="Service Charge Configuration" description="Service charge percentage applied when calculating the booking total.">
      <form action={act.savePricing}>
        <div className="max-w-xs">
          <Field label="Service Charge Percent" hint="0 hides it from customers.">
            <Input type="number" name="serviceChargePercent" min={0} max={100} step="0.01" defaultValue={s.pricing.serviceChargePercent} />
          </Field>
        </div>
        <Actions>
          <Primary>Save Site Pricing</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 7. Payments */
function Payments({ s }: { s: S }) {
  return (
    <Card title="Payment Method Availability" description="Turn checkout payment options on or off.">
      <form action={act.savePayments}>
        <ul className="divide-y divide-slate-100">
          {paymentMethods.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-4 py-3">
              <Check name={m.id} label={m.label} defaultChecked={m.available && s.payments[m.id]} disabled={!m.available} />
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${m.available ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}>
                {m.available ? "Available" : "Coming in phase 2"}
              </span>
            </li>
          ))}
        </ul>
        <Actions>
          <Primary>Save Payment Methods</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 8. Branches */
function BranchFields({ b }: { b?: Branch }) {
  return (
    <>
      <Grid>
        <Field label="Name"><Input name="name" defaultValue={b?.name} required /></Field>
        <Field label="City"><Input name="city" defaultValue={b?.city} required /></Field>
        <Field label="Address" wide>
          <textarea name="address" defaultValue={b?.address} rows={2} className={inputCls} />
        </Field>
        <Field label="Phone"><Input name="phone" defaultValue={b?.phone} /></Field>
        <Field label="Sort Order"><Input type="number" name="sortOrder" defaultValue={b?.sortOrder ?? 0} /></Field>
      </Grid>
      <div className="mt-4">
        <Check name="active" label="Active branch" defaultChecked={b?.active ?? true} />
      </div>
    </>
  );
}

function Branches({ s }: { s: S }) {
  return (
    <div className="space-y-6">
      <Card title="Branch Locations" description="Branch options shown in the Pay at Branch checkout flow.">
        <div className="overflow-x-auto rounded-lg ring-1 ring-slate-200">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Name</th><th className="p-3">City</th><th className="p-3">Address</th><th className="p-3">Phone</th>
                <th className="p-3">Sort Order</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {s.branches.map((b) => (
                <tr key={b.id} className="border-t border-slate-200 align-top">
                  <td className="p-3 font-medium">{b.name}</td>
                  <td className="p-3">{b.city}</td>
                  <td className="p-3 whitespace-pre-line">{b.address}</td>
                  <td className="p-3">{b.phone}</td>
                  <td className="p-3 tabular-nums">{b.sortOrder}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${b.active ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}>
                      {b.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <details className="inline-block text-left">
                      <summary className="cursor-pointer text-sm font-medium text-navy-900 hover:underline">Edit</summary>
                      <form action={act.updateBranch} className="mt-3 w-[min(32rem,80vw)] rounded-lg bg-slate-50 p-4 ring-1 ring-slate-200">
                        <input type="hidden" name="id" value={b.id} />
                        <BranchFields b={b} />
                        <div className="mt-4 flex justify-end"><Primary>Save Branch</Primary></div>
                      </form>
                    </details>
                    <form action={act.deleteBranch} className="mt-1">
                      <input type="hidden" name="id" value={b.id} />
                      <button className="text-sm font-medium text-red-700 hover:underline">Delete</button>
                    </form>
                  </td>
                </tr>
              ))}
              {!s.branches.length ? <tr><td colSpan={7} className="p-6 text-center text-slate-500">No branches yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Add Branch">
        <form action={act.addBranch}>
          <BranchFields />
          <Actions>
            <Primary>Add Branch</Primary>
          </Actions>
        </form>
      </Card>
    </div>
  );
}

/* 9. Contact Details: stored in Supabase and shown on the public site */
async function Contact() {
  const c = await getContact({ fresh: true });
  return (
    <Card
      title="Contact Details"
      description="Phone, WhatsApp, email, address, office hours and social links. These are live: saving updates the top bar, footer, Contact and About pages, the phone bar, every WhatsApp button, the policies and the business details search engines read."
    >
      <StoreNote />
      <form action={act.saveContactDetails} className="space-y-8">
        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Phone, WhatsApp and email</legend>
          <div className="mt-3"><Grid>
            <Field label="Phone, as shown" hint="How visitors read it, e.g. 03 111 147 247."><Input name="phoneDisplay" defaultValue={c.phoneDisplay} required /></Field>
            <Field label="Phone, international" hint="For the call buttons, e.g. +923111147247."><Input name="phoneE164" defaultValue={c.phoneE164} required /></Field>
            <Field label="WhatsApp number" hint="Any format: 0311 1147247 and +92 311 1147247 both work."><Input name="whatsapp" defaultValue={`+${c.whatsapp}`} required /></Field>
            <Field label="Email"><Input type="email" name="email" defaultValue={c.email} required /></Field>
          </Grid></div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Office address</legend>
          <div className="mt-3"><Grid>
            <Field label="Street" wide><Input name="street" defaultValue={c.address.street} required /></Field>
            <Field label="City"><Input name="city" defaultValue={c.address.city} required /></Field>
            <Field label="Province / region"><Input name="region" defaultValue={c.address.region} /></Field>
            <Field label="Country code" hint="Two letters, e.g. PK."><Input name="country" defaultValue={c.address.country} maxLength={2} required /></Field>
            <Field label="Map search" hint="What the map on Contact and About looks up. Empty = the street and city."><Input name="mapQuery" defaultValue={c.mapQuery} /></Field>
          </Grid></div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Office hours</legend>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {weekDays.map((d) => <Check key={d} name={`day_${d}`} label={d} defaultChecked={c.hours.days.includes(d)} />)}
          </div>
          <div className="mt-4"><Grid>
            <Field label="Opens"><Input type="time" name="opens" defaultValue={c.hours.opens} required /></Field>
            <Field label="Closes"><Input type="time" name="closes" defaultValue={c.hours.closes} required /></Field>
            <Field label="Hours, as shown" hint="The sentence on the site, e.g. Monday to Saturday, 10:00 AM to 7:00 PM. Sunday closed." wide>
              <Input name="hoursDisplay" defaultValue={c.hours.display} required />
            </Field>
          </Grid></div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Social links</legend>
          <p className="mt-1 text-xs text-slate-500">Full https:// links. Leave one empty to hide its icon in the footer.</p>
          <div className="mt-3"><Grid>
            <Field label="Facebook"><Input type="url" name="facebook" defaultValue={c.social.facebook} /></Field>
            <Field label="Instagram"><Input type="url" name="instagram" defaultValue={c.social.instagram} /></Field>
            <Field label="LinkedIn"><Input type="url" name="linkedin" defaultValue={c.social.linkedin} /></Field>
          </Grid></div>
        </fieldset>

        <Actions>
          <Primary disabled={!siteSettingsConfigured}>Save Contact Details</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 9b. Business Details: stored in Supabase and shown on the public site */
async function Business() {
  const b = await getBusiness({ fresh: true });
  const num = (v: number | null) => (v == null ? "" : String(v));
  return (
    <Card
      title="Business Details"
      description="Trust numbers, licences, the company bank account and exchange rates. These are live: saving updates the homepage, footer, About and Contact pages straight away. Leave a field empty to hide it on the website."
    >
      <StoreNote />
      <form action={act.saveBusinessDetails} className="space-y-8">
        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Trust numbers</legend>
          <p className="mt-1 text-xs text-slate-500">Only numbers you can prove. Shown in the trust strip on the homepage and About page.</p>
          <div className="mt-3"><Grid>
            <Field label="Year founded"><Input name="foundedYear" inputMode="numeric" placeholder="2025" defaultValue={num(b.stats.foundedYear)} /></Field>
            <Field label="Travellers served"><Input name="travellersServed" inputMode="numeric" defaultValue={num(b.stats.travellersServed)} /></Field>
            <Field label="Tours planned"><Input name="toursPlanned" inputMode="numeric" defaultValue={num(b.stats.toursPlanned)} /></Field>
            <Field label="Visa success rate (%)"><Input name="visaSuccessPercent" inputMode="numeric" defaultValue={num(b.stats.visaSuccessPercent)} /></Field>
          </Grid></div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Licences and registrations</legend>
          <div className="mt-3">
            <Field label="One per line: Name | Number" hint="Example: DTS Licence | 1234. Shown in the footer, trust strip and About page.">
              <textarea name="licences" rows={3} defaultValue={b.licences.map((l) => `${l.name} | ${l.number}`).join("\n")} className={inputCls} />
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Company bank account</legend>
          <p className="mt-1 text-xs text-slate-500">Shown on the Contact page only. Fill in all four, or leave all empty.</p>
          <div className="mt-3"><Grid>
            <Field label="Bank"><Input name="bank" defaultValue={b.bankAccount?.bank ?? ""} /></Field>
            <Field label="Account title"><Input name="bankTitle" defaultValue={b.bankAccount?.title ?? ""} /></Field>
            <Field label="Account number"><Input name="bankAccount" defaultValue={b.bankAccount?.account ?? ""} /></Field>
            <Field label="IBAN"><Input name="iban" defaultValue={b.bankAccount?.iban ?? ""} /></Field>
          </Grid></div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Exchange rates</legend>
          <p className="mt-1 text-xs text-slate-500">
            PKR per 1 unit, for the currency switch in the top bar. The switch is hidden while all are empty.
            {b.currency.updated ? ` Last changed ${b.currency.updated}.` : ""}
          </p>
          <div className="mt-3"><Grid>
            {(["GBP", "AED", "SAR"] as const).map((c) => (
              <Field key={c} label={`${c} rate`}><Input name={`rate_${c}`} inputMode="decimal" defaultValue={num(b.currency.rates[c])} /></Field>
            ))}
          </Grid></div>
        </fieldset>

        <Actions>
          <Primary disabled={!siteSettingsConfigured}>Save Business Details</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 10. Currency */
function Currency({ s }: { s: S }) {
  return (
    <Card title="Currency" description="Currency selector for flight searches and the default currency.">
      <form action={act.saveCurrency} className="space-y-5">
        <Check name="selectorEnabled" label="Enable Currency Selector" hint="Lets users pick a currency for flight searches in the navbar" defaultChecked={s.currency.selectorEnabled} />
        <div className="max-w-xs">
          <Field label="Default Currency">
            <select name="defaultCurrency" defaultValue={s.currency.defaultCurrency} className={inputCls}>
              <option value="PKR">PKR</option>
              <option value="USD">USD</option>
            </select>
          </Field>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-navy-900">Selectable currencies</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {currencies.map((c) => <Check key={c} name={`cur_${c}`} label={c} defaultChecked={s.currency.selectable.includes(c)} />)}
          </div>
        </fieldset>
        <Actions>
          <Primary>Save Currency Settings</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 11. Flight Provider (Sabre) */
function Sabre({ s }: { s: S }) {
  const v = s.sabre;
  return (
    <Card
      title="Flight Provider (Sabre)"
      description="Live flight search and the fare calendar use these credentials. While Sabre is off, flight search shows sample fares and the fare calendar shows no prices."
    >
      <form action={act.saveSabre} className="space-y-5">
        <Check name="enabled" label="Enable live Sabre search" hint="All credentials below are required" defaultChecked={v.enabled} />
        <Grid>
          <Field label="API Base URL" wide>
            <PresetInput
              name="baseUrl"
              defaultValue={v.baseUrl}
              presets={[{ label: "Certification (test)", value: sabreBaseUrls.cert }, { label: "Production", value: sabreBaseUrls.prod }]}
            />
          </Field>
          <Field label="Client ID" hint="From the Sabre Dev Studio application"><Input name="clientId" defaultValue={v.clientId} /></Field>
          <Field label="Client Secret" hint={secretHint(v.hasClientSecret)}><SecretInput name="clientSecret" saved={v.hasClientSecret} /></Field>
          <Field label="Pseudo City Code (PCC)"><Input name="pcc" defaultValue={v.pcc} /></Field>
          <Field label="CPA ID"><Input name="cpaId" defaultValue={v.cpaId} /></Field>
          <Field label="Requestor Company Code"><Input name="requestorCompanyCode" defaultValue={v.requestorCompanyCode} /></Field>
          <Field label="ISO Country"><Input name="isoCountry" defaultValue={v.isoCountry} maxLength={2} /></Field>
          <Field label="ISO Currency"><Input name="isoCurrency" defaultValue={v.isoCurrency} maxLength={3} /></Field>
          <Field label="Flight Search Endpoint"><Input name="searchEndpoint" defaultValue={v.searchEndpoint} placeholder="/v…/offers/shop" /></Field>
          <Field label="Fare Calendar Endpoint"><Input name="fareCalendarEndpoint" defaultValue={v.fareCalendarEndpoint} /></Field>
          <Field label="Airlines to Search" hint="Two-letter airline codes, comma-separated" wide>
            <textarea name="airlines" defaultValue={v.airlines} rows={2} placeholder="PK, EK, QR, SV" className={inputCls} />
          </Field>
        </Grid>
        <Check name="ndc" label="NDC content" hint="Turn on only if the Sabre account is NDC-certified" defaultChecked={v.ndc} />
        <Actions>
          <Secondary formAction={act.testSabre}>Test Connection</Secondary>
          <Primary>Save Sabre Settings</Primary>
        </Actions>
      </form>
    </Card>
  );
}

/* 12. Email (SMTP) */
function Email({ s }: { s: S }) {
  const v = s.smtp;
  return (
    <Card
      title="Email (SMTP)"
      description="Verification emails, password reset emails and Contact Us messages go through this server. Until it is saved, sign-up and password reset cannot send emails."
    >
      <form action={act.saveSmtp} className="space-y-5">
        <Grid>
          <Field label="SMTP Host"><Input name="host" defaultValue={v.host} placeholder="smtp.example.com" /></Field>
          <Field label="Port">
            <PresetInput
              name="port"
              type="number"
              defaultValue={String(v.port)}
              presets={[{ label: "STARTTLS (587)", value: "587" }, { label: "SSL/TLS (465)", value: "465" }]}
            />
          </Field>
          <Field label="Username"><Input name="username" defaultValue={v.username} autoComplete="off" /></Field>
          <Field label="Password" hint={secretHint(v.hasPassword)}><SecretInput name="password" saved={v.hasPassword} /></Field>
          <Field label="From Name" hint="Shown as the sender in the inbox"><Input name="fromName" defaultValue={v.fromName} /></Field>
          <Field label="From Email" hint="Most servers require this to match the username"><Input type="email" name="fromEmail" defaultValue={v.fromEmail} /></Field>
          <Field label="Send test email to (optional)" hint="Leave blank to only check that the server accepts the login" wide>
            <Input type="email" name="testTo" />
          </Field>
        </Grid>
        <Actions>
          <Secondary formAction={act.testSmtp}>Test Connection</Secondary>
          <Primary>Save SMTP Settings</Primary>
        </Actions>
      </form>
    </Card>
  );
}

export const sections: Record<AreaId, (p: { s: S }) => React.ReactNode | Promise<React.ReactNode>> = {
  brand: Brand,
  analytics: Analytics,
  "google-sign-in": GoogleSignIn,
  "form-protection": FormProtection,
  "error-tracking": ErrorTracking,
  pricing: Pricing,
  payments: Payments,
  branches: Branches,
  contact: Contact,
  business: Business,
  currency: Currency,
  sabre: Sabre,
  email: Email,
};
