import { ActionForm, SubmitButton } from "@/components/admin/client";
import { Card, Input, PageHeader } from "@/components/admin/ui";
import { requireStaff, ROLE_LABEL } from "@/lib/admin/guard";
import { updateAccount } from "./actions";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const me = await requireStaff();
  return (
    <>
      <PageHeader title="My account" description={`${me.email} · ${ROLE_LABEL[me.role]}`} />
      <Card className="max-w-xl">
        <ActionForm action={updateAccount}>
          <div className="grid gap-5">
            <Input label="Name" name="full_name" defaultValue={me.full_name ?? ""} autoComplete="name" />
            <Input label="Current password" name="current_password" type="password" autoComplete="current-password" hint="Needed to change your password, unless you've just signed in from an invite or reset link." />
            <Input label="New password" name="password" type="password" autoComplete="new-password" hint="Leave blank to keep your current password. If you arrived from an invite, set one now." />
            <Input label="Confirm new password" name="confirm" type="password" autoComplete="new-password" />
            <div><SubmitButton>Save</SubmitButton></div>
          </div>
        </ActionForm>
      </Card>
    </>
  );
}
