import { Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { can, requireStaff } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";
import { daysAgo, formatDate } from "@/lib/utils";

export const metadata = { title: "Analytics" };

function tally<T>(rows: T[], key: (r: T) => string | null | undefined) {
  const m = new Map<string, number>();
  for (const r of rows) {
    const k = key(r) || "—";
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

/** Ranked magnitude list: label, bar, value in ink. Bars carry no meaning by colour alone. */
function BarList({ rows, unit }: { rows: Array<[string, number]>; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <table className="w-full text-[0.88rem]">
      <thead className="sr-only"><tr><th>Item</th><th>{unit}</th></tr></thead>
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k} className="group" title={`${k}: ${v.toLocaleString("en-GB")} ${unit}`}>
            <td className="w-[55%] py-1.5 pr-3 align-middle">
              <span className="block truncate text-ink-2 group-hover:text-ink">{k}</span>
            </td>
            <td className="py-1.5 align-middle">
              <span className="flex items-center gap-2">
                <span className="h-2.5 rounded-r-[4px] bg-navy-600 group-hover:bg-navy-800" style={{ width: `${Math.max(2, (v / max) * 100)}%` }} aria-hidden="true" />
                <span className="font-mono text-[0.8rem] text-ink">{v.toLocaleString("en-GB")}</span>
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function AnalyticsPage() {
  const staff = await requireStaff();
  const db = await serverClient();
  const since = daysAgo(29);
  const sinceDay = since.toISOString().slice(0, 10);
  const [{ data: pv }, leadsRes] = await Promise.all([
    db.from("page_views_daily").select("day,path,views").gte("day", sinceDay),
    can(staff, "leads")
      ? db.from("leads").select("status,service,source_path,utm,form").gte("created_at", since.toISOString()).neq("status", "spam")
      : Promise.resolve({ data: [] as Array<{ status: string; service: string | null; source_path: string | null; utm: Record<string, string>; form: string }> }),
  ]);
  const views = pv ?? [];
  const leads = leadsRes.data ?? [];

  const days: Array<{ day: string; n: number }> = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(since.getTime() + i * 864e5).toISOString().slice(0, 10);
    days.push({ day: d, n: views.filter((v) => v.day === d).reduce((a, b) => a + b.views, 0) });
  }
  const total = days.reduce((a, b) => a + b.n, 0);
  const max = Math.max(1, ...days.map((d) => d.n));
  const byPath = new Map<string, number>();
  views.forEach((v) => byPath.set(v.path, (byPath.get(v.path) ?? 0) + v.views));
  const topPaths = [...byPath.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);

  return (
    <>
      <PageHeader title="Analytics" description="Last 30 days. Page views are counted without cookies (path and day only); bots and admin pages are excluded." />
      {total === 0 && leads.length === 0 ? (
        <EmptyState title="No data yet" body="Page views and leads will appear here once the site is live and connected to Supabase." />
      ) : (
        <div className="grid gap-6">
          <Card title={`Page views per day · ${total.toLocaleString("en-GB")} total`}>
            <div className="flex h-44 items-end gap-[2px]" role="img" aria-label={`Daily page views over the last 30 days, peaking at ${max}`}>
              {days.map((d) => (
                <div key={d.day} className="group relative flex h-full flex-1 items-end" title={`${formatDate(d.day, { day: "numeric", month: "short" })}: ${d.n}`}>
                  <div className="w-full rounded-t-[4px] bg-navy-600 group-hover:bg-navy-800" style={{ height: `${(d.n / max) * 100}%`, minHeight: d.n ? 2 : 0 }} />
                  <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-sm bg-ink px-2 py-0.5 font-mono text-[0.7rem] text-paper group-hover:block">
                    {formatDate(d.day, { day: "numeric", month: "short" })} · {d.n}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between border-t border-paper-line pt-2 font-mono text-[0.72rem] text-ink-3">
              <span>{formatDate(days[0]!.day, { day: "numeric", month: "short" })}</span>
              <span>{formatDate(days.at(-1)!.day, { day: "numeric", month: "short" })}</span>
            </div>
          </Card>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="Top pages">{topPaths.length ? <BarList rows={topPaths} unit="views" /> : <p className="text-ink-3">No views yet.</p>}</Card>
            {can(staff, "leads") && (
              <>
                <Card title={`Leads by interest · ${leads.length}`}><BarList rows={tally(leads, (l) => (l.form === "partner" ? "Partner application" : l.service))} unit="leads" /></Card>
                <Card title="Leads by page"><BarList rows={tally(leads, (l) => l.source_path)} unit="leads" /></Card>
                <Card title="Leads by campaign source"><BarList rows={tally(leads, (l) => l.utm?.utm_source ?? "direct / organic")} unit="leads" /></Card>
                <Card title="Pipeline"><BarList rows={tally(leads, (l) => l.status)} unit="leads" /></Card>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
