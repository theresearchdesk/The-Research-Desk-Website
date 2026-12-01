import Link from "next/link";
import { ActionForm, DeleteButton, InlineAction, SubmitButton } from "@/components/admin/client";
import { Card, Checkbox, Input, PageHeader, Textarea } from "@/components/admin/ui";
import { defaultFaqs } from "@/lib/cms/default-faqs";
import { PERMS, requireStaff } from "@/lib/admin/guard";
import { serverClient } from "@/lib/supabase/server";
import { services } from "@/lib/services";
import { cx } from "@/lib/utils";
import { deleteFaq, importDefaultFaqs, moveFaq, saveFaq } from "./actions";

export const metadata = { title: "FAQs" };

const SCOPES = [
  { value: "home", label: "Homepage" },
  { value: "contact", label: "Contact" },
  { value: "automation", label: "Automation hub" },
  { value: "web-development", label: "Web development hub" },
  { value: "partner", label: "Partner" },
  { value: "academic", label: "Academic" },
  { value: "portals", label: "Portals" },
  ...services.map((s) => ({ value: `service:${s.slug}`, label: `Service · ${s.name}` })),
];

export default async function FaqsAdmin({ searchParams }: PageProps<"/admin-site/faqs">) {
  await requireStaff(PERMS.content);
  const sp = await searchParams;
  const scope = typeof sp.scope === "string" && SCOPES.some((s) => s.value === sp.scope) ? sp.scope : "home";
  const db = await serverClient();
  const { data } = await db.from("faqs").select("id,question,answer_md,published,sort_order").eq("scope", scope).order("sort_order").order("created_at");
  const rows = data ?? [];
  const defaults = defaultFaqs[scope] ?? [];

  return (
    <>
      <PageHeader title="FAQs" description="Questions appear on the chosen page and in its FAQ schema markup. Service pages also show the built-in questions for that service." />
      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="FAQ scopes" className="lg:sticky lg:top-6 lg:self-start">
          <ul className="max-h-[70vh] space-y-0.5 overflow-y-auto">
            {SCOPES.map((s) => (
              <li key={s.value}>
                <Link href={`/admin-site/faqs?scope=${encodeURIComponent(s.value)}`} className={cx("block rounded-sm px-3 py-1.5 text-[0.9rem]", s.value === scope ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2")}>
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-4">
          {rows.length === 0 && defaults.length > 0 && (
            <Card>
              <p className="text-[0.92rem] text-ink-2">
                This page currently shows {defaults.length} built-in questions. Copy them here to edit, reorder or remove them.
              </p>
              <ActionForm action={importDefaultFaqs} className="mt-4">
                <input type="hidden" name="scope" value={scope} />
                <SubmitButton variant="secondary">Copy built-in FAQs</SubmitButton>
              </ActionForm>
            </Card>
          )}
          {rows.map((f, i) => (
            <Card key={f.id} actions={
              <span className="flex items-center gap-1">
                <span className="label mr-2 text-ink-3">#{i + 1}</span>
                <InlineAction action={moveFaq} fields={{ id: f.id, dir: "up", scope }} title="Move up">↑</InlineAction>
                <InlineAction action={moveFaq} fields={{ id: f.id, dir: "down", scope }} title="Move down">↓</InlineAction>
              </span>
            }>
              <ActionForm action={saveFaq}>
                <input type="hidden" name="id" value={f.id} />
                <input type="hidden" name="scope" value={scope} />
                <div className="grid gap-4">
                  <Input label="Question" name="question" id={`q-${f.id}`} defaultValue={f.question} />
                  <Textarea label="Answer (markdown)" name="answer_md" id={`a-${f.id}`} rows={4} defaultValue={f.answer_md} />
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <Checkbox label="Published" name="published" defaultChecked={f.published} />
                    <div className="flex items-center gap-2">
                      <SubmitButton variant="secondary">Save</SubmitButton>
                    </div>
                  </div>
                </div>
              </ActionForm>
              <div className="mt-3 text-right"><DeleteButton action={deleteFaq} id={f.id} /></div>
            </Card>
          ))}
          <Card title="Add a question">
            <ActionForm action={saveFaq} resetOnSuccess>
              <input type="hidden" name="scope" value={scope} />
              <div className="grid gap-4">
                <Input label="Question" name="question" id="q-new" />
                <Textarea label="Answer (markdown)" name="answer_md" id="a-new" rows={4} />
                <div><SubmitButton>Add FAQ</SubmitButton></div>
              </div>
            </ActionForm>
          </Card>
        </div>
      </div>
    </>
  );
}
