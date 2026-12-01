import Link from "next/link";
import { Card, PageHeader } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { pageRegistry } from "@/lib/cms/sections";

export const metadata = { title: "Page builder" };

const LABELS: Record<string, { name: string; path: string }> = { home: { name: "Homepage", path: "/" } };

export default async function PagesAdmin() {
  await requireStaff(PERMS.content);
  return (
    <>
      <PageHeader title="Page builder" description="Reorder, hide and re-word sections of composed pages. Layout and design stay consistent; only content and order change." />
      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(pageRegistry).map(([key, defs]) => (
          <Card key={key}>
            <p className="label text-ink-3">{LABELS[key]?.path}</p>
            <h2 className="mt-2 font-display text-2xl text-ink">{LABELS[key]?.name ?? key}</h2>
            <p className="mt-2 text-[0.9rem] text-ink-3">{defs.length} sections</p>
            <Link href={`/admin-site/pages/${key}`} className="btn btn-navy mt-5 py-2.5 text-[0.88rem]">Edit sections</Link>
          </Card>
        ))}
      </div>
      <p className="mt-8 max-w-2xl text-[0.9rem] text-ink-3">
        Service pages are authored in code for search quality; their titles and descriptions can be overridden under SEO and their FAQs extended under FAQs.
      </p>
    </>
  );
}
