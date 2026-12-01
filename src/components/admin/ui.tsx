import Link from "next/link";
import { cx } from "@/lib/utils";

export function PageHeader({ title, description, actions, back }: { title: string; description?: React.ReactNode; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-paper-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && (
          <Link href={back.href} className="label text-ink-3 hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="mt-2 text-[1.9rem] leading-tight tracking-[-0.03em]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[0.95rem] text-ink-3">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, children, className, actions }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cx("card p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex items-center justify-between gap-4">
          {title && <h2 className="label text-ink-2">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const statusTone: Record<string, string> = {
  published: "bg-signal/10 text-signal border-signal/30",
  draft: "bg-paper-2 text-ink-3 border-paper-line",
  archived: "bg-white/5 text-ink-3 border-white/10",
  new: "bg-gold/10 text-gold border-gold/40",
  contacted: "bg-accent/10 text-accent-soft border-accent/30",
  qualified: "bg-accent/15 text-accent-soft border-accent/40",
  proposal: "bg-gold/10 text-gold-ink border-gold/30",
  won: "bg-signal/10 text-signal border-signal/30",
  lost: "bg-white/5 text-ink-3 border-white/10",
  spam: "bg-alert/10 text-alert border-alert/30",
};

export function Badge({ children, tone }: { children: React.ReactNode; tone?: string }) {
  return (
    <span className={cx("inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.1em]", statusTone[tone ?? String(children)] ?? "border-paper-line text-ink-2")}>
      {children}
    </span>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-sm border border-dashed border-paper-line px-6 py-14 text-center">
      <p className="font-display text-xl text-ink">{title}</p>
      {body && <p className="mx-auto mt-2 max-w-md text-[0.95rem] text-ink-3">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-[0.92rem]">
        <thead>
          <tr className="border-b border-white/[0.08] bg-white/[0.02]">
            {head.map((h, i) => (
              <th key={i} scope="col" className="label px-4 py-3 font-normal text-ink-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-paper-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cx("px-4 py-3 align-middle text-ink-2", className)}>{children}</td>;
}

export const inputCls =
  "block w-full rounded-md border border-white/40 bg-navy-950 px-3 py-2.5 text-[0.95rem] text-ink placeholder:text-ink-3 hover:border-white/60 focus:border-accent";

export function Field({ label, htmlFor, hint, children, className }: { label: string; htmlFor?: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label mb-2 block text-ink-2">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[0.82rem] text-ink-3">{hint}</p>}
    </div>
  );
}

export function Input({ label, name, hint, className, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; hint?: React.ReactNode }) {
  const id = rest.id ?? `in-${name}`;
  return (
    <Field label={label} htmlFor={id} hint={hint} className={className}>
      <input id={id} name={name} className={inputCls} {...rest} />
    </Field>
  );
}

export function Textarea({ label, name, hint, className, rows = 4, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string; hint?: React.ReactNode }) {
  const id = rest.id ?? `in-${name}`;
  return (
    <Field label={label} htmlFor={id} hint={hint} className={className}>
      <textarea id={id} name={name} rows={rows} className={cx(inputCls, "leading-relaxed")} {...rest} />
    </Field>
  );
}

export function Select({
  label,
  name,
  options,
  hint,
  className,
  placeholder,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; name: string; options: Array<{ value: string; label: string }>; hint?: React.ReactNode; placeholder?: string }) {
  const id = rest.id ?? `in-${name}`;
  return (
    <Field label={label} htmlFor={id} hint={hint} className={className}>
      <select id={id} name={name} className={inputCls} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Checkbox({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-3 text-[0.95rem] text-ink">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 h-4 w-4 accent-[var(--color-accent)]" />
      <span>
        {label}
        {hint && <span className="block text-[0.82rem] text-ink-3">{hint}</span>}
      </span>
    </label>
  );
}

export function CheckboxGroup({ label, name, options, selected, columns = 2 }: { label: string; name: string; options: Array<{ value: string; label: string }>; selected: string[]; columns?: number }) {
  return (
    <fieldset>
      <legend className="label mb-3 block text-ink-2">{label}</legend>
      {options.length === 0 ? (
        <p className="text-[0.88rem] text-ink-3">
          None yet. Add them under{" "}
          <Link href="/admin-site/taxonomies" className="underline">
            Taxonomies
          </Link>
          .
        </p>
      ) : (
        <div className={cx("grid gap-2", columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
          {options.map((o) => (
            <label key={o.value} className="flex items-center gap-2.5 text-[0.92rem] text-ink-2">
              <input type="checkbox" name={name} value={o.value} defaultChecked={selected.includes(o.value)} className="h-4 w-4 accent-[var(--color-accent)]" />
              {o.label}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" }) {
  return (
    <Link href={href} className={cx("btn py-2.5 text-[0.88rem]", variant === "primary" ? "btn-navy" : "btn-line-dark")}>
      {children}
    </Link>
  );
}

export function StatusOptions() {
  return [
    { value: "draft", label: "Draft" },
    { value: "published", label: "Published" },
    { value: "archived", label: "Archived" },
  ];
}

/** ISO → value for <input type="datetime-local"> (UTC). */
export function toLocalInput(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 16);
}
