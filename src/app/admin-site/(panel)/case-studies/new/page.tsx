import { PageHeader } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { taxonomyOptions } from "@/lib/admin/options";
import { CaseStudyForm } from "../CaseStudyForm";

export const metadata = { title: "New case study" };

export default async function NewCaseStudy() {
  await requireStaff(PERMS.content);
  const options = await taxonomyOptions("work");
  return (
    <>
      <PageHeader title="New case study" back={{ href: "/admin-site/case-studies", label: "Case studies" }} />
      <CaseStudyForm options={options} />
    </>
  );
}
