import { PageHeader } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { taxonomyOptions } from "@/lib/admin/options";
import { PostForm } from "../PostForm";

export const metadata = { title: "New post" };

export default async function NewPost() {
  const staff = await requireStaff(PERMS.content);
  const { categories } = await taxonomyOptions("blog");
  return (
    <>
      <PageHeader title="New post" back={{ href: "/admin-site/posts", label: "Blog" }} />
      <PostForm categories={categories} defaultAuthor={staff.full_name ?? ""} />
    </>
  );
}
