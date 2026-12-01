import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/client";
import { PageHeader } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { MEDIA_COLS, picked } from "@/lib/admin/options";
import { serverClient } from "@/lib/supabase/server";
import { deleteWebsite } from "../actions";
import { websiteFormOptions } from "../options";
import { WebsiteForm, type WebsiteFormData } from "../WebsiteForm";

export const metadata = { title: "Edit website" };

export default async function EditWebsite({ params }: PageProps<"/admin-site/websites/[id]">) {
  await requireStaff(PERMS.content);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await serverClient();
  const [{ data: w }, options] = await Promise.all([
    db
      .from("websites")
      .select(
        `*, cover:media!websites_cover_media_id_fkey(${MEDIA_COLS}), mobile:media!websites_mobile_media_id_fkey(${MEDIA_COLS}),
         cats:website_categories(category_id), techs:website_technologies(technology_id),
         gallery:website_media(caption,device,sort_order,media:media(${MEDIA_COLS}))`,
      )
      .eq("id", id)
      .maybeSingle(),
    websiteFormOptions(),
  ]);
  if (!w) notFound();
   
  const data: WebsiteFormData = {
    ...w,
    category_ids: (w.cats ?? []).map((c: any) => c.category_id),
    technology_ids: (w.techs ?? []).map((t: any) => t.technology_id),
    cover: picked(w.cover),
    mobile: picked(w.mobile),
    gallery: (w.gallery ?? [])
      .filter((g: any) => g.media)
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((g: any) => ({ media: picked(g.media)!, caption: g.caption ?? "", device: g.device })),
  };
   
  return (
    <>
      <PageHeader
        title={w.name}
        back={{ href: "/admin-site/websites", label: "Website showcase" }}
        actions={
          <>
            {w.status === "published" && <Link href={`/websites/${w.slug}`} target="_blank" className="btn btn-line-dark py-2.5 text-[0.88rem]">View live ↗</Link>}
            <DeleteButton action={deleteWebsite} id={w.id} redirectTo="/admin-site/websites" />
          </>
        }
      />
      <WebsiteForm w={data} options={options} />
    </>
  );
}
