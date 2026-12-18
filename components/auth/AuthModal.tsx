"use client";

import { Eye, EyeOff, LockKeyhole, Mail, ScanEye, User, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { markTab } from "@/lib/auth-client";
import { DASHBOARD_PATH, PASSWORD_MAX, PASSWORD_MIN } from "@/lib/auth-constants";
import { loginSchema, signupSchema, toAuthFieldErrors, type AuthFieldErrors, type AuthFieldName } from "@/lib/auth-schema";

export type AuthMode = "login" | "signup";

const COPY = {
  login: { title: "Welcome back", lead: "Log in to open your site operations dashboard.", submit: "Log in", busy: "Logging in" },
  signup: { title: "Create your account", lead: "Sign up to get into the Vision AI dashboard.", submit: "Create account", busy: "Creating account" },
} as const;

const FORM_ERRORS: Record<number, string> = {
  401: "Incorrect email or password.",
  403: "This request was blocked. Reload the page and try again.",
  429: "Too many attempts. Wait a few minutes and try again.",
};
const GENERIC_ERROR = "Something went wrong on our side. Please try again.";

type Values = { name: string; email: string; password: string };
const EMPTY: Values = { name: "", email: "", password: "" };
const ORDER: AuthFieldName[] = ["name", "email", "password"];

function Field({
  id, label, icon, error, children,
}: { id: string; label: string; icon: ReactNode; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="auth-label">
        {label}
      </label>
      <div className="auth-control" data-invalid={error ? "" : undefined}>
        <span className="auth-icon" aria-hidden="true">
          {icon}
        </span>
        {children}
      </div>
      <p id={`${id}-error`} className="auth-error" aria-live="polite">
        {error}
      </p>
    </div>
  );
}

function Rule({ met, children }: { met: boolean; children: ReactNode }) {
  return (
    <li data-met={met ? "" : undefined}>
      <span aria-hidden="true" className="auth-dot" />
      {children}
      <span className="sr-only">{met ? " (done)" : " (not yet)"}</span>
    </li>
  );
}

/**
 * Glass sign in / sign up pop-up. A native <dialog> opened with showModal, so focus stays inside, Escape closes it and the
 * page behind is inert. A successful request sets the session cookie, marks this tab as the signed in one and opens the dashboard.
 */
export function AuthModal({
  open, mode, onModeChange, onClose,
}: { open: boolean; mode: AuthMode; onModeChange: (mode: AuthMode) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState(false);
  const copy = COPY[mode];
  const id = (field: string) => `${uid}-${field}`;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Freeze the page behind (it scrolls with Lenis, so wheel and touch on the backdrop are swallowed as well).
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const swallow = (e: Event) => {
      if (e.target === dialog) e.preventDefault();
    };
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.addEventListener("wheel", swallow, { passive: false });
    dialog.addEventListener("touchmove", swallow, { passive: false });
    return () => {
      document.documentElement.style.overflow = previous;
      dialog.removeEventListener("wheel", swallow);
      dialog.removeEventListener("touchmove", swallow);
    };
  }, [open]);

  function switchMode(next: AuthMode) {
    if (next === mode || busy) return;
    setErrors({});
    setFormError("");
    setReveal(false);
    setValues((v) => ({ ...v, password: "" }));
    onModeChange(next);
  }

  function focusFirst(found: AuthFieldErrors) {
    const first = ORDER.find((field) => found[field]);
    if (first) document.getElementById(id(first))?.focus();
  }

  async function submit() {
    const payload = mode === "signup" ? values : { email: values.email, password: values.password };
    const parsed = (mode === "signup" ? signupSchema : loginSchema).safeParse(payload);
    if (!parsed.success) {
      const found = toAuthFieldErrors(parsed.error);
      setErrors(found);
      setFormError("");
      focusFirst(found);
      return;
    }

    setErrors({});
    setFormError("");
    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        markTab();
        window.location.assign(DASHBOARD_PATH);
        return; // Stay busy while the browser leaves the page.
      }
      const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: AuthFieldErrors };
      if (response.status === 400 && data.fields && Object.keys(data.fields).length > 0) {
        setErrors(data.fields);
        focusFirst(data.fields);
      } else if (response.status === 409) {
        const found = { email: "An account with this email already exists. Try logging in." };
        setErrors(found);
        focusFirst(found);
      } else {
        setFormError(FORM_ERRORS[response.status] ?? GENERIC_ERROR);
      }
    } catch {
      setFormError("Could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!busy) void submit();
  }

  const set = (key: keyof Values, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const pw = values.password;
  const described = (field: AuthFieldName, extra?: string) =>
    [errors[field] ? `${id(field)}-error` : "", extra ?? ""].filter(Boolean).join(" ") || undefined;

  return (
    <dialog
      ref={ref}
      className="auth-dialog"
      aria-labelledby={id("title")}
      data-lenis-prevent
      onClose={onClose}
      // A click on the dim backdrop lands on the dialog element itself, not on the panel inside it.
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) e.currentTarget.close();
      }}
    >
      <div className="auth-panel">
        <span className="auth-glows" aria-hidden="true">
          <span className="auth-glow auth-glow-a" />
          <span className="auth-glow auth-glow-b" />
        </span>
        <button type="button" className="auth-close" aria-label="Close" onClick={() => ref.current?.close()}>
          <X strokeWidth={2.4} aria-hidden="true" />
        </button>

        <div className="auth-brand">
          <ScanEye strokeWidth={1.7} aria-hidden="true" />
          <span>Vision AI</span>
        </div>

        <div role="tablist" aria-label="Account" className="auth-tabs" data-mode={mode}>
          {(["login", "signup"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={id(`tab-${tab}`)}
              aria-selected={mode === tab}
              aria-controls={id("form")}
              tabIndex={mode === tab ? 0 : -1}
              onClick={() => switchMode(tab)}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  switchMode(tab === "login" ? "signup" : "login");
                  document.getElementById(id(`tab-${tab === "login" ? "signup" : "login"}`))?.focus();
                }
              }}
            >
              {tab === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>

        <h2 id={id("title")} className="auth-title">
          {copy.title}
        </h2>
        <p className="auth-lead">{copy.lead}</p>

        <form
          id={id("form")}
          role="tabpanel"
          aria-labelledby={id(`tab-${mode}`)}
          noValidate
          onSubmit={onSubmit}
          aria-busy={busy}
          className="auth-form"
        >
          {mode === "signup" ? (
            <Field id={id("name")} label="Full name" icon={<User />} error={errors.name}>
              <input
                id={id("name")}
                name="name"
                type="text"
                autoComplete="name"
                value={values.name}
                maxLength={80}
                aria-required="true"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={described("name")}
                onChange={(e) => set("name", e.target.value)}
              />
            </Field>
          ) : null}

          <Field id={id("email")} label="Work email" icon={<Mail />} error={errors.email}>
            <input
              id={id("email")}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={values.email}
              maxLength={254}
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={described("email")}
              onChange={(e) => set("email", e.target.value)}
            />
          </Field>

          <Field id={id("password")} label="Password" icon={<LockKeyhole />} error={errors.password}>
            <input
              id={id("password")}
              name="password"
              type={reveal ? "text" : "password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={pw}
              maxLength={PASSWORD_MAX}
              aria-required="true"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={described("password", mode === "signup" ? id("rules") : undefined)}
              onChange={(e) => set("password", e.target.value)}
            />
            <button
              type="button"
              className="auth-reveal"
              aria-label={reveal ? "Hide password" : "Show password"}
              aria-pressed={reveal}
              onClick={() => setReveal((r) => !r)}
            >
              {reveal ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </button>
          </Field>

          {mode === "signup" ? (
            <ul id={id("rules")} className="auth-rules" aria-label="Password rules">
              <Rule met={pw.length >= PASSWORD_MIN}>{PASSWORD_MIN}+ characters</Rule>
              <Rule met={/[A-Za-z]/.test(pw)}>A letter</Rule>
              <Rule met={/\d/.test(pw)}>A number</Rule>
            </ul>
          ) : null}

          <p className="auth-form-error" role="alert">
            {formError}
          </p>

          <button type="submit" className="auth-submit" disabled={busy}>
            {busy ? `${copy.busy}...` : copy.submit}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <button type="button" onClick={() => switchMode(mode === "login" ? "signup" : "login")}>
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>
      </div>
    </dialog>
  );
}
