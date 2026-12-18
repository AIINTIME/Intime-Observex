"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { FieldError, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { content } from "@/lib/content";
import { discoveryRequestSchema, toFieldErrors, type DiscoveryFieldErrors } from "@/lib/discovery-schema";

type Values = {
  name: string;
  email: string;
  company: string;
  role: string;
  country: string;
  useCases: string[];
  siteType: string;
  cameraRange: string;
  message: string;
  consent: boolean;
  website: string;
};

type Status = "idle" | "submitting" | "success" | "failure" | "rate-limited";

const initialValues: Values = {
  name: "",
  email: "",
  company: "",
  role: "",
  country: "",
  useCases: [],
  siteType: "",
  cameraRange: "",
  message: "",
  consent: false,
  website: "",
};

const FIELD_ORDER = ["name", "email", "company", "role", "country", "useCases", "siteType", "cameraRange", "message", "consent"] as const;

function readUtm() {
  const params = new URLSearchParams(window.location.search);
  const pick = (key: string) => params.get(key) ?? undefined;
  return {
    utmSource: pick("utm_source"),
    utmMedium: pick("utm_medium"),
    utmCampaign: pick("utm_campaign"),
    utmTerm: pick("utm_term"),
    utmContent: pick("utm_content"),
  };
}

export function DiscoveryForm() {
  const { form } = content;
  const [values, setValues] = useState<Values>(initialValues);
  const [errors, setErrors] = useState<DiscoveryFieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [referenceId, setReferenceId] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));

  function focusFirstError(found: DiscoveryFieldErrors) {
    const first = FIELD_ORDER.find((field) => found[field]);
    if (first) document.getElementById(`field-${first}`)?.focus();
  }

  async function submit() {
    const payload = { ...values, ...readUtm() };
    const parsed = discoveryRequestSchema.safeParse(payload);
    if (!parsed.success) {
      const found = toFieldErrors(parsed.error);
      setErrors(found);
      setStatus("idle");
      focusFirstError(found);
      return;
    }

    setErrors({});
    setStatus("submitting");
    try {
      const response = await fetch("/api/discovery-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.status === 201) {
        const data = (await response.json()) as { referenceId: string };
        setReferenceId(data.referenceId);
        setStatus("success");
        requestAnimationFrame(() => successRef.current?.focus());
        return;
      }
      if (response.status === 400) {
        const data = (await response.json()) as { fields?: DiscoveryFieldErrors };
        const found = data.fields ?? {};
        setErrors(found);
        setStatus(Object.keys(found).length > 0 ? "idle" : "failure");
        focusFirstError(found);
        return;
      }
      setStatus(response.status === 429 ? "rate-limited" : "failure");
    } catch {
      setStatus("failure");
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status !== "submitting") void submit();
  }

  function toggleUseCase(option: string) {
    set("useCases", values.useCases.includes(option) ? values.useCases.filter((item) => item !== option) : [...values.useCases, option]);
  }

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-2xl border-2 border-navy bg-white p-6 sm:p-8">
        <h3 className="text-2xl font-bold text-navy">{form.success.title}</h3>
        <p className="mt-2 text-muted">{form.success.body}</p>
        <p className="mt-5 text-sm font-semibold text-muted">{form.success.referenceLabel}</p>
        <p className="mt-1 text-2xl font-bold tracking-wide text-navy" data-testid="reference-id">
          {referenceId}
        </p>
      </div>
    );
  }

  const busy = status === "submitting";
  const failed = status === "failure" || status === "rate-limited";

  return (
    <form noValidate onSubmit={onSubmit} aria-busy={busy} className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="field-name" label={form.fields.name} value={values.name} onChange={(v) => set("name", v)} error={errors.name} autoComplete="name" />
        <TextField id="field-email" label={form.fields.email} type="email" value={values.email} onChange={(v) => set("email", v)} error={errors.email} autoComplete="email" />
        <TextField id="field-company" label={form.fields.company} value={values.company} onChange={(v) => set("company", v)} error={errors.company} autoComplete="organization" />
        <TextField id="field-role" label={form.fields.role} value={values.role} onChange={(v) => set("role", v)} error={errors.role} autoComplete="organization-title" />
        <SelectField id="field-country" label={form.fields.country} value={values.country} options={form.options.country} placeholder={form.placeholders.select} onChange={(v) => set("country", v)} error={errors.country} />
        <SelectField id="field-siteType" label={form.fields.siteType} value={values.siteType} options={form.options.siteType} placeholder={form.placeholders.select} onChange={(v) => set("siteType", v)} error={errors.siteType} />
        <SelectField id="field-cameraRange" label={form.fields.cameraRange} value={values.cameraRange} options={form.options.cameraRange} placeholder={form.placeholders.select} onChange={(v) => set("cameraRange", v)} error={errors.cameraRange} />
      </div>

      <fieldset aria-describedby={errors.useCases ? "field-useCases-error" : undefined}>
        <legend className="text-sm font-semibold text-navy">{form.fields.useCases}</legend>
        <div className="mt-2 space-y-1">
          {form.options.useCases.map((option, index) => (
            <label key={option} className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
              <input
                id={index === 0 ? "field-useCases" : undefined}
                type="checkbox"
                checked={values.useCases.includes(option)}
                onChange={() => toggleUseCase(option)}
                className="size-5 accent-navy"
              />
              {option}
            </label>
          ))}
        </div>
        <FieldError id="field-useCases-error" message={errors.useCases} />
      </fieldset>

      <TextAreaField id="field-message" label={form.fields.message} hint={form.optional} value={values.message} onChange={(v) => set("message", v)} error={errors.message} />

      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => set("website", event.target.value)} />
        </label>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-base">
          <input
            id="field-consent"
            type="checkbox"
            checked={values.consent}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "field-consent-error" : undefined}
            onChange={(event) => set("consent", event.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-navy"
          />
          <span>
            {form.consent.before}
            <Link href="/privacy" className="font-semibold text-navy underline underline-offset-4">
              {form.consent.linkText}
            </Link>
            {form.consent.after}
          </span>
        </label>
        <FieldError id="field-consent-error" message={errors.consent} />
      </div>

      {failed ? (
        <div role="alert" className="rounded-lg border-2 border-red-800 bg-red-50 p-4">
          <p className="font-bold text-red-900">{form.failure.title}</p>
          <p className="mt-1 text-red-900">{status === "rate-limited" ? form.rateLimited : form.failure.body}</p>
          <button
            type="button"
            onClick={() => void submit()}
            className="mt-3 inline-flex min-h-11 items-center rounded-lg border-2 border-red-900 bg-white px-4 font-semibold text-red-900"
          >
            {form.failure.retry}
          </button>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border-2 border-navy bg-navy px-6 text-base font-semibold text-white hover:bg-navy-soft disabled:cursor-wait disabled:opacity-80 sm:w-auto"
      >
        {busy ? form.submitting : form.submit}
      </button>
    </form>
  );
}
