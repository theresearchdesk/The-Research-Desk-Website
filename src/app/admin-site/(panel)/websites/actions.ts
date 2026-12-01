"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { PERMS, staffFor } from "@/lib/admin/guard";
import {
  all, audit, bool, DENIED, done, fail, int, isoOrNull, json, list, pgError, reorder, syncJoin, text, textOrNull, uuidOrNull, validateSlug,
  type ActionResult,
} from "@/lib/admin/forms";

export async function saveWebsite(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const { db, staff } = ctx;

  const id = uuidOrNull(fd, "id");
  const name = text(fd, "name");
  const slug = text(fd, "slug");
  const status = text(fd, "status") || "draft";
  const url = textOrNull(fd, "url");
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Name is required.";
  const slugErr = validateSlug(slug);
  if (slugErr) errors.slug = slugErr;
  if (url && !/^https?:\/\//.test(url)) errors.url = "Must start with http:// or https://";
  if (status === "published" && !uuidOrNull(fd, "cover_media_id")) errors.cover = "Add a desktop screenshot before publishing.";
  if (Object.keys(errors).length) return fail("Please fix the highlighted fields.", errors);

  let publishedAt = isoOrNull(text(fd, "published_at"));
  if (status === "published" && !publishedAt) publishedAt = new Date().toISOString();
  const launched = text(fd, "launched_on");

  const row = {
    name,
    slug,
    url,
    client_name: textOrNull(fd, "client_name"),
    industry_id: uuidOrNull(fd, "industry_id"),
    summary: text(fd, "summary"),
    description_md: text(fd, "description_md"),
    scope: list(fd, "scope"),
    launched_on: /^\d{4}-\d{2}-\d{2}$/.test(launched) ? launched : null,
    cover_media_id: uuidOrNull(fd, "cover_media_id"),
    mobile_media_id: uuidOrNull(fd, "mobile_media_id"),
    case_study_id: uuidOrNull(fd, "case_study_id"),
    status,
    featured: bool(fd, "featured"),
    sort_order: int(fd, "sort_order", 0),
    seo_title: textOrNull(fd, "seo_title"),
    seo_description: textOrNull(fd, "seo_description"),
    published_at: publishedAt,
    updated_by: staff.id,
  };

  const res = id
    ? await db.from("websites").update(row).eq("id", id).select("id").single()
    : await db.from("websites").insert({ ...row, created_by: staff.id }).select("id").single();
  const err = pgError(res.error, "website");
  if (err) return err;
  const wid = res.data!.id as string;

  const e1 = await syncJoin(db, "website_categories", "website_id", wid, "category_id", all(fd, "category_ids"));
  const e2 = await syncJoin(db, "website_technologies", "website_id", wid, "technology_id", all(fd, "technology_ids"));
  if (e1 || e2) return fail(`Saved, but tags failed: ${(e1 ?? e2)!.message}`);

  const gallery = json<Array<{ media_id: string; caption: string; device: string }>>(fd, "gallery", []);
  await db.from("website_media").delete().eq("website_id", wid);
  if (gallery.length) {
    const g = await db.from("website_media").insert(
      gallery.map((r, i) => ({
        website_id: wid,
        media_id: r.media_id,
        caption: r.caption || null,
        device: ["desktop", "mobile", "detail"].includes(r.device) ? r.device : "desktop",
        sort_order: i,
      })),
    );
    if (g.error) return fail(`Saved, but screenshots failed: ${g.error.message}`);
  }

  await audit(staff.id, id ? "updated" : "created", "website", wid, { name, status });
  updateTag(TAGS.websites);
  return done(id ? "Website saved." : "Website added.", wid);
}

export async function deleteWebsite(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const id = text(fd, "id");
  const { error } = await ctx.db.from("websites").delete().eq("id", id);
  if (error) return fail(error.message);
  await audit(ctx.staff.id, "deleted", "website", id);
  updateTag(TAGS.websites);
  return done("Deleted.");
}

export async function moveWebsite(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const err = await reorder(ctx.db, "websites", text(fd, "id"), text(fd, "dir") === "up" ? "up" : "down");
  if (err) return fail(err.message);
  updateTag(TAGS.websites);
  return done("Reordered.");
}

export async function toggleWebsiteFeatured(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const { error } = await ctx.db.from("websites").update({ featured: text(fd, "featured") === "true" }).eq("id", text(fd, "id"));
  if (error) return fail(error.message);
  updateTag(TAGS.websites);
  return done("Updated.");
}
