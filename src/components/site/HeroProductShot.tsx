/**
 * Hero figure: the spreadsheet a team starts with (behind) and the system we
 * build from it (in front), with two automation notices. Pure HTML/CSS, no JS.
 * Sizes are in em against a container-scaled base, so it stays crisp and
 * proportional from phone to desktop.
 */

const sheetCols = ["A", "B", "C", "D", "E"];
const sheetRows = [
  ["Order", "Client", "Due", "Status", "Paid?"],
  ["1041", "Harbor & Co", "12/10", "sent", "yes"],
  ["1042", "Northfield", "14/10", "SENT??", ""],
  ["1043", "Aster Clinic", "#REF!", "in prog", "no"],
  ["1044", "Kline Studio", "16/10", "", "check"],
  ["1041", "Harbor & Co", "12/10", "sent", "yes"],
  ["1045", "Meridian", "18/10", "new", ""],
];

type Status = "New" | "In progress" | "Invoiced" | "Paid";
const orders: Array<{ id: string; client: string; due: string; status: Status }> = [
  { id: "ORD-1045", client: "Meridian Foods", due: "18 Oct", status: "New" },
  { id: "ORD-1044", client: "Kline Studio", due: "16 Oct", status: "In progress" },
  { id: "ORD-1043", client: "Aster Clinic", due: "15 Oct", status: "In progress" },
  { id: "ORD-1042", client: "Northfield Ltd", due: "14 Oct", status: "Invoiced" },
  { id: "ORD-1041", client: "Harbor & Co", due: "12 Oct", status: "Paid" },
];

const pill: Record<Status, string> = {
  New: "bg-accent/15 text-accent",
  "In progress": "bg-gold/15 text-gold",
  Invoiced: "bg-white/[0.07] text-ink-2",
  Paid: "bg-[#25d366]/15 text-[#4ade80]",
};

const nav = ["Orders", "Clients", "Invoices", "Reports", "Settings"];

export function HeroProductShot({ className = "" }: { className?: string }) {
  return (
    <figure className={`[container-type:inline-size] ${className}`}>
      <div className="relative text-[clamp(7px,1.95cqw,12px)] leading-normal" style={{ aspectRatio: "10 / 9" }} aria-hidden="true">
        {/* ── Behind: the spreadsheet ─────────────────────────────────── */}
        <div className="absolute left-0 top-0 w-[70%] overflow-hidden rounded-[0.9em] border border-white/[0.07] bg-navy-850 opacity-70 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)]">
          <div className="flex items-center gap-[0.6em] border-b border-white/[0.06] px-[1em] py-[0.7em]">
            <span className="grid h-[1.3em] w-[1.3em] place-items-center rounded-[0.25em] bg-[#1e8e3e]/80">
              <span className="block h-[0.6em] w-[0.7em] border border-white/80" />
            </span>
            <span className="text-[0.95em] text-ink-2">orders_master_FINAL (3)</span>
          </div>
          <div className="font-mono text-[0.85em]">
            <div className="grid grid-cols-[2.2em_repeat(5,1fr)] border-b border-white/[0.06] bg-white/[0.02] text-ink-3">
              <span />
              {sheetCols.map((c) => (
                <span key={c} className="border-l border-white/[0.05] px-[0.6em] py-[0.35em] text-center">
                  {c}
                </span>
              ))}
            </div>
            {sheetRows.map((r, i) => (
              <div key={i} className="grid grid-cols-[2.2em_repeat(5,1fr)] border-b border-white/[0.04]">
                <span className="bg-white/[0.02] py-[0.45em] text-center text-ink-3">{i + 1}</span>
                {r.map((cell, j) => (
                  <span
                    key={j}
                    className={[
                      "truncate border-l border-white/[0.05] px-[0.6em] py-[0.45em]",
                      i === 0 ? "font-medium text-ink-2" : "text-ink-3",
                      cell === "#REF!" ? "bg-[#ef4444]/10 text-[#f87171]" : "",
                      i === 5 ? "bg-gold/[0.07]" : "",
                      cell === "SENT??" || cell === "check" ? "bg-gold/10 text-gold" : "",
                    ].join(" ")}
                  >
                    {cell}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── In front: the system ────────────────────────────────────── */}
        <div className="absolute bottom-[6%] right-0 w-[84%] overflow-hidden rounded-[0.9em] border border-white/[0.1] bg-navy-900 shadow-[0_30px_70px_-20px_rgb(0_0_0/0.9)]">
          {/* Browser chrome */}
          <div className="flex items-center gap-[1em] border-b border-white/[0.06] bg-navy-850 px-[1em] py-[0.7em]">
            <div className="flex gap-[0.4em]">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-[0.65em] w-[0.65em] rounded-full bg-white/[0.12]" />
              ))}
            </div>
            <div className="flex flex-1 items-center gap-[0.5em] rounded-[0.5em] bg-white/[0.04] px-[0.8em] py-[0.35em] text-[0.9em] text-ink-3">
              <svg viewBox="0 0 12 12" className="h-[0.9em] w-[0.9em]" fill="none">
                <rect x="2.5" y="5.5" width="7" height="5" rx="1" stroke="currentColor" />
                <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" stroke="currentColor" />
              </svg>
              ops.yourcompany.com/orders
            </div>
          </div>

          <div className="grid grid-cols-[9.5em_1fr]">
            {/* Sidebar */}
            <div className="border-r border-white/[0.06] bg-navy-850/60 px-[0.8em] py-[1em]">
              <div className="mb-[1.2em] flex items-center gap-[0.5em] px-[0.4em]">
                <span className="h-[1.1em] w-[1.1em] rounded-[0.3em] bg-ink/90" />
                <span className="text-[0.95em] font-medium text-ink">Operations</span>
              </div>
              {nav.map((n, i) => (
                <div
                  key={n}
                  className={`mb-[0.2em] rounded-[0.4em] px-[0.6em] py-[0.45em] text-[0.95em] ${i === 0 ? "bg-white/[0.07] text-ink" : "text-ink-3"}`}
                >
                  {n}
                </div>
              ))}
            </div>

            {/* Main */}
            <div className="p-[1.2em]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[1.35em] font-semibold tracking-[-0.01em] text-ink">Orders</p>
                  <p className="text-[0.9em] text-ink-3">Synced from forms, email and WhatsApp</p>
                </div>
                <span className="rounded-[0.45em] bg-ink px-[0.8em] py-[0.45em] text-[0.9em] font-medium text-navy-950">+ New order</span>
              </div>

              <div className="mt-[1em] flex gap-[0.4em] text-[0.85em]">
                {["All", "New", "In progress", "Due this week"].map((f, i) => (
                  <span
                    key={f}
                    className={`rounded-full border px-[0.8em] py-[0.25em] ${i === 0 ? "border-white/20 text-ink" : "border-white/[0.07] text-ink-3"}`}
                  >
                    {f}
                  </span>
                ))}
              </div>

              <div className="mt-[1em] overflow-hidden rounded-[0.6em] border border-white/[0.06]">
                <div className="grid grid-cols-[1fr_1.5fr_0.8fr_1fr] bg-white/[0.03] px-[0.9em] py-[0.5em] text-[0.8em] uppercase tracking-[0.08em] text-ink-3">
                  <span>Order</span>
                  <span>Client</span>
                  <span>Due</span>
                  <span>Status</span>
                </div>
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="grid grid-cols-[1fr_1.5fr_0.8fr_1fr] items-center border-t border-white/[0.05] px-[0.9em] py-[0.6em] text-[0.92em]"
                  >
                    <span className="font-mono text-[0.92em] text-ink-3">{o.id}</span>
                    <span className="truncate text-ink">{o.client}</span>
                    <span className="text-ink-2">{o.due}</span>
                    <span>
                      <span className={`inline-block whitespace-nowrap rounded-full px-[0.7em] py-[0.15em] text-[0.88em] ${pill[o.status]}`}>{o.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Automation notices ──────────────────────────────────────── */}
        <div className="absolute bottom-0 left-[3%] flex w-[52%] items-start gap-[0.8em] rounded-[0.8em] border border-white/[0.1] bg-navy-800 p-[0.9em] shadow-[0_18px_40px_-12px_rgb(0_0_0/0.85)]">
          <span className="mt-[0.1em] grid h-[2.1em] w-[2.1em] shrink-0 place-items-center rounded-full bg-[#25d366]/15 text-[#4ade80]">
            <svg viewBox="0 0 16 16" className="h-[1.1em] w-[1.1em]" fill="none">
              <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block text-[0.95em] font-medium text-ink">Payment reminder sent</span>
            <span className="block truncate text-[0.85em] text-ink-3">ORD-1042 · WhatsApp + email · just now</span>
          </span>
        </div>

        <div className="absolute right-[3%] top-[4%] flex items-center gap-[0.6em] rounded-full border border-white/[0.1] bg-navy-800 px-[0.9em] py-[0.45em] text-[0.88em] text-ink-2 shadow-[0_14px_30px_-10px_rgb(0_0_0/0.8)]">
          <span className="h-[0.55em] w-[0.55em] rounded-full bg-accent" />
          Weekly report emailed · Mon 07:00
        </div>
      </div>
      <figcaption className="mt-4 text-center text-[0.78rem] text-ink-3">
        From spreadsheet to system: an illustrative example, not client data.
      </figcaption>
    </figure>
  );
}
