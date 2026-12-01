import { ActionForm, DeleteButton, SubmitButton } from "@/components/admin/client";
import { Card, inputCls, PageHeader } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";
import { deleteTerm, saveTerm } from "./actions";

export const metadata = { title: "Taxonomies" };

const KINDS = [
  { value: "work", label: "Case study categories" },
  { value: "website", label: "Website types" },
  { value: "blog", label: "Blog categories" },
];
const GROUPS = ["frontend", "backend", "data", "automation", "ai", "infrastructure", "mobile", "other"];

function Row({ table, id, children }: { table: string; id?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-paper-line py-2 last:border-0">
      <ActionForm action={saveTerm} className="flex flex-1 flex-wrap items-center gap-2 [&>div.sticky]:basis-full" resetOnSuccess={!id}>
        <input type="hidden" name="table" value={table} />
        {id && <input type="hidden" name="id" value={id} />}
        {children}
        <SubmitButton variant="secondary">{id ? "Save" : "Add"}</SubmitButton>
      </ActionForm>
      {id && <DeleteButton action={deleteTerm} id={id} fields={{ table }} />}
    </div>
  );
}

export default async function TaxonomiesAdmin() {
  await requireStaff(PERMS.content);
  const db = await serverClient();
  const [cats, techs, inds] = await Promise.all([
    db.from("categories").select("*").order("kind").order("sort_order"),
    db.from("technologies").select("*").order("tech_group").order("name"),
    db.from("industries").select("*").order("name"),
  ]);
  const small = `${inputCls} !w-auto min-w-40 flex-1`;
  return (
    <>
      <PageHeader title="Taxonomies" description="Categories, technologies and industries used to tag case studies, websites and posts. Slugs are generated from names when left blank." />
      <div className="space-y-8">
        {KINDS.map((k) => (
          <Card key={k.value} title={k.label}>
            {(cats.data ?? []).filter((c) => c.kind === k.value).map((c) => (
              <Row key={c.id} table="categories" id={c.id}>
                <input type="hidden" name="kind" value={k.value} />
                <input name="name" defaultValue={c.name} aria-label="Name" className={small} />
                <input name="slug" defaultValue={c.slug} aria-label="Slug" className={`${small} font-mono text-[0.85rem]`} />
                <input name="sort_order" type="number" defaultValue={c.sort_order} aria-label="Order" className={`${inputCls} !w-20`} />
              </Row>
            ))}
            <Row table="categories">
              <input type="hidden" name="kind" value={k.value} />
              <input name="name" placeholder="New category name" aria-label="Name" className={small} />
              <input name="slug" placeholder="slug (optional)" aria-label="Slug" className={`${small} font-mono text-[0.85rem]`} />
              <input name="sort_order" type="number" defaultValue={0} aria-label="Order" className={`${inputCls} !w-20`} />
            </Row>
          </Card>
        ))}

        <Card title="Technologies">
          {(techs.data ?? []).map((t) => (
            <Row key={t.id} table="technologies" id={t.id}>
              <input name="name" defaultValue={t.name} aria-label="Name" className={small} />
              <select name="tech_group" defaultValue={t.tech_group} aria-label="Group" className={`${inputCls} !w-auto`}>
                {GROUPS.map((g) => <option key={g}>{g}</option>)}
              </select>
              <input name="website" defaultValue={t.website ?? ""} placeholder="https:// (optional)" aria-label="Website" className={small} />
            </Row>
          ))}
          <Row table="technologies">
            <input name="name" placeholder="e.g. Google Apps Script" aria-label="Name" className={small} />
            <select name="tech_group" defaultValue="other" aria-label="Group" className={`${inputCls} !w-auto`}>
              {GROUPS.map((g) => <option key={g}>{g}</option>)}
            </select>
            <input name="website" placeholder="https:// (optional)" aria-label="Website" className={small} />
          </Row>
        </Card>

        <Card title="Industries">
          {(inds.data ?? []).map((i) => (
            <Row key={i.id} table="industries" id={i.id}>
              <input name="name" defaultValue={i.name} aria-label="Name" className={small} />
              <input name="slug" defaultValue={i.slug} aria-label="Slug" className={`${small} font-mono text-[0.85rem]`} />
            </Row>
          ))}
          <Row table="industries">
            <input name="name" placeholder="e.g. Insurance" aria-label="Name" className={small} />
            <input name="slug" placeholder="slug (optional)" aria-label="Slug" className={`${small} font-mono text-[0.85rem]`} />
          </Row>
        </Card>
      </div>
    </>
  );
}
