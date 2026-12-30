"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import type { Business } from "@/lib/business";
import type { Dictionary } from "@/lib/dictionaries/en";
import { formatDay } from "@/lib/dates";
import { href } from "@/lib/i18n";
import { durationLabel, isFamily, money, priceTrip, travellerLimits, type InsuranceDuration, type InsurancePlan, type InsuranceType } from "@/lib/insurance";
import { familyError, nomineeRelations, passportNumber, policyErrors, travellerErrors, uncoveredError, type InsuranceTraveller, type PolicyDetails } from "@/lib/insurance-booking";
import { Amount } from "../insurance/Amount";
import { ContactFields, contactErrors, emptyContact, FieldGroup, focusFirstError, RequestReceived, SelectField, SubmitRequest, TextField, today, useRequest, useToday, type Contact } from "./request-kit";

const nobody: InsuranceTraveller = { name: "", born: "", passport: "", cnic: "" };

type Errors = {
  travellers: Partial<Record<keyof InsuranceTraveller, string>>[];
  /** Who is on a family plan. */
  family?: string;
  policy: Partial<Record<keyof PolicyDetails, string>>;
  contact: ReturnType<typeof contactErrors>;
};
const noErrors: Errors = { travellers: [], policy: {}, contact: {} };

/**
 * The travel insurance booking, as EasyTrip's insurance-booking-form.tsx: every traveller's passport details, the
 * address and nominee for the policy, and the contact details. The total follows the travellers' ages; the server
 * works it out again before it saves the booking.
 */
export function InsuranceBookingForm({ t, locale, plan, search, bank }: {
  t: Dictionary["enquiry"];
  locale: "en" | "ur";
  plan: Pick<InsurancePlan, "id" | "insurer" | "name" | "currency" | "prices" | "discount_percent" | "age_loadings">;
  search: { country: { code: string; name: string }; duration: InsuranceDuration; type: InsuranceType; start: string };
  /** The company account from Admin → Settings: shown after booking. Null: an adviser arranges payment. */
  bank: Business["bankAccount"];
}) {
  const { country, duration, type, start } = search;
  const { min, max } = travellerLimits(type);
  const latestBirth = useToday();
  const [travellers, setTravellers] = useState<InsuranceTraveller[]>(() => Array.from({ length: min }, () => nobody));
  const [policy, setPolicy] = useState<PolicyDetails>({ address: "", nominee: "", relation: "" });
  const [contact, setContact] = useState<Contact>(emptyContact);
  const [errors, setErrors] = useState<Errors>(noErrors);
  const { check, ...request } = useRequest("/api/insurance-booking");

  const births = travellers.map((x) => x.born);
  const price = priceTrip(plan, duration, type, births, start);
  const older = price?.increases.flatMap((x, i) => (x ? [`Traveller ${i + 1} +${x}%`] : [])) ?? [];
  const planName = `${plan.insurer} ${plan.name}`;

  const setTraveller = (i: number, patch: Partial<InsuranceTraveller>) => {
    setTravellers((all) => all.map((x, n) => (n === i ? { ...x, ...patch } : x)));
    // A corrected field loses its error at once
    setErrors((e) => ({ ...e, family: undefined, travellers: e.travellers.map((x, n) => (n === i ? { ...x, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) } : x)) }));
  };
  const setPolicyField = (patch: Partial<PolicyDetails>) => {
    setPolicy((x) => ({ ...x, ...patch }));
    setErrors((e) => ({ ...e, policy: { ...e.policy, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) } }));
  };
  const remove = (i: number) => {
    setTravellers((all) => all.filter((_, n) => n !== i));
    setErrors((e) => ({ ...e, family: undefined, travellers: e.travellers.filter((_, n) => n !== i) }));
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const people = travellers.map((x, i) => {
      const found = travellerErrors(x, today());
      if (!found.born && price?.increases[i] === null) found.born = uncoveredError;
      return found;
    });
    const next: Errors = {
      travellers: people,
      family: type === "family" && people.every((x) => !x.born) && !isFamily(births, start) ? familyError : undefined,
      policy: policyErrors(policy),
      contact: contactErrors(contact, t, { emailRequired: true }),
    };
    setErrors(next);
    if (next.family || [...people, next.policy, next.contact].some((x) => Object.values(x).some(Boolean))) return focusFirstError(form);
    await request.send(
      {
        plan: plan.id,
        country: country.code,
        duration,
        type,
        start,
        travellers,
        ...policy,
        name: contact.name.trim(),
        phone: contact.phone.trim(),
        email: contact.email.trim(),
        message: contact.message.trim(),
        locale,
        website: `${new FormData(form).get("website") ?? ""}`,
      },
      { type: "insurance", page: "/travel-insurance/book" },
    );
  }

  if (request.state === "done") {
    const { ref, total = price?.total ?? 0 } = request.answer;
    const amount = money(total, plan.currency);
    const pay = bank && !price?.confirm ? bank : null;
    return (
      <RequestReceived
        t={t}
        text={`Thank you, ${contact.name.trim()}. ${
          price?.confirm
            ? "Your booking is saved. Someone on it is over 65, so an adviser confirms the final price with you before you pay."
            : pay
              ? "Your booking is saved. To complete it, pay by bank transfer and send us the payment screenshot on WhatsApp."
              : "Your booking is pending until an adviser checks it. They will contact you to arrange payment, then send your policy by email and WhatsApp."
        }`}
        reference={ref}
        whatsapp={{
          intro: pay ? `Assalam o Alaikum, I have paid ${amount} for my travel insurance booking` : "Assalam o Alaikum, I booked travel insurance on your website",
          label: pay ? "Send the payment screenshot on WhatsApp" : undefined,
          details: { Name: contact.name.trim(), Plan: planName, Destination: country.name, Duration: `${durationLabel(duration)} from ${formatDay(start)}`, Travellers: String(travellers.length), Total: amount },
          source: "insurance_booking",
        }}
      >
        {pay ? (
          <div className="mb-6 rounded-[var(--radius-card)] bg-slate-50 p-5 ring-1 ring-slate-200">
            <h3 className="font-bold">Pay by bank transfer</h3>
            <dl className="mt-3 divide-y divide-slate-200 text-sm">
              {[["Amount to pay", amount], ["Account title", pay.title], ["Account number", pay.account], ["IBAN", pay.iban], ["Bank", pay.bank]].filter(([, v]) => v).map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-4 py-2.5">
                  <dt className="text-slate-600">{label}</dt>
                  <dd className="font-semibold break-words" dir="ltr">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </RequestReceived>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-8">
      <div>
        <h2 className="text-lg font-bold">Travellers</h2>
        <p className="mt-1 text-sm text-slate-600">{type === "family" ? "Husband, wife and up to 3 children under 18, as in their passports." : "Everyone who needs cover, as in their passports."}</p>
        <div className="mt-4 grid gap-4">
          {travellers.map((x, i) => {
            const e = errors.travellers[i] ?? {};
            const id = (f: string) => `traveller-${i + 1}-${f}`;
            return (
              <fieldset key={i} className="relative min-w-0 rounded-2xl border border-slate-200 p-4 sm:p-5">
                <legend className="sr-only">Traveller {i + 1}</legend>
                <p className="mb-3 font-semibold" aria-hidden>Traveller {i + 1}</p>
                {travellers.length > min ? (
                  <button type="button" onClick={() => remove(i)} aria-label={`Remove traveller ${i + 1}`} className="absolute end-4 top-4 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-red-700 hover:underline sm:end-5">
                    <Trash2 className="size-4" aria-hidden /> Remove
                  </button>
                ) : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField id={id("name")} label="Full name (as in passport)" required error={e.name} maxLength={100} value={x.name} onChange={(ev) => setTraveller(i, { name: ev.target.value })} />
                  <TextField id={id("born")} label="Date of birth" required error={e.born} type="date" max={latestBirth} value={x.born} onChange={(ev) => setTraveller(i, { born: ev.target.value })} />
                  <TextField id={id("passport")} label="Passport number" required error={e.passport} dir="ltr" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={30} inputClass="uppercase" value={x.passport} onChange={(ev) => setTraveller(i, { passport: ev.target.value })} onBlur={() => setTraveller(i, { passport: passportNumber(x.passport) })} />
                  <TextField id={id("cnic")} label="CNIC / B-Form" hint="Optional for children." error={e.cnic} dir="ltr" inputMode="numeric" autoComplete="off" maxLength={20} placeholder="35202-1234567-1" value={x.cnic} onChange={(ev) => setTraveller(i, { cnic: ev.target.value })} />
                </div>
              </fieldset>
            );
          })}
        </div>
        {errors.family ? <p role="alert" className="mt-3 text-sm text-red-600">{errors.family}</p> : null}
        {travellers.length < max ? (
          <button type="button" onClick={() => setTravellers((all) => [...all, nobody])} className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold hover:border-brand hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-brand">
            <Plus className="size-4" aria-hidden /> Add traveller
          </button>
        ) : null}
      </div>

      <FieldGroup legend="Policy details">
        <TextField className="sm:col-span-2" id="policy-address" label="Residential address in Pakistan" required error={errors.policy.address} autoComplete="street-address" maxLength={300} value={policy.address} onChange={(ev) => setPolicyField({ address: ev.target.value })} />
        <TextField id="policy-nominee" label="Nominee's full name" required error={errors.policy.nominee} maxLength={100} value={policy.nominee} onChange={(ev) => setPolicyField({ nominee: ev.target.value })} />
        <SelectField id="policy-relation" label="Relationship" required error={errors.policy.relation} value={policy.relation} onChange={(ev) => setPolicyField({ relation: ev.target.value })} options={[["", "Choose one"], ...nomineeRelations.map((x) => [x, x] as const)]} />
      </FieldGroup>

      <FieldGroup legend="Your details">
        <ContactFields
          prefix="contact"
          t={t}
          value={contact}
          errors={errors.contact}
          emailRequired
          onChange={(patch) => { setContact((c) => ({ ...c, ...patch })); setErrors((x) => ({ ...x, contact: { ...x.contact, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) } })); }}
          message={{ label: t.message, placeholder: "Visa appointment date, embassy requirements…" }}
        />
      </FieldGroup>

      {price ? (
        <div className="rounded-2xl bg-accent-soft px-5 py-4">
          <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span>{price.confirm ? "Standard price" : "Total"} for {travellers.length} traveller{travellers.length === 1 ? "" : "s"}</span>
            <strong className="text-2xl" aria-live="polite"><Amount value={price.total} currency={plan.currency} /></strong>
          </p>
          {price.confirm ? <p className="mt-2 text-sm text-slate-700">Someone on this plan is over 65, so an adviser confirms the final price before you pay.</p> : older.length ? <p className="mt-2 text-sm text-slate-700">Includes the insurer&apos;s increase for age: {older.join(", ")}.</p> : null}
        </div>
      ) : null}

      <SubmitRequest
        check={check}
        label="Book this plan"
        sending={t.sending}
        busy={request.state === "sending"}
        error={request.state === "error" ? (request.answer.error ?? t.failed) : undefined}
        note="No payment is taken on this page."
      />
      <p className="-mt-5 text-center text-xs text-slate-500">
        We use passport, CNIC and nominee details only to issue your policy. See our <Link href={href(locale, "/privacy-policy")} className="underline">privacy policy</Link>.
      </p>
    </form>
  );
}
