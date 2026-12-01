import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/client";
import { PageHeader } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { MEDIA_COLS, picked, taxonomyOptions } from "@/lib/admin/options";
import { serverClient } from "@/lib/supabase/server";
import { deleteCaseStudy } from "../actions";
import { CaseStudyForm, type CaseStudyFormData } from "../CaseStudyForm";

export const metadata = { title: "Edit case study" };

export default async function EditCaseStudy({ params, searchParams }: PageProps<"/admin-site/case-studies/[id]">) {
  await requireStaff(PERMS.content);
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await serverClient();
  const [{ data: cs }, options] = await Promise.all([
    db
      .from("case_studies")
      .select(
        `*, cover:media!case_studies_cover_media_id_fkey(${MEDIA_COLS}), architecture:media!case_studies_architecture_media_id_fkey(${MEDIA_COLS}),
         og:media!case_studies_og_media_id_fkey(${MEDIA_COLS}), techs:case_study_technologies(technology_id),
         gallery:case_study_media(caption,sort_order,media:media(${MEDIA_COLS}))`,
      )
      .eq("id", id)
      .maybeSingle(),
    taxonomyOptions("work"),
  ]);
  if (!cs) notFound();

   
  const data: CaseStudyFormData = {
    ...cs,
    metrics: Array.isArray(cs.metrics) ? cs.metrics : [],
    technology_ids: (cs.techs ?? []).map((t: any) => t.technology_id),
    cover: picked(cs.cover),
    architecture: picked(cs.architecture),
    og: picked(cs.og),
    gallery: (cs.gallery ?? [])
      .filter((g: any) => g.media)
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((g: any) => ({ media: picked(g.media)!, caption: g.caption ?? "" })),
  };
   

  return (
    <>
      <PageHeader
        title={cs.title}
        back={{ href: "/admin-site/case-studies", label: "Case studies" }}
        description={sp.saved ? "Created. Keep editing, then set the status to Published when it's ready." : undefined}
        actions={
          <>
            {cs.status === "published" && <Link href={`/case-studies/${cs.slug}`} target="_blank" className="btn btn-line-dark py-2.5 text-[0.88rem]">View live ↗</Link>}
            <DeleteButton action={deleteCaseStudy} id={cs.id} redirectTo="/admin-site/case-studies" />
          </>
        }
      />
      <CaseStudyForm cs={data} options={options} />
    </>
  );
}
