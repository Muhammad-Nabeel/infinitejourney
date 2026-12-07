import { listObjects, r2Configured } from "@/lib/r2";
import { currencies, paymentMethods, sabreBaseUrls, tracingRates, type Branch, type PublicSettings } from "@/lib/settings";
import { businessStoreConfigured, getBusiness } from "@/lib/business";
import { site } from "@/lib/site";
import { CopyButton } from "../media/CopyButton";
import * as act from "./actions";
import type { AreaId } from "./areas";
import { AnalyticsGuide } from "./AnalyticsGuide";
import { PresetInput } from "./PresetInput";
import { Actions, Card, Check, Field, Grid, Input, Note, Primary, Secondary, SecretInput, inputCls, secretHint } from "./ui";

type S = PublicSettings;

/* 1. Brand */
async function Brand({ s }: { s: S }) {
  let library: { key: string; url: string }[] = [];
  if (r2Configured) {
    try {
      library = (await listObjects()).filter((o) => /\.(png|jpe?g|webp|svg)$/i.test(o.key)).slice(0, 60);
    } catch {
      library = [];
    }
  }
  return (
    <Card title="Brand" description="Brand name and logo shown in the header, footer, page titles, emails and search results. Logos are stored on Cloudflare R2.">
      <form action={act.saveBrandName} className="flex flex-wrap items-end gap-3">
        <div className="min-w-64 flex-1">
          <Field label="Brand Name">
            <Input name="name" defaultValue={s.brand.name} required />
          </Field>
        </div>
        <Primary>Save Name</Primary>
      </form>

      <div className="mt-8 border-t border-slate-100 pt-6">
        <p className="text-sm font-medium text-navy-900">Logo</p>
        <div className="mt-3 flex flex-wrap items-center gap-6">
          <div className="flex h-24 w-56 items-center justify-center rounded-lg bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px] ring-1 ring-slate-200">
            {s.brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.brand.logoUrl} alt="Current logo" className="max-h-16 max-w-48 object-contain" />
            ) : (
              <span className="text-xs text-slate-500">No logo: the site uses its built-in logo</span>
            )}
          </div>
          {s.brand.logoUrl ? (
            <form action={act.removeLogo}>
              <button className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">Remove</button>
            </form>
          ) : null}
        </div>

        {!r2Configured ? (
          <div className="mt-4">
            <Note tone="amber">Cloudflare R2 is not connected, so logos cannot be uploaded yet. Set the R2_* variables (see Media).</Note>
          </div>
        ) : (
          <>
            <form action={act.uploadLogo} className="mt-4 flex flex-wrap items-end gap-3">
              <Field label="Replace logo" hint="PNG, JPG, WebP or SVG, max 2 MB. A wide logo about 36 px tall works best.">
                <input type="file" name="logo" required accept="image/png,image/jpeg,image/webp,image/svg+xml" className="text-sm" />
              </Field>
              <Secondary>Replace Logo</Secondary>
            </form>

            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-semibold text-navy-900">From Library</summary>
              {library.length ? (
                <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                  {library.map((o) => (
                    <li key={o.key}>
                      <form action={act.chooseLogo}>
                        <input type="hidden" name="url" value={o.url} />
                        <button title={o.key} className="flex h-20 w-full items-center justify-center rounded-lg bg-slate-50 p-2 ring-1 ring-slate-200 hover:ring-brand">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={o.url} alt={o.key} loading="lazy" className="max-h-full max-w-full object-contain" />
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-500">No images in the media library yet.</p>
              )}
            </details>
          </>
        )}
      </div>
    </Card>
  );
}

/* 2. Site Analytics */
function Analytics({ s }: { s: S }) {
  return (
    <>
      <Card
        title="Website Tracking Tag"
        description="The tag loaded on every public page (flights, hotels, Umrah, tours, visa and payment). Reporting credentials for the admin dashboard are stored separately."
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
              <Field label="GTM Container ID" hint="Loaded on every page. All tags run inside this container.">
                <Input name="gtmId" defaultValue={s.analytics.gtmId} placeholder="GTM-XXXXXXX" />
              </Field>
              <Field label="GA4 Measurement ID" hint="In GTM mode the site does not load this directly; use it in the GA4 tags inside the GTM container.">
                <Input name="ga4Id" defaultValue={s.analytics.ga4Id} placeholder="G-XXXXXXXXXX" />
              </Field>
            </Grid>
          </div>
          <Actions>
            <Primary>Save Site Analytics</Primary>
          </Actions>
        </form>
      </Card>
      <AnalyticsGuide />
    </>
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
      description="Adds a security check to sign-up, forgot password, contact, every enquiry form, flight booking requests, reviews and the chat request form. Most visitors pass automatically without a puzzle. Setup is free."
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

/* 9. Contact Details */
function Contact({ s }: { s: S }) {
  return (
    <Card title="Contact Details" description="Shown on the Contact Us page, the footer, the Arrange a Call page and in search-engine business details.">
      <form action={act.saveContact}>
        <Grid>
          <Field label="Support Email"><Input type="email" name="email" defaultValue={s.contact.email} /></Field>
          <Field label="WhatsApp Number"><Input name="whatsapp" defaultValue={s.contact.whatsapp} placeholder="+92…" /></Field>
          <Field label="Mobile Number"><Input name="mobile" defaultValue={s.contact.mobile} /></Field>
          <Field label="Landline Number"><Input name="landline" defaultValue={s.contact.landline} /></Field>
          <Field label="Office Address" wide><Input name="address" defaultValue={s.contact.address} /></Field>
        </Grid>
        <Actions>
          <Primary>Save Contact Details</Primary>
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
      {!businessStoreConfigured ? (
        <div className="mb-5">
          <Note tone="amber">Supabase is not connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY), so changes cannot be saved. The website shows the defaults from its code.</Note>
        </div>
      ) : null}
      <form action={act.saveBusinessDetails} className="space-y-8">
        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Trust numbers</legend>
          <p className="mt-1 text-xs text-slate-500">Only numbers you can prove. Shown in the trust strip on the homepage and About page.</p>
          <div className="mt-3"><Grid>
            <Field label="Years in business"><Input name="yearsInBusiness" inputMode="numeric" defaultValue={num(b.stats.yearsInBusiness)} /></Field>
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
          <Primary disabled={!businessStoreConfigured}>Save Business Details</Primary>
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
