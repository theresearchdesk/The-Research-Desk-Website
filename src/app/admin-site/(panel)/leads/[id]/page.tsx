import { notFound } from "next/navigation";
import { ActionForm, DeleteButton, SubmitButton } from "@/components/admin/client";
import { Badge, Card, PageHeader, Select, Textarea } from "@/components/admin/ui";
import { can, PERMS, requireStaff } from "@/lib/admin/guard";
import { whatsappLink } from "@/lib/site";
import { serverClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { addLeadNote, deleteLead, updateLead } from "../actions";

export const metadata = { title: "Lead" };

const STATUSES = ["new", "contacted", "qualified", "proposal", "won", "lost", "spam"];

export default async function LeadDetail({ params }: PageProps<"/admin-site/leads/[id]">) {
  const staff = await requireStaff(PERMS.leads);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await serverClient();
  const [{ data: l }, { data: notes }, { data: team }] = await Promise.all([
    db.from("leads").select("*").eq("id", id).maybeSingle(),
    db.from("lead_notes").select("id,body,created_at,author:profiles(full_name,email)").eq("lead_id", id).order("created_at", { ascending: false }),
    db.from("profiles").select("id,full_name,email,role").in("role", ["owner", "admin", "sales"]).order("full_name"),
  ]);
  if (!l) notFound();

  const utm = Object.entries((l.utm ?? {}) as Record<string, string>);
  const facts: Array<[string, React.ReactNode]> = [
    ["Email", <a key="e" href={`mailto:${l.email}?subject=${encodeURIComponent("Re: your enquiry to The Research Desk")}`} className="underline">{l.email}</a>],
    ["Phone", l.phone ? <span key="p">{l.phone} · <a href={whatsappLink(l.phone, `Hi ${l.name}, this is The Research Desk replying to your enquiry.`)} target="_blank" rel="noopener noreferrer" className="underline">WhatsApp</a></span> : null],
    ["Company", l.company],
    ["Country", l.country],
    ["Interest", l.service],
    ["Budget", l.budget],
    ["Timeline", l.timeline],
    ["Form", l.form],
    ["Page", l.source_path],
    ["Referrer", l.referrer],
    ["Campaign", utm.length ? utm.map(([k, v]) => `${k.replace("utm_", "")}=${v}`).join(", ") : null],
    ["Received", formatDate(l.created_at, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })],
    ["Last contacted", l.last_contacted_at ? formatDate(l.last_contacted_at, { day: "numeric", month: "short", year: "numeric" }) : null],
  ];

  return (
    <>
      <PageHeader
        title={l.name}
        back={{ href: "/admin-site/leads", label: "Leads" }}
        description={<span className="flex items-center gap-2"><Badge>{l.status}</Badge>{l.company}</span>}
        actions={can(staff, "settings") ? <DeleteButton action={deleteLead} id={l.id} redirectTo="/admin-site/leads" /> : undefined}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card title="Message">
            <p className="whitespace-pre-wrap text-[1rem] leading-relaxed text-ink">{l.message}</p>
          </Card>
          <Card title="Details">
            <dl className="divide-y divide-paper-line text-[0.92rem]">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
                  <dt className="label pt-0.5 text-ink-3">{k}</dt>
                  <dd className="min-w-0 text-ink [overflow-wrap:anywhere]">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card title={`Notes (${notes?.length ?? 0})`}>
            <ActionForm action={addLeadNote} resetOnSuccess>
              <input type="hidden" name="id" value={l.id} />
              <Textarea label="Add a note" name="body" rows={3} placeholder="Call summary, next step, quote sent…" />
              <div className="mt-3"><SubmitButton variant="secondary">Add note</SubmitButton></div>
            </ActionForm>
            <ol className="mt-6 space-y-4">
              {(notes ?? []).map((n) => {
                const a = n.author as unknown as { full_name: string | null; email: string } | null;
                return (
                  <li key={n.id} className="border-l-2 border-paper-line pl-4">
                    <p className="whitespace-pre-wrap text-[0.92rem] text-ink">{n.body}</p>
                    <p className="mt-1 font-mono text-[0.72rem] text-ink-3">{a?.full_name ?? a?.email ?? "—"} · {formatDate(n.created_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>
        <div>
          <Card title="Pipeline">
            <ActionForm action={updateLead}>
              <input type="hidden" name="id" value={l.id} />
              <div className="grid gap-5">
                <Select label="Status" name="status" defaultValue={l.status} options={STATUSES.map((s) => ({ value: s, label: s[0]!.toUpperCase() + s.slice(1) }))} />
                <Select label="Owner" name="assigned_to" defaultValue={l.assigned_to ?? ""} placeholder="Unassigned" options={(team ?? []).map((t) => ({ value: t.id, label: t.full_name ?? t.email }))} />
                <SubmitButton className="w-full">Update</SubmitButton>
              </div>
            </ActionForm>
          </Card>
        </div>
      </div>
    </>
  );
}
