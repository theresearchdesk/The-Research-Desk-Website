import Link from "next/link";
import { cx } from "@/lib/utils";

export function JsonLd({ data }: { data: unknown }) {
  if (!data) return null;
  const list = Array.isArray(data) ? data.filter(Boolean) : [data];
  return (
    <>
      {list.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          // JSON.stringify output is escaped for "<" to prevent script injection from CMS text.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}

/** Mono spec label, e.g. "§ 02 · Capabilities". */
export function Label({ children, tone = "dark", className }: { children: React.ReactNode; tone?: "dark" | "light" | "gold"; className?: string }) {
  return (
    <span
      className={cx(
        "label",
        tone === "dark" && "text-ink-3",
        tone === "light" && "text-mist-3",
        tone === "gold" && "text-gold",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHead({
  index,
  label,
  title,
  intro,
  tone = "dark",
  as: As = "h2",
  className,
  action,
}: {
  index?: string;
  label: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  tone?: "dark" | "light";
  as?: "h1" | "h2";
  className?: string;
  action?: React.ReactNode;
}) {
  const light = tone === "light";
  return (
    <header className={cx("reveal grid gap-8 lg:grid-cols-12 lg:gap-12", className)}>
      <div className="lg:col-span-3">
        <div className="flex items-center gap-3 border-t border-white/10 pt-4">
          {index && <span className="label text-gold">§ {index}</span>}
          <span className={cx("label", light ? "text-mist-3" : "text-ink-3")}>{label}</span>
        </div>
      </div>
      <div className="lg:col-span-9">
        <As className={cx(As === "h1" ? "text-h1" : "text-h2", light ? "text-mist" : "text-ink", "max-w-[22ch]")}>{title}</As>
        {intro && (
          <div className={cx("mt-6 max-w-[62ch] text-lede", light ? "text-mist-2" : "text-ink-2")}>{intro}</div>
        )}
        {action && <div className="mt-8">{action}</div>}
      </div>
    </header>
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cx("h-3.5 w-3.5 shrink-0", className)} fill="none">
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function ArrowLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  const external = href.startsWith("http");
  return (
    <Link
      href={href}
      className={cx("group link-arrow", className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span>{children}</span>
      <Arrow className="transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  );
}

/** Two-column spec table used on case studies and service pages. */
export function SpecList({ items, tone = "dark" }: { items: Array<{ k: string; v: React.ReactNode }>; tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <dl className={cx("divide-y border-y", light ? "divide-navy-line border-navy-line" : "divide-paper-line border-paper-line")}>
      {items
        .filter((i) => i.v !== null && i.v !== undefined && i.v !== "")
        .map((i) => (
          <div key={i.k} className="grid grid-cols-[8.5rem_1fr] gap-4 py-3">
            <dt className={cx("label pt-[0.2rem]", light ? "text-mist-3" : "text-ink-3")}>{i.k}</dt>
            <dd className={cx("text-[0.95rem]", light ? "text-mist" : "text-ink")}>{i.v}</dd>
          </div>
        ))}
    </dl>
  );
}

export function Tag({ children }: { children: React.ReactNode; tone?: "dark" | "light" }) {
  return (
    <span className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[0.7rem] tracking-wide text-ink-2">
      {children}
    </span>
  );
}

export function WhatsAppIcon({ className = "h-[1.1em] w-[1.1em]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 7 2.9 9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.88-9.9 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />
    </svg>
  );
}
