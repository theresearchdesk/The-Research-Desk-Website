"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { audit, bool, DENIED, done, fail, isoOrNull, list, pgError, text, textOrNull, uuidOrNull, validateSlug, type ActionResult } from "@/lib/admin/forms";

export async function savePost(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const { db, staff } = ctx;
  const id = uuidOrNull(fd, "id");
  const title = text(fd, "title");
  const slug = text(fd, "slug");
  const status = text(fd, "status") || "draft";
  const errors: Record<string, string> = {};
  if (!title) errors.title = "Title is required.";
  const se = validateSlug(slug);
  if (se) errors.slug = se;
  if (status === "published" && text(fd, "body_md").length < 200) errors.body_md = "Write at least a few paragraphs before publishing.";
  if (Object.keys(errors).length) return fail("Please fix the highlighted fields.", errors);

  let publishedAt = isoOrNull(text(fd, "published_at"));
  if (status === "published" && !publishedAt) publishedAt = new Date().toISOString();

  const row = {
    title,
    slug,
    excerpt: text(fd, "excerpt"),
    body_md: text(fd, "body_md"),
    cover_media_id: uuidOrNull(fd, "cover_media_id"),
    category_id: uuidOrNull(fd, "category_id"),
    tags: list(fd, "tags"),
    author_name: textOrNull(fd, "author_name"),
    status,
    featured: bool(fd, "featured"),
    seo_title: textOrNull(fd, "seo_title"),
    seo_description: textOrNull(fd, "seo_description"),
    published_at: publishedAt,
  };
  const res = id
    ? await db.from("posts").update(row).eq("id", id).select("id").single()
    : await db.from("posts").insert({ ...row, author_id: staff.id }).select("id").single();
  const err = pgError(res.error, "post");
  if (err) return err;
  await audit(staff.id, id ? "updated" : "created", "post", res.data!.id, { title, status });
  updateTag(TAGS.posts);
  return done(id ? "Post saved." : "Post created.", res.data!.id);
}

export async function deletePost(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const id = text(fd, "id");
  const { error } = await ctx.db.from("posts").delete().eq("id", id);
  if (error) return fail(error.message);
  await audit(ctx.staff.id, "deleted", "post", id);
  updateTag(TAGS.posts);
  return done("Deleted.");
}
