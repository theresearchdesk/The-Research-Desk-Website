import Link from "next/link";
import { Badge, EmptyState, inputCls, PageHeader, Table, Td } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";
import { cx, formatDate } from "@/lib/utils";

export const metadata = { title: "Leads" };

const STATUSES = ["new", "contacted", "qualified", "proposal", "won", "lost", "spam"];
const PAGE = 50;

export default async function LeadsAdmin({ searchParams }: PageProps<"/admin-site/leads">) {
  await requireStaff(PERMS.leads);
  const sp = await searchParams;
  const status = typeof sp.status === "string" && STATUSES.includes(sp.status) ? sp.status : "";
  const form = sp.form === "partner" || sp.form === "contact" ? sp.form : "";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const db = await serverClient();
  let query = db
    .from("leads")
    .select("id,created_at,form,status,name,email,company,service,budget,country,assignee:profiles!leads_assigned_to_fkey(full_name,email)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (status) query = query.eq("status", status);
  else query = query.neq("status", "spam");
  if (form) query = query.eq("form", form);
  if (q) {
    const safe = q.replace(/[%,()]/g, "");
    query = query.or(`name.ilike.%${safe}%,email.ilike.%${safe}%,company.ilike.%${safe}%,message.ilike.%${safe}%`);
  }
  const { data, count } = await query;
  const rows = data ?? [];
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE));
  const qs = (extra: Record<string, string | number>) => {
    const p = new URLSearchParams({ ...(status && { status }), ...(form && { form }), ...(q && { q }), ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, String(v)])) });
    return `/admin-site/leads?${p.toString()}`;
  };

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every contact and partner form submission. Spam is hidden unless you filter for it."
        actions={<a href={`/admin-site/leads-export?${new URLSearchParams({ ...(status && { status }), ...(form && { form }) })}`} className="btn btn-line-dark py-2.5 text-[0.88rem]">Export CSV</a>}
      />
      <form className="mb-6 flex flex-wrap items-end gap-3" action="/admin-site/leads">
        <div className="min-w-56 flex-1">
          <label htmlFor="q" className="label mb-2 block text-ink-2">Search</label>
          <input id="q" name="q" defaultValue={q} placeholder="Name, email, company or message" className={inputCls} />
        </div>
        <div>
          <label htmlFor="status" className="label mb-2 block text-ink-2">Status</label>
          <select id="status" name="status" defaultValue={status} className={inputCls}>
            <option value="">All (except spam)</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="form" className="label mb-2 block text-ink-2">Form</label>
          <select id="form" name="form" defaultValue={form} className={inputCls}>
            <option value="">All</option>
            <option value="contact">Contact</option>
            <option value="partner">Partner</option>
          </select>
        </div>
        <button className="btn btn-navy py-2.5 text-[0.88rem]">Filter</button>
      </form>

      {rows.length === 0 ? (
        <EmptyState title={q || status || form ? "No leads match these filters" : "No leads yet"} body="Submissions from the contact and partner forms land here." />
      ) : (
        <>
          <Table head={["Received", "Name", "Interest", "Budget", "Owner", "Status"]}>
            {rows.map((l) => {
              const owner = l.assignee as unknown as { full_name: string | null; email: string } | null;
              return (
                <tr key={l.id} className={cx(l.status === "new" && "bg-gold/5")}>
                  <Td className="whitespace-nowrap">{formatDate(l.created_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</Td>
                  <Td>
                    <Link href={`/admin-site/leads/${l.id}`} className="font-medium text-ink hover:underline">{l.name}</Link>
                    <span className="block text-[0.82rem] text-ink-3">{[l.company, l.email].filter(Boolean).join(" · ")}</span>
                  </Td>
                  <Td>{l.form === "partner" ? <Badge tone="proposal">partner</Badge> : (l.service ?? "—")}</Td>
                  <Td>{l.budget ?? "—"}</Td>
                  <Td>{owner ? (owner.full_name ?? owner.email) : "—"}</Td>
                  <Td><Badge>{l.status}</Badge></Td>
                </tr>
              );
            })}
          </Table>
          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-6 flex items-center gap-4 text-[0.9rem]">
              {page > 1 && <Link href={qs({ page: page - 1 })} className="underline">← Newer</Link>}
              <span className="text-ink-3">Page {page} of {pages} · {count} leads</span>
              {page < pages && <Link href={qs({ page: page + 1 })} className="underline">Older →</Link>}
            </nav>
          )}
        </>
      )}
    </>
  );
}
