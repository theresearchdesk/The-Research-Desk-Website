import { ActionForm, SubmitButton } from "@/components/admin/client";
import { Badge, Card, Input, PageHeader, Select, Table, Td } from "@/components/admin/ui";
import { PERMS, requireStaff, ROLE_LABEL } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { inviteUser, setRole } from "./actions";

export const metadata = { title: "Users & roles" };

const ROLE_HELP = [
  ["Owner", "Everything, including users and roles."],
  ["Admin", "Everything except managing users. Can delete leads and edit settings."],
  ["Editor", "Case studies, websites, blog, FAQs, page builder, media, SEO. No leads."],
  ["Sales", "Leads and notes. Read-only on content."],
];
const roleOptions = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "sales", label: "Sales" },
];

export default async function UsersAdmin() {
  const me = await requireStaff(PERMS.users);
  const db = await serverClient();
  const { data } = await db.from("profiles").select("id,email,full_name,role,created_at").order("created_at");
  return (
    <>
      <PageHeader title="Users & roles" description="Invite teammates and decide what they can see. Permissions are enforced in the database, not just the interface." />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <Table head={["Person", "Role", "Since", "Change role"]}>
          {(data ?? []).map((u) => (
            <tr key={u.id}>
              <Td>
                <span className="font-medium text-ink">{u.full_name ?? u.email}</span>
                {u.full_name && <span className="block text-[0.82rem] text-ink-3">{u.email}</span>}
                {u.id === me.id && <span className="label text-gold-ink">You</span>}
              </Td>
              <Td>{u.role ? <Badge tone="published">{ROLE_LABEL[u.role as keyof typeof ROLE_LABEL]}</Badge> : <Badge tone="archived">no access</Badge>}</Td>
              <Td className="whitespace-nowrap">{formatDate(u.created_at, { day: "numeric", month: "short", year: "numeric" })}</Td>
              <Td>
                <ActionForm action={setRole} className="flex items-center gap-2 [&>div.sticky]:hidden">
                  <input type="hidden" name="id" value={u.id} />
                  <select name="role" defaultValue={u.role ?? ""} aria-label={`Role for ${u.email}`} className="rounded-sm border border-white/10 bg-navy-950 px-2 py-1.5 text-[0.88rem]">
                    <option value="">No access</option>
                    {roleOptions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                  <SubmitButton variant="secondary">Apply</SubmitButton>
                </ActionForm>
              </Td>
            </tr>
          ))}
        </Table>
        <div className="space-y-6">
          <Card title="Invite someone">
            <ActionForm action={inviteUser} resetOnSuccess>
              <div className="grid gap-4">
                <Input label="Email" name="email" type="email" required />
                <Input label="Name" name="full_name" />
                <Select label="Role" name="role" options={roleOptions} defaultValue="editor" />
                <SubmitButton>Send invite</SubmitButton>
              </div>
            </ActionForm>
          </Card>
          <Card title="Roles">
            <dl className="space-y-3 text-[0.88rem]">
              {ROLE_HELP.map(([k, v]) => (
                <div key={k}><dt className="font-medium text-ink">{k}</dt><dd className="text-ink-3">{v}</dd></div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
