import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/client";
import { PageHeader } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { MEDIA_COLS, picked, taxonomyOptions } from "@/lib/admin/options";
import { serverClient } from "@/lib/supabase/server";
import { deletePost } from "../actions";
import { PostForm } from "../PostForm";

export const metadata = { title: "Edit post" };

export default async function EditPost({ params }: PageProps<"/admin-site/posts/[id]">) {
  const staff = await requireStaff(PERMS.content);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await serverClient();
  const [{ data: p }, { categories }] = await Promise.all([
    db.from("posts").select(`*, cover:media!posts_cover_media_id_fkey(${MEDIA_COLS})`).eq("id", id).maybeSingle(),
    taxonomyOptions("blog"),
  ]);
  if (!p) notFound();
  return (
    <>
      <PageHeader
        title={p.title}
        back={{ href: "/admin-site/posts", label: "Blog" }}
        actions={
          <>
            {p.status === "published" && <Link href={`/blog/${p.slug}`} target="_blank" className="btn btn-line-dark py-2.5 text-[0.88rem]">View live ↗</Link>}
            <DeleteButton action={deletePost} id={p.id} redirectTo="/admin-site/posts" />
          </>
        }
      />
      <PostForm p={{ ...p, cover: picked(p.cover) }} categories={categories} defaultAuthor={staff.full_name ?? ""} />
    </>
  );
}
