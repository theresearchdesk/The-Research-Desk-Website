"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { PERMS, staffFor } from "@/lib/admin/guard";
import {
  all, audit, bool, DENIED, done, fail, int, intOrNull, isoOrNull, json, pgError, reorder, syncJoin, text, textOrNull, uuidOrNull, validateSlug,
  type ActionResult,
} from "@/lib/admin/forms";
import { services } from "@/lib/services";

const SERVICE_SLUGS = new Set(services.map((s) => s.slug));

export async function saveCaseStudy(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const { db, staff } = ctx;

  const id = uuidOrNull(fd, "id");
  const title = text(fd, "title");
  const slug = text(fd, "slug");
  const status = text(fd, "status") || "draft";
  const errors: Record<string, string> = {};
  if (!title) errors.title = "Title is required.";
  const slugErr = validateSlug(slug);
  if (slugErr) errors.slug = slugErr;
  if (!["draft", "published", "archived"].includes(status)) errors.status = "Invalid status.";
  const liveUrl = textOrNull(fd, "live_url");
  if (liveUrl && !/^https?:\/\//.test(liveUrl)) errors.live_url = "Must start with http:// or https://";

  const metrics = json<Array<{ label: string; value: string; context?: string }>>(fd, "metrics", []).filter((m) => m.label && m.value);
  if (status === "published") {
    if (!text(fd, "summary")) errors.summary = "A summary is required before publishing.";
    if (!text(fd, "problem_md") || !text(fd, "solution_md")) errors.content = "Problem and Solution are required before publishing.";
  }
  if (Object.keys(errors).length) return fail("Please fix the highlighted fields.", errors);

  let publishedAt = isoOrNull(text(fd, "published_at"));
  if (status === "published" && !publishedAt) publishedAt = new Date().toISOString();

  const row = {
    title,
    slug,
    client_name: textOrNull(fd, "client_name"),
    client_confidential: bool(fd, "client_confidential"),
    industry_id: uuidOrNull(fd, "industry_id"),
    category_id: uuidOrNull(fd, "category_id"),
    year: intOrNull(fd, "year"),
    duration: textOrNull(fd, "duration"),
    engagement: textOrNull(fd, "engagement"),
    summary: text(fd, "summary"),
    problem_md: text(fd, "problem_md"),
    process_md: text(fd, "process_md"),
    solution_md: text(fd, "solution_md"),
    architecture_md: text(fd, "architecture_md"),
    outcome_md: text(fd, "outcome_md"),
    metrics,
    service_slugs: all(fd, "service_slugs").filter((s) => SERVICE_SLUGS.has(s)),
    live_url: liveUrl,
    cover_media_id: uuidOrNull(fd, "cover_media_id"),
    architecture_media_id: uuidOrNull(fd, "architecture_media_id"),
    og_media_id: uuidOrNull(fd, "og_media_id"),
    status,
    featured: bool(fd, "featured"),
    sort_order: int(fd, "sort_order", 0),
    seo_title: textOrNull(fd, "seo_title"),
    seo_description: textOrNull(fd, "seo_description"),
    published_at: publishedAt,
    updated_by: staff.id,
  };

  const res = id
    ? await db.from("case_studies").update(row).eq("id", id).select("id").single()
    : await db.from("case_studies").insert({ ...row, created_by: staff.id }).select("id").single();
  const err = pgError(res.error, "case study");
  if (err) return err;
  const csId = res.data!.id as string;

  const techErr = await syncJoin(db, "case_study_technologies", "case_study_id", csId, "technology_id", all(fd, "technology_ids"));
  if (techErr) return fail(`Saved, but technologies failed: ${techErr.message}`);

  const gallery = json<Array<{ media_id: string; caption: string }>>(fd, "gallery", []);
  await db.from("case_study_media").delete().eq("case_study_id", csId);
  if (gallery.length) {
    const g = await db
      .from("case_study_media")
      .insert(gallery.map((r, i) => ({ case_study_id: csId, media_id: r.media_id, caption: r.caption || null, sort_order: i })));
    if (g.error) return fail(`Saved, but screenshots failed: ${g.error.message}`);
  }

  await audit(staff.id, id ? "updated" : "created", "case_study", csId, { title, status });
  updateTag(TAGS.caseStudies);
  updateTag(TAGS.websites); // websites embed linked case study titles
  return done(id ? "Case study saved." : "Case study created.", csId);
}

export async function deleteCaseStudy(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const id = text(fd, "id");
  const { error } = await ctx.db.from("case_studies").delete().eq("id", id);
  if (error) return fail(error.message);
  await audit(ctx.staff.id, "deleted", "case_study", id);
  updateTag(TAGS.caseStudies);
  return done("Deleted.");
}

export async function moveCaseStudy(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const err = await reorder(ctx.db, "case_studies", text(fd, "id"), text(fd, "dir") === "up" ? "up" : "down");
  if (err) return fail(err.message);
  updateTag(TAGS.caseStudies);
  return done("Reordered.");
}
