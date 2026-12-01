import Link from "next/link";
import { ActionForm, DeleteButton, MediaPicker, SubmitButton } from "@/components/admin/client";
import { Badge, Card, Checkbox, inputCls, Input, PageHeader, Table, Td, Textarea } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { MEDIA_COLS, picked } from "@/lib/admin/options";
import { services } from "@/lib/services";
import { serverClient } from "@/lib/supabase/server";
import { cx } from "@/lib/utils";
import { clearSeo, saveSeo } from "./actions";

export const metadata = { title: "SEO" };

const STATIC = ["/", "/services", "/automation", "/web-development", "/case-studies", "/websites", "/about", "/contact", "/partner", "/portals", "/academic", "/blog", "/privacy"];

export default async function SeoAdmin({ searchParams }: PageProps<"/admin-site/seo">) {
  await requireStaff(PERMS.content);
  const sp = await searchParams;
  const db = await serverClient();
  const [entries, cs, ws, ps, noAlt, csNoDesc, wsNoCover] = await Promise.all([
    db.from("seo_entries").select(`path,title,description,canonical,noindex,og:media(${MEDIA_COLS})`),
    db.from("case_studies").select("slug").eq("status", "published"),
    db.from("websites").select("slug").eq("status", "published"),
    db.from("posts").select("slug").eq("status", "published"),
    db.from("media").select("id", { count: "exact", head: true }).eq("alt", ""),
    db.from("case_studies").select("id", { count: "exact", head: true }).eq("status", "published").is("seo_description", null).eq("summary", ""),
    db.from("websites").select("id", { count: "exact", head: true }).eq("status", "published").is("cover_media_id", null),
  ]);
  const map = new Map((entries.data ?? []).map((e) => [e.path, e]));
  const paths = [
    ...STATIC,
    ...services.map((s) => `/services/${s.slug}`),
    ...(cs.data ?? []).map((c) => `/case-studies/${c.slug}`),
    ...(ws.data ?? []).map((w) => `/websites/${w.slug}`),
    ...(ps.data ?? []).map((p) => `/blog/${p.slug}`),
  ];
  for (const p of map.keys()) if (!paths.includes(p)) paths.push(p);

  const selected = typeof sp.path === "string" && sp.path.startsWith("/") ? sp.path : null;
  const cur = selected ? map.get(selected) : undefined;

  const checks = [
    { label: "Images without alt text", n: noAlt.count ?? 0, href: "/admin-site/media?missing=alt" },
    { label: "Published case studies with no summary or meta description", n: csNoDesc.count ?? 0, href: "/admin-site/case-studies" },
    { label: "Published websites without a screenshot", n: wsNoCover.count ?? 0, href: "/admin-site/websites" },
  ];

  return (
    <>
      <PageHeader
        title="SEO"
        description="Every page ships with a researched title, description, canonical URL and schema markup. Use overrides here to change them without a deploy."
      />
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        {checks.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-sm border border-paper-line bg-white/[0.025] p-4 hover:border-white/20">
            <p className={cx("font-display text-2xl", c.n ? "text-alert" : "text-signal")}>{c.n}</p>
            <p className="mt-1 text-[0.85rem] text-ink-2">{c.label}</p>
          </Link>
        ))}
      </div>

      {selected && (
        <Card title={`Override · ${selected}`} className="mb-8">
          <ActionForm action={saveSeo}>
            <input type="hidden" name="path" value={selected} />
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="grid gap-5">
                <Input label="Title" name="title" defaultValue={cur?.title ?? ""} maxLength={120} hint="Used verbatim (no suffix). 50–60 characters is ideal. Blank = page default." />
                <Textarea label="Meta description" name="description" rows={3} defaultValue={cur?.description ?? ""} maxLength={320} hint="140–160 characters. Blank = page default." />
                <Input label="Canonical URL" name="canonical" defaultValue={cur?.canonical ?? ""} placeholder="https://www.theresearchdesks.com/…" hint="Only if this page duplicates another. Blank = itself." />
                <Checkbox label="Hide from search engines (noindex)" name="noindex" defaultChecked={cur?.noindex} hint="Also removes the page from the sitemap." />
              </div>
              <MediaPicker label="Social share image (1200×630)" name="og_media_id" initial={picked(cur?.og as never)} />
            </div>
            <div className="mt-6 flex gap-3">
              <SubmitButton>Save override</SubmitButton>
              <Link href="/admin-site/seo" className="btn btn-line-dark py-2.5 text-[0.88rem]">Close</Link>
            </div>
          </ActionForm>
        </Card>
      )}

      <form action="/admin-site/seo" className="mb-4 flex gap-2">
        <input name="path" placeholder="/any/path" className={`${inputCls} max-w-xs font-mono`} aria-label="Custom path" />
        <button className="btn btn-line-dark py-2.5 text-[0.88rem]">Edit path</button>
      </form>

      <Table head={["Path", "Override", "Title", ""]}>
        {paths.map((p) => {
          const e = map.get(p);
          return (
            <tr key={p}>
              <Td><Link href={`/admin-site/seo?path=${encodeURIComponent(p)}`} className="font-mono text-[0.85rem] text-ink hover:underline">{p}</Link></Td>
              <Td>{e ? <span className="flex gap-1.5"><Badge tone="published">custom</Badge>{e.noindex && <Badge tone="spam">noindex</Badge>}</span> : <span className="text-ink-3">default</span>}</Td>
              <Td className="max-w-md truncate">{e?.title ?? ""}</Td>
              <Td className="text-right whitespace-nowrap">
                <Link href={`/admin-site/seo?path=${encodeURIComponent(p)}`} className="mr-3 text-[0.85rem] underline">Edit</Link>
                {e && <DeleteButton action={clearSeo} id={p} label="Reset" />}
              </Td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
