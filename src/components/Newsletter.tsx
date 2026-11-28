"use client";

import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      return;
    }
    // Hook this up to your email provider (Resend, Mailchimp, Klaviyo…)
    setState("done");
  };

  return (
    <section className="px-[var(--pad)] pb-28 pt-16 text-center md:pb-36 md:pt-16" aria-label="Newsletter">
      <h2 className="display text-[clamp(40px,5.4vw,80px)]">
        Hear when the <em>rail changes.</em>
      </h2>
      <p className="mx-auto mt-4 max-w-[36ch] text-[13px] text-ink-2">
        One letter a season. New pieces, the workshops behind them, nothing else.
      </p>

      {state === "done" ? (
        <p className="rise mx-auto mt-8 text-[13px]">
          <span>You&apos;re on the list — see you next season.</span>
        </p>
      ) : (
        <form
          onSubmit={submit}
          noValidate
          className={`mx-auto mt-8 flex max-w-[440px] items-center rounded-full border bg-paper-hi p-[5px] transition-colors ${
            state === "error" ? "border-[#a2452a]" : "border-line"
          }`}
        >
          <label htmlFor="nl-email" className="sr-only">
            Email address
          </label>
          <input
            id="nl-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (state === "error") setState("idle");
            }}
            placeholder="Your email"
            autoComplete="email"
            className="min-w-0 flex-1 bg-transparent px-4 text-[12.5px] outline-none placeholder:text-muted"
            aria-invalid={state === "error"}
            aria-describedby={state === "error" ? "nl-err" : undefined}
          />
          <button type="submit" className="pill-dark shrink-0 px-5 py-2.5 text-[12px]">
            Sign up →
          </button>
        </form>
      )}
      {state === "error" && (
        <p id="nl-err" className="mt-3 text-[11.5px] text-[#a2452a]">
          That email doesn&apos;t look right — check it and try again.
        </p>
      )}
    </section>
  );
}
