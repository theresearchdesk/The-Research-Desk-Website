import Image from "next/image";
import { ActionForm, DeleteButton, SubmitButton, UploadDropzone } from "@/components/admin/client";
import { Badge, EmptyState, inputCls, PageHeader } from "@/components/admin/ui";
import { deleteMediaAction, updateMediaAction } from "@/lib/admin/media-actions";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { publicStorageUrl } from "@/lib/supabase/env";
import { serverClient } from "@/lib/supabase/server";

export const metadata = { title: "Media library" };

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export default async function MediaAdmin({ searchParams }: PageProps<"/admin-site/media">) {
  await requireStaff(PERMS.content);
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const missing = sp.missing === "alt";
  const db = await serverClient();
  let query = db.from("media").select("id,path,alt,caption,width,height,mime_type,size_bytes,created_at").order("created_at", { ascending: false }).limit(200);
  if (q) {
    const safe = q.replace(/[%,()]/g, "");
    query = query.or(`alt.ilike.%${safe}%,path.ilike.%${safe}%`);
  }
  if (missing) query = query.eq("alt", "");
  const { data } = await query;
  const rows = data ?? [];

  return (
    <>
      <PageHeader title="Media library" description="Screenshots, covers and diagrams. Alt text is used everywhere the image appears, so describe what the image shows." />
      <UploadDropzone />
      <form action="/admin-site/media" className="my-6 flex flex-wrap items-center gap-3">
        <input name="q" defaultValue={q} aria-label="Search media" placeholder="Search alt text or filename" className={`${inputCls} max-w-sm`} />
        <label className="flex items-center gap-2 text-[0.9rem] text-ink-2">
          <input type="checkbox" name="missing" value="alt" defaultChecked={missing} className="h-4 w-4" /> Missing alt text only
        </label>
        <button className="btn btn-line-dark py-2.5 text-[0.88rem]">Filter</button>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="Nothing here yet" body="Upload screenshots above. They can then be used in case studies, the website showcase and blog posts." />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((m, i) => {
            const url = publicStorageUrl(m.path);
            return (
              <li key={m.id} className="rounded-sm border border-paper-line bg-white/[0.025]">
                <a href={url} target="_blank" rel="noopener noreferrer" className="block border-b border-paper-line bg-paper-2">
                  {m.mime_type.startsWith("image/") ? (
                    <Image src={url} alt={m.alt} width={480} height={300} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" priority={i < 4} className="aspect-[16/10] w-full object-contain" unoptimized={m.mime_type === "image/svg+xml"} />
                  ) : (
                    <div className="flex aspect-[16/10] items-center justify-center font-mono text-sm text-ink-3">PDF</div>
                  )}
                </a>
                <div className="p-4">
                  <p className="flex flex-wrap items-center gap-2 font-mono text-[0.72rem] text-ink-3">
                    {m.width && m.height ? `${m.width}×${m.height}` : m.mime_type} · {kb(m.size_bytes)}
                    {!m.alt && <Badge tone="new">no alt</Badge>}
                  </p>
                  <ActionForm action={updateMediaAction} className="mt-3 space-y-2">
                    <input type="hidden" name="id" value={m.id} />
                    <label className="sr-only" htmlFor={`alt-${m.id}`}>Alt text</label>
                    <input id={`alt-${m.id}`} name="alt" defaultValue={m.alt} placeholder="Alt text: what does the image show?" className={inputCls} />
                    <label className="sr-only" htmlFor={`cap-${m.id}`}>Caption</label>
                    <input id={`cap-${m.id}`} name="caption" defaultValue={m.caption ?? ""} placeholder="Default caption (optional)" className={inputCls} />
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <SubmitButton variant="secondary">Save</SubmitButton>
                    </div>
                  </ActionForm>
                  <div className="mt-2 flex items-center justify-between">
                    <code className="truncate text-[0.7rem] text-ink-3" title={url}>{m.path}</code>
                    <DeleteButton action={deleteMediaAction} id={m.id} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
