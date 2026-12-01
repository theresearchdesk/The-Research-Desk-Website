import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, DeleteButton, InlineAction, RowsEditor, SubmitButton } from "@/components/admin/client";
import { Badge, Card, Checkbox, Input, PageHeader, Textarea } from "@/components/admin/ui";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { pageRegistry, resolveSections } from "@/lib/cms/sections";
import { serverClient } from "@/lib/supabase/server";
import { moveSection, resetSection, saveSection } from "../actions";

export const metadata = { title: "Edit page" };

export default async function EditPage({ params }: PageProps<"/admin-site/pages/[page]">) {
  await requireStaff(PERMS.content);
  const { page } = await params;
  const defs = pageRegistry[page];
  if (!defs) notFound();
  const db = await serverClient();
  const { data } = await db.from("page_sections").select("section_key,enabled,sort_order,content").eq("page", page);
  const stored = data ?? [];
  const storedKeys = new Set(stored.filter((s) => Object.keys(s.content ?? {}).length).map((s) => s.section_key));
  const sections = resolveSections(defs, stored);

  return (
    <>
      <PageHeader
        title="Homepage sections"
        back={{ href: "/admin-site/pages", label: "Page builder" }}
        description="Sections render top to bottom in this order. Empty fields fall back to the default copy shown as placeholders."
        actions={<Link href="/" target="_blank" className="btn btn-line-dark py-2.5 text-[0.88rem]">View page ↗</Link>}
      />
      <ol className="space-y-5">
        {sections.map((s, i) => {
          const def = defs.find((d) => d.key === s.key)!;
          const storedContent = (stored.find((x) => x.section_key === s.key)?.content ?? {}) as Record<string, unknown>;
          return (
            <li key={s.key}>
              <Card
                title={`${String(i + 1).padStart(2, "0")} · ${def.name}`}
                actions={
                  <span className="flex items-center gap-2">
                    {!s.enabled && <Badge tone="archived">hidden</Badge>}
                    {storedKeys.has(s.key) && <Badge tone="published">custom copy</Badge>}
                    <InlineAction action={moveSection} fields={{ page, section_key: s.key, dir: "up" }} title="Move up">↑</InlineAction>
                    <InlineAction action={moveSection} fields={{ page, section_key: s.key, dir: "down" }} title="Move down">↓</InlineAction>
                  </span>
                }
              >
                <p className="-mt-2 mb-5 text-[0.88rem] text-ink-3">{def.description}</p>
                <details>
                  <summary className="cursor-pointer text-[0.9rem] text-ink underline">Edit content</summary>
                  <ActionForm action={saveSection} className="mt-5">
                    <input type="hidden" name="page" value={page} />
                    <input type="hidden" name="section_key" value={s.key} />
                    <div className="grid gap-5">
                      <Checkbox label="Show this section" name="enabled" defaultChecked={s.enabled} />
                      {def.fields.map((f) => {
                        const dflt = def.defaults[f.key];
                        const val = storedContent[f.key];
                        if (f.type === "rows") {
                          const rows = (Array.isArray(val) && val.length ? val : dflt) as Array<Record<string, string>>;
                          return <RowsEditor key={f.key} name={f.key} label={f.label} columns={(f.columns ?? []).map((c, ci) => ({ ...c, wide: ci > 0 }))} initial={rows ?? []} hint={f.help} />;
                        }
                        const common = { label: f.label, name: f.key, id: `${s.key}-${f.key}`, defaultValue: typeof val === "string" ? val : "", placeholder: typeof dflt === "string" ? dflt : "", hint: f.help };
                        return f.type === "textarea" ? <Textarea key={f.key} {...common} rows={3} /> : <Input key={f.key} {...common} />;
                      })}
                      <div className="flex items-center gap-3">
                        <SubmitButton>Save section</SubmitButton>
                      </div>
                    </div>
                  </ActionForm>
                  {storedKeys.has(s.key) && (
                    <div className="mt-3">
                      <DeleteButton action={resetSection} id={`${page}:${s.key}`} label="Reset to default copy" />
                    </div>
                  )}
                </details>
              </Card>
            </li>
          );
        })}
      </ol>
    </>
  );
}
