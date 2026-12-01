"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { audit, DENIED, done, fail, text, type ActionResult } from "@/lib/admin/forms";

type Kind = "case_study" | "website" | "post";
const STATUSES = ["draft", "published", "archived"] as const;

const CONFIG: Record<Kind, { table: string; select: string; tags: string[]; check: (row: Record<string, unknown>) => string | null }> = {
  case_study: {
    table: "case_studies",
    select: "id,title,summary,problem_md,solution_md,published_at",
    tags: [TAGS.caseStudies, TAGS.websites],
    check: (r) =>
      !String(r.summary ?? "").trim()
        ? "Add a summary before publishing."
        : !String(r.problem_md ?? "").trim() || !String(r.solution_md ?? "").trim()
          ? "Add the Problem and Solution before publishing."
          : null,
  },
  website: {
    table: "websites",
    select: "id,name,cover_media_id,published_at",
    tags: [TAGS.websites],
    check: (r) => (r.cover_media_id ? null : "Add a desktop screenshot before publishing."),
  },
  post: {
    table: "posts",
    select: "id,title,body_md,published_at",
    tags: [TAGS.posts],
    check: (r) => (String(r.body_md ?? "").length < 200 ? "Write at least a few paragraphs before publishing." : null),
  },
};

/** Change only the status of a row from a list page, applying the same
 *  publish checks as the full edit form. */
export async function setStatusAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const kind = text(fd, "kind") as Kind;
  const status = text(fd, "status");
  const id = text(fd, "id");
  const cfg = CONFIG[kind];
  if (!cfg || !(STATUSES as readonly string[]).includes(status) || !id) return fail("Invalid request.");

  const { data: row, error } = await ctx.db.from(cfg.table).select(cfg.select).eq("id", id).maybeSingle();
  if (error || !row) return fail(error?.message ?? "Not found.");
  const r = row as unknown as Record<string, unknown>;

  if (status === "published") {
    const problem = cfg.check(r);
    if (problem) return fail(problem);
  }
  const patch: Record<string, unknown> = { status };
  if (status === "published" && !r.published_at) patch.published_at = new Date().toISOString();

  const { error: upErr } = await ctx.db.from(cfg.table).update(patch).eq("id", id);
  if (upErr) return fail(upErr.message);
  await audit(ctx.staff.id, "updated", kind, id, { title: r.title ?? r.name, status });
  for (const t of cfg.tags) updateTag(t);
  return done(status === "published" ? "Published." : status === "archived" ? "Archived." : "Moved to draft.");
}
