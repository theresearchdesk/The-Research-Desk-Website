import Link from "next/link";
import { DeleteButton, StatusSelect } from "@/components/admin/client";
import { ButtonLink, EmptyState, PageHeader, Table, Td } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { deletePost } from "./actions";

export const metadata = { title: "Blog" };

export default async function PostsAdmin() {
  await requireStaff(PERMS.content);
  const db = await serverClient();
  const { data } = await db.from("posts").select("id,title,slug,status,published_at,updated_at,category:categories(name)").order("updated_at", { ascending: false });
  const rows = data ?? [];
  return (
    <>
      <PageHeader
        title="Blog"
        description="Posts publish at /blog/{slug}. Articles from the previous site can be re-created with their original slugs to keep their URLs."
        actions={<ButtonLink href="/admin-site/posts/new">New post</ButtonLink>}
      />
      {rows.length === 0 ? (
        <EmptyState title="No posts yet" action={<ButtonLink href="/admin-site/posts/new">Write a post</ButtonLink>} />
      ) : (
        <Table head={["Title", "Category", "Status", "Published", ""]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <Td>
                <Link href={`/admin-site/posts/${r.id}`} className="font-medium text-ink hover:underline">{r.title}</Link>
                <span className="block font-mono text-[0.75rem] text-ink-3">/blog/{r.slug}</span>
              </Td>
              <Td>{(r.category as unknown as { name: string } | null)?.name ?? "—"}</Td>
              <Td><StatusSelect kind="post" id={r.id} status={r.status} label={r.title} /></Td>
              <Td className="whitespace-nowrap">{r.published_at ? formatDate(r.published_at, { day: "numeric", month: "short", year: "numeric" }) : "—"}</Td>
              <Td className="whitespace-nowrap text-right">
                {r.status === "published" && <Link href={`/blog/${r.slug}`} target="_blank" className="mr-3 text-[0.85rem] underline">View</Link>}
                <DeleteButton action={deletePost} id={r.id} />
              </Td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
