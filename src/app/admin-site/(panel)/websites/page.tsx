import Image from "next/image";
import Link from "next/link";
import { DeleteButton, InlineAction, StatusSelect } from "@/components/admin/client";
import { ButtonLink, EmptyState, PageHeader, Table, Td } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { publicStorageUrl } from "@/lib/supabase/env";
import { serverClient } from "@/lib/supabase/server";
import { deleteWebsite, moveWebsite, toggleWebsiteFeatured } from "./actions";

export const metadata = { title: "Website showcase" };

export default async function WebsitesAdmin() {
  await requireStaff(PERMS.content);
  const db = await serverClient();
  const { data } = await db
    .from("websites")
    .select("id,name,slug,url,status,featured,sort_order,launched_on,cover:media!websites_cover_media_id_fkey(path,alt),industry:industries(name)")
    .order("sort_order")
    .order("created_at");
  const rows = data ?? [];
  return (
    <>
      <PageHeader
        title="Website showcase"
        description="Sites TRD has designed and built. Order here is the order on /websites; featured entries come first."
        actions={<ButtonLink href="/admin-site/websites/new">Add website</ButtonLink>}
      />
      {rows.length === 0 ? (
        <EmptyState title="No websites yet" body="Add a site with a desktop screenshot, its stack and your scope." action={<ButtonLink href="/admin-site/websites/new">Add the first website</ButtonLink>} />
      ) : (
        <Table head={["Order", "", "Website", "Industry", "Status", ""]}>
          {rows.map((r) => {
            const cover = r.cover as unknown as { path: string; alt: string } | null;
            return (
              <tr key={r.id}>
                <Td className="whitespace-nowrap">
                  <InlineAction action={moveWebsite} fields={{ id: r.id, dir: "up" }} title="Move up">↑</InlineAction>
                  <InlineAction action={moveWebsite} fields={{ id: r.id, dir: "down" }} title="Move down">↓</InlineAction>
                </Td>
                <Td className="w-28">
                  {cover ? <Image src={publicStorageUrl(cover.path)} alt="" width={112} height={70} className="aspect-[16/10] w-24 rounded-sm border border-paper-line object-cover" /> : <span className="text-[0.8rem] text-ink-3">No image</span>}
                </Td>
                <Td>
                  <Link href={`/admin-site/websites/${r.id}`} className="font-medium text-ink hover:underline">{r.name}</Link>
                  <span className="block font-mono text-[0.75rem] text-ink-3">{r.url ?? `/websites/${r.slug}`}</span>
                </Td>
                <Td>{(r.industry as unknown as { name: string } | null)?.name ?? "—"}</Td>
                <Td>
                  <span className="flex items-start gap-1.5">
                    <StatusSelect kind="website" id={r.id} status={r.status} label={r.name} />
                    <InlineAction action={toggleWebsiteFeatured} fields={{ id: r.id, featured: String(!r.featured) }} title={r.featured ? "Unfeature" : "Feature"}>
                      {r.featured ? "★" : "☆"}
                    </InlineAction>
                  </span>
                </Td>
                <Td className="whitespace-nowrap text-right">
                  {r.status === "published" && <Link href={`/websites/${r.slug}`} target="_blank" className="mr-3 text-[0.85rem] underline">View</Link>}
                  <DeleteButton action={deleteWebsite} id={r.id} />
                </Td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
