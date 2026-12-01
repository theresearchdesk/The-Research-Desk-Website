import { PageHeader } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { websiteFormOptions } from "../options";
import { WebsiteForm } from "../WebsiteForm";

export const metadata = { title: "Add website" };

export default async function NewWebsite() {
  await requireStaff(PERMS.content);
  return (
    <>
      <PageHeader title="Add website" back={{ href: "/admin-site/websites", label: "Website showcase" }} />
      <WebsiteForm options={await websiteFormOptions()} />
    </>
  );
}
