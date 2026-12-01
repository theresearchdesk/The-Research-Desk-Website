import Link from "next/link";
import { Badge, ButtonLink, Card, PageHeader, Table, Td } from "@/components/admin/ui";
import { can, requireStaff } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";
import { daysAgo, formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

async function count(table: string, filter?: (q: any) => any) {
  const db = await serverClient();
  let q = db.from(table).select("id", { count: "exact", head: true });
  if (filter) q = filter(q);
  const { count: c } = await q;
  return c ?? 0;
}

export default async function Dashboard({ searchParams }: PageProps<"/admin-site">) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const db = await serverClient();
  const since30 = daysAgo(30).toISOString();
  const showLeads = can(staff, "leads");
  const showContent = can(staff, "content");

  const [csPub, csDraft, wPub, wDraft, pPub, leadsNew, leads30, recentLeads, views, audit] = await Promise.all([
    count("case_studies", (q) => q.eq("status", "published")),
    count("case_studies", (q) => q.eq("status", "draft")),
    count("websites", (q) => q.eq("status", "published")),
    count("websites", (q) => q.eq("status", "draft")),
    count("posts", (q) => q.eq("status", "published")),
    showLeads ? count("leads", (q) => q.eq("status", "new")) : Promise.resolve(0),
    showLeads ? count("leads", (q) => q.gte("created_at", since30).neq("status", "spam")) : Promise.resolve(0),
    showLeads
      ? db.from("leads").select("id,name,company,service,status,created_at,form").order("created_at", { ascending: false }).limit(6).then((r) => r.data ?? [])
      : Promise.resolve([]),
    db.from("page_views_daily").select("views").gte("day", since30.slice(0, 10)).then((r) => (r.data ?? []).reduce((a, b) => a + b.views, 0)),
    can(staff, "audit")
      ? db.from("audit_log").select("id,action,entity,entity_id,created_at,actor:profiles(email)").order("created_at", { ascending: false }).limit(8).then((r) => r.data ?? [])
      : Promise.resolve([]),
  ]);

  const stats = [
    showLeads && { label: "New leads", value: leadsNew, href: "/admin-site/leads?status=new" },
    showLeads && { label: "Leads · 30 days", value: leads30, href: "/admin-site/leads" },
    { label: "Page views · 30 days", value: views.toLocaleString("en-GB"), href: "/admin-site/analytics" },
    showContent && { label: "Case studies", value: `${csPub} live · ${csDraft} draft`, href: "/admin-site/case-studies" },
    showContent && { label: "Websites", value: `${wPub} live · ${wDraft} draft`, href: "/admin-site/websites" },
    showContent && { label: "Blog posts", value: `${pPub} live`, href: "/admin-site/posts" },
  ].filter(Boolean) as Array<{ label: string; value: string | number; href: string }>;

  return (
    <>
      <PageHeader
        title={`Good to see you${staff.full_name ? `, ${staff.full_name.split(" ")[0]}` : ""}.`}
        description="Content, showcase and pipeline for theresearchdesks.com."
        actions={
          showContent ? (
            <>
              <ButtonLink href="/admin-site/case-studies/new">New case study</ButtonLink>
              <ButtonLink href="/admin-site/websites/new" variant="secondary">
                Add website
              </ButtonLink>
            </>
          ) : undefined
        }
      />
      {sp.denied && <p className="mb-6 border-l-2 border-alert bg-alert/5 px-4 py-3 text-sm">Your role doesn&apos;t include access to that area.</p>}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="block rounded-sm border border-paper-line bg-white/[0.025] p-5 transition-colors hover:border-white/20">
              <p className="label text-ink-3">{s.label}</p>
              <p className="mt-2 font-display text-[1.8rem] leading-tight text-ink">{s.value}</p>
            </Link>
          </li>
        ))}
      </ul>

      {showLeads && (
        <div className="mt-10">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="label text-ink-2">Latest leads</h2>
            <Link href="/admin-site/leads" className="text-[0.85rem] underline">
              All leads
            </Link>
          </div>
          {recentLeads.length ? (
            <Table head={["Received", "Name", "Interest", "Status"]}>
              {recentLeads.map((l) => (
                <tr key={l.id}>
                  <Td className="whitespace-nowrap">{formatDate(l.created_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</Td>
                  <Td>
                    <Link href={`/admin-site/leads/${l.id}`} className="font-medium text-ink underline-offset-4 hover:underline">
                      {l.name}
                    </Link>
                    {l.company && <span className="text-ink-3"> · {l.company}</span>}
                  </Td>
                  <Td>{l.form === "partner" ? "Partner application" : (l.service ?? "—")}</Td>
                  <Td>
                    <Badge>{l.status}</Badge>
                  </Td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className="text-[0.92rem] text-ink-3">No enquiries yet. They&apos;ll appear here as soon as the contact form is used.</p>
          )}
        </div>
      )}

      {audit.length > 0 && (
        <Card title="Recent activity" className="mt-10">
          <ul className="divide-y divide-paper-line text-[0.9rem]">
            {audit.map((a) => (
              <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                <span>
                  <span className="text-ink">{(a.actor as unknown as { email?: string } | null)?.email ?? "Someone"}</span>{" "}
                  <span className="text-ink-3">
                    {a.action} {a.entity.replace(/_/g, " ")}
                  </span>
                </span>
                <span className="font-mono text-[0.78rem] text-ink-3">{formatDate(a.created_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
