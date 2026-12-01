"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { defaultFaqs } from "@/lib/cms/default-faqs";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { audit, bool, DENIED, done, fail, reorder, text, uuidOrNull, type ActionResult } from "@/lib/admin/forms";

const SCOPE_RE = /^(home|contact|partner|academic|portals|automation|web-development|service:[a-z0-9-]+)$/;

export async function saveFaq(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const id = uuidOrNull(fd, "id");
  const scope = text(fd, "scope");
  const question = text(fd, "question");
  const answer_md = text(fd, "answer_md");
  if (!SCOPE_RE.test(scope)) return fail("Invalid scope.");
  if (!question || !answer_md) return fail("Question and answer are both required.");
  const row = { scope, question, answer_md, published: id ? bool(fd, "published") : true };
  const res = id
    ? await ctx.db.from("faqs").update(row).eq("id", id)
    : await ctx.db.from("faqs").insert({ ...row, sort_order: 1000 });
  if (res.error) return fail(res.error.message);
  await audit(ctx.staff.id, id ? "updated" : "created", "faq", id, { scope });
  updateTag(TAGS.faqs);
  return done(id ? "Saved." : "Added.");
}

export async function deleteFaq(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const { error } = await ctx.db.from("faqs").delete().eq("id", text(fd, "id"));
  if (error) return fail(error.message);
  updateTag(TAGS.faqs);
  return done("Deleted.");
}

export async function moveFaq(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const err = await reorder(ctx.db, "faqs", text(fd, "id"), text(fd, "dir") === "up" ? "up" : "down", { col: "scope", value: text(fd, "scope") });
  if (err) return fail(err.message);
  updateTag(TAGS.faqs);
  return done("Reordered.");
}

export async function importDefaultFaqs(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const scope = text(fd, "scope");
  const defaults = defaultFaqs[scope] ?? [];
  if (!defaults.length) return fail("No defaults for this scope.");
  const { error } = await ctx.db.from("faqs").insert(defaults.map((f, i) => ({ scope, question: f.question, answer_md: f.answer_md, sort_order: (i + 1) * 10 })));
  if (error) return fail(error.message);
  updateTag(TAGS.faqs);
  return done("Defaults copied. You can now edit them.");
}
