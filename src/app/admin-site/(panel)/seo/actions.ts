"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { audit, bool, DENIED, done, fail, text, textOrNull, uuidOrNull, type ActionResult } from "@/lib/admin/forms";

export async function saveSeo(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const path = text(fd, "path");
  if (!/^\/[\w\-/]*$/.test(path)) return fail("Path must start with / and contain only letters, numbers, hyphens and slashes.");
  const canonical = textOrNull(fd, "canonical");
  if (canonical && !/^https:\/\//.test(canonical)) return fail("Canonical URL must be absolute (https://…).");
  const row = {
    path,
    title: textOrNull(fd, "title"),
    description: textOrNull(fd, "description"),
    canonical,
    noindex: bool(fd, "noindex"),
    og_media_id: uuidOrNull(fd, "og_media_id"),
  };
  const { error } = await ctx.db.from("seo_entries").upsert(row, { onConflict: "path" });
  if (error) return fail(error.message);
  await audit(ctx.staff.id, "updated", "seo_entry", path);
  updateTag(TAGS.seo);
  return done(`SEO for ${path} saved.`);
}

export async function clearSeo(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const path = text(fd, "id");
  const { error } = await ctx.db.from("seo_entries").delete().eq("path", path);
  if (error) return fail(error.message);
  updateTag(TAGS.seo);
  return done("Override removed.");
}
