import Link from "next/link";
import { DeleteButton, InlineAction, StatusSelect } from "@/components/admin/client";
import { Badge, ButtonLink, EmptyState, PageHeader, Table, Td } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { deleteCaseStudy, moveCaseStudy } from "./actions";

export const metadata = { title: "Case studies" };

export default async function CaseStudiesAdmin() {
  await requireStaff(PERMS.content);
  const db = await serverClient();
  const { data } = await db
    .from("case_studies")
    .select("id,title,slug,status,featured,sort_order,updated_at,published_at,client_name,category:categories(name)")
    .order("sort_order")
    .order("created_at");
  const rows = data ?? [];
  return (
    <>
      <PageHeader
        title="Case studies"
        description="Problem → process → solution → architecture → screenshots → outcome. Publish only with the client's permission."
        actions={<ButtonLink href="/admin-site/case-studies/new">New case study</ButtonLink>}
      />
      {rows.length === 0 ? (
        <EmptyState title="No case studies yet" body="Start with a project you can show screenshots of and describe honestly." action={<ButtonLink href="/admin-site/case-studies/new">Write the first one</ButtonLink>} />
      ) : (
        <Table head={["Order", "Title", "Category", "Status", "Updated", ""]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <Td className="whitespace-nowrap">
                <InlineAction action={moveCaseStudy} fields={{ id: r.id, dir: "up" }} title="Move up">↑</InlineAction>
                <InlineAction action={moveCaseStudy} fields={{ id: r.id, dir: "down" }} title="Move down">↓</InlineAction>
              </Td>
              <Td>
                <Link href={`/admin-site/case-studies/${r.id}`} className="font-medium text-ink hover:underline">{r.title}</Link>
                <span className="block font-mono text-[0.75rem] text-ink-3">/case-studies/{r.slug}</span>
              </Td>
              <Td>{(r.category as unknown as { name: string } | null)?.name ?? "—"}</Td>
              <Td>
                <span className="flex items-start gap-1.5"><StatusSelect kind="case_study" id={r.id} status={r.status} label={r.title} />{r.featured && <Badge tone="new">featured</Badge>}</span>
              </Td>
              <Td className="whitespace-nowrap">{formatDate(r.updated_at, { day: "numeric", month: "short", year: "numeric" })}</Td>
              <Td className="whitespace-nowrap text-right">
                {r.status === "published" && <Link href={`/case-studies/${r.slug}`} target="_blank" className="mr-3 text-[0.85rem] underline">View</Link>}
                <DeleteButton action={deleteCaseStudy} id={r.id} />
              </Td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
