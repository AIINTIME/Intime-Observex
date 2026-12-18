"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { footerSection } from "@/lib/footer-section";

/** The "Stay Updated" email field. Nothing stores the address yet, so after a valid entry it says sign-up is not live. */
export function FooterSubscribe() {
  const { subscribe } = footerSection;
  const [status, setStatus] = useState<"idle" | "invalid" | "notLive">("idle");

  return (
    <form
      className="ft-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get("email") ?? "").trim();
        setStatus(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "notLive" : "invalid");
      }}
    >
      <label htmlFor="ft-email" className="sr-only">
        {subscribe.placeholder}
      </label>
      <input
        id="ft-email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder={subscribe.placeholder}
        className="ft-input"
        aria-invalid={status === "invalid"}
        aria-describedby="ft-form-status"
      />
      <button type="submit" className="ft-submit" aria-label={subscribe.button}>
        <ArrowRight className="ft-submit-icon" strokeWidth={2} aria-hidden="true" />
      </button>
      <p id="ft-form-status" role="status" className="ft-form-status">
        {status === "invalid" ? subscribe.invalid : status === "notLive" ? subscribe.notLive : ""}
      </p>
    </form>
  );
}
