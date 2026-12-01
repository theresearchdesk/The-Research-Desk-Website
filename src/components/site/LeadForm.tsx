"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { submitLead, type LeadState } from "@/lib/leads";
import { track } from "@/lib/track";
import { cx } from "@/lib/utils";

interface Props {
  form: "contact" | "partner";
  services?: string[];
  budgets?: string[];
  timelines?: string[];
  partnerTypes?: string[];
  submitLabel?: string;
  messageLabel?: string;
  messagePlaceholder?: string;
}

const initial: LeadState = { ok: false, message: "" };

export function LeadForm(props: Props) {
  const [state, action, pending] = useActionState(submitLead, initial);
  const [, startTransition] = useTransition();
  const [params, setParams] = useState<URLSearchParams>(() => new URLSearchParams());
  const [startedAt, setStartedAt] = useState(0);
  const [path, setPath] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // Client-only values; set after hydration to avoid server/client mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPath(window.location.pathname);
    setStartedAt(Date.now());
    setParams(new URLSearchParams(window.location.search));
  }, []);
  useEffect(() => {
    if (!state.message) return;
    // On errors, take the visitor straight to the first field that needs fixing.
    const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    (firstInvalid ?? statusRef.current)?.focus();
  }, [state]);

  useEffect(() => {
    if (state.ok) track("generate_lead", { method: `${props.form}_form`, service: params.get("service") ?? undefined });
  }, [state.ok, props.form, params]);

  if (state.ok) {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="card border-l-2 border-l-signal p-8 outline-none">
        <p className="label text-signal">Received</p>
        <p className="mt-3 font-display text-[1.5rem] font-semibold leading-snug tracking-[-0.02em] text-ink">Thank you.</p>
        <p className="mt-3 max-w-[52ch] text-[1rem] leading-relaxed text-ink-2">{state.message}</p>
      </div>
    );
  }

  const err = state.errors ?? {};
  const preService = params.get("service") ?? "";

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      className="grid gap-6"
      onSubmit={(e) => {
        // Dispatch manually so a validation error doesn't wipe what the visitor typed.
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <input type="hidden" name="form" value={props.form} />
      <input type="hidden" name="started_at" value={startedAt} />
      <input type="hidden" name="source_path" value={path} />
      {["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].map((k) =>
        params.get(k) ? <input key={k} type="hidden" name={k} value={params.get(k)!} /> : null,
      )}
      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute left-[-10000px] h-0 w-0 overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className="text-[0.88rem] text-ink-3">
        Fields marked <span aria-hidden="true" className="text-alert">*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" name="name" required autoComplete="name" error={err.name} />
        <Field label="Work email" name="email" type="email" required autoComplete="email" error={err.email} />
        <Field label="Company" name="company" autoComplete="organization" error={err.company} optional />
        <Field label="Phone or WhatsApp" name="phone" type="tel" autoComplete="tel" error={err.phone} optional />
      </div>

      {props.form === "contact" && (
        <div className="grid gap-6 sm:grid-cols-3">
          <Select key={preService} label="What do you need?" name="service" options={props.services ?? []} defaultValue={preService} optional />
          <Select label="Budget" name="budget" options={props.budgets ?? []} optional />
          <Select label="Timeline" name="timeline" options={props.timelines ?? []} optional />
        </div>
      )}
      {props.form === "partner" && (
        <div className="grid gap-6 sm:grid-cols-2">
          <Select label="Partnership type" name="service" options={props.partnerTypes ?? []} optional />
          <Field label="Country" name="country" autoComplete="country-name" optional />
        </div>
      )}

      <div>
        <label htmlFor="f-message" className="label text-ink-2">
          {props.messageLabel ?? "The problem, in your words"} <span aria-hidden="true" className="text-alert">*</span>
        </label>
        <textarea
          id="f-message"
          name="message"
          required
          rows={7}
          aria-invalid={Boolean(err.message) || undefined}
          aria-describedby={err.message ? "f-message-err f-message-hint" : "f-message-hint"}
          placeholder={props.messagePlaceholder ?? "What happens today, what goes wrong, and what a good result would look like."}
          className={inputCls(Boolean(err.message))}
        />
        {err.message && (
          <p id="f-message-err" className="mt-2 text-sm text-alert">
            {err.message}
          </p>
        )}
        <p id="f-message-hint" className="mt-2 text-sm text-ink-3">
          No need for a feature list. Describe the process and we&apos;ll ask the right questions.
        </p>
      </div>

      <div>
        <div className="flex items-start gap-3 text-[0.92rem] text-ink-2">
          <input
            id="f-consent"
            type="checkbox"
            name="consent"
            required
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
            aria-invalid={Boolean(err.consent) || undefined}
            aria-describedby={err.consent ? "f-consent-err" : undefined}
          />
          <label htmlFor="f-consent">
            I agree that The Research Desk may store these details and contact me about this enquiry.{" "}
            <span aria-hidden="true" className="text-alert">*</span>
          </label>
        </div>
        <p className="mt-2 pl-8 text-[0.85rem] text-ink-3">
          We use them only to reply and, if we work together, to run the project. See our{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
            Privacy Policy
          </Link>
          .
        </p>
        {err.consent && (
          <p id="f-consent-err" className="mt-2 pl-8 text-sm text-alert">
            {err.consent}
          </p>
        )}
      </div>

      <div ref={statusRef} tabIndex={-1} role="alert" className="outline-none">
        {state.message && !state.ok && <p className="rounded-md border border-alert/30 bg-alert/[0.06] px-4 py-3 text-[0.95rem] text-ink">{state.message}</p>}
      </div>

      <div>
        <button type="submit" disabled={pending} className="btn btn-gold w-full disabled:opacity-60 sm:w-auto">
          {pending ? "Sending…" : (props.submitLabel ?? "Send brief")}
        </button>
      </div>
    </form>
  );
}

function inputCls(invalid: boolean) {
  return cx(
    // Borders at white/40 give the 3:1 non-text contrast WCAG 1.4.11 requires for form fields.
    "mt-2 block w-full rounded-sm border bg-paper px-3.5 py-3 text-[1rem] text-ink placeholder:text-ink-3 transition-colors focus:border-ink",
    invalid ? "border-alert" : "border-white/40 hover:border-white/60",
  );
}

function Field(props: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  optional?: boolean;
  autoComplete?: string;
  error?: string;
}) {
  const id = `f-${props.name}`;
  return (
    <div>
      <label htmlFor={id} className="label text-ink-2">
        {props.label} {props.required && <span aria-hidden="true" className="text-alert">*</span>}
        {props.optional && <span className="normal-case tracking-normal text-ink-3"> (optional)</span>}
      </label>
      <input
        id={id}
        name={props.name}
        type={props.type ?? "text"}
        required={props.required}
        autoComplete={props.autoComplete}
        aria-invalid={Boolean(props.error) || undefined}
        aria-describedby={props.error ? `${id}-err` : undefined}
        className={inputCls(Boolean(props.error))}
      />
      {props.error && (
        <p id={`${id}-err`} className="mt-2 text-sm text-alert">
          {props.error}
        </p>
      )}
    </div>
  );
}

function Select(props: { label: string; name: string; options: string[]; defaultValue?: string; optional?: boolean }) {
  const id = `f-${props.name}`;
  const opts = props.defaultValue && !props.options.includes(props.defaultValue) ? [props.defaultValue, ...props.options] : props.options;
  return (
    <div>
      <label htmlFor={id} className="label text-ink-2">
        {props.label}
      </label>
      <select id={id} name={props.name} defaultValue={props.defaultValue ?? ""} className={inputCls(false)}>
        <option value="">Select…</option>
        {opts.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
