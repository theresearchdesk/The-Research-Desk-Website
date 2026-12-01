"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { pageRegistry, resolveSections } from "@/lib/cms/sections";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { audit, bool, DENIED, done, fail, json, text, type ActionResult } from "@/lib/admin/forms";

export async function saveSection(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const page = text(fd, "page");
  const key = text(fd, "section_key");
  const def = pageRegistry[page]?.find((s) => s.key === key);
  if (!def) return fail("Unknown section.");

  const content: Record<string, unknown> = {};
  for (const f of def.fields) {
    if (f.type === "rows") content[f.key] = json<unknown[]>(fd, f.key, []);
    else content[f.key] = text(fd, f.key);
  }
  const { data: existing } = await ctx.db.from("page_sections").select("sort_order").eq("page", page).eq("section_key", key).maybeSingle();
  const order = existing?.sort_order ?? pageRegistry[page]!.findIndex((s) => s.key === key) * 10;
  const { error } = await ctx.db
    .from("page_sections")
    .upsert({ page, section_key: key, enabled: bool(fd, "enabled"), sort_order: order, content }, { onConflict: "page,section_key" });
  if (error) return fail(error.message);
  await audit(ctx.staff.id, "updated", "page_section", `${page}:${key}`);
  updateTag(TAGS.sections);
  return done(`${def.name} saved.`);
}

export async function moveSection(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const page = text(fd, "page");
  const defs = pageRegistry[page];
  if (!defs) return fail("Unknown page.");
  const { data } = await ctx.db.from("page_sections").select("section_key,enabled,sort_order,content").eq("page", page);
  const stored = data ?? [];
  const resolved = resolveSections(defs, stored);
  const keys = resolved.map((s) => s.key);
  const i = keys.indexOf(text(fd, "section_key"));
  const j = text(fd, "dir") === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= keys.length) return done("Nothing to move.");
  [keys[i], keys[j]] = [keys[j]!, keys[i]!];
  const byKey = new Map(stored.map((s) => [s.section_key, s]));
  const enabledByKey = new Map(resolved.map((s) => [s.key, s.enabled]));
  const rows = keys.map((k, n) => ({
    page,
    section_key: k,
    sort_order: (n + 1) * 10,
    // Keep each section's current visibility (including sections hidden by default).
    enabled: enabledByKey.get(k) ?? true,
    content: byKey.get(k)?.content ?? {},
  }));
  const { error } = await ctx.db.from("page_sections").upsert(rows, { onConflict: "page,section_key" });
  if (error) return fail(error.message);
  updateTag(TAGS.sections);
  return done("Reordered.");
}

export async function resetSection(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const [page, key] = text(fd, "id").split(":");
  const { error } = await ctx.db.from("page_sections").update({ content: {} }).eq("page", page).eq("section_key", key);
  if (error) return fail(error.message);
  updateTag(TAGS.sections);
  return done("Reset to default copy.");
}
