"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { DENIED, done, fail, int, pgError, text, textOrNull, uuidOrNull, type ActionResult } from "@/lib/admin/forms";
import { slugify } from "@/lib/utils";

const TABLES = ["categories", "technologies", "industries"] as const;
type T = (typeof TABLES)[number];
const GROUPS = ["frontend", "backend", "data", "automation", "ai", "infrastructure", "mobile", "other"];

function invalidate() {
  [TAGS.taxonomies, TAGS.caseStudies, TAGS.websites, TAGS.posts].forEach((t) => updateTag(t));
}

export async function saveTerm(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const table = text(fd, "table") as T;
  if (!TABLES.includes(table)) return fail("Unknown taxonomy.");
  const id = uuidOrNull(fd, "id");
  const name = text(fd, "name");
  if (!name) return fail("Name is required.");
  const slug = slugify(text(fd, "slug") || name);
  const row: Record<string, unknown> = { name, slug };
  if (table === "categories") {
    const kind = text(fd, "kind");
    if (!["work", "website", "blog"].includes(kind)) return fail("Invalid category type.");
    row.kind = kind;
    row.description = textOrNull(fd, "description");
    row.sort_order = int(fd, "sort_order", 0);
  }
  if (table === "technologies") {
    const g = text(fd, "tech_group");
    row.tech_group = GROUPS.includes(g) ? g : "other";
    row.website = textOrNull(fd, "website");
  }
  const res = id ? await ctx.db.from(table).update(row).eq("id", id) : await ctx.db.from(table).insert(row);
  const err = pgError(res.error, "term");
  if (err) return err;
  invalidate();
  return done(id ? "Saved." : `Added “${name}”.`);
}

export async function deleteTerm(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const table = text(fd, "table") as T;
  if (!TABLES.includes(table)) return fail("Unknown taxonomy.");
  const { error } = await ctx.db.from(table).delete().eq("id", text(fd, "id"));
  if (error) return fail(error.message);
  invalidate();
  return done("Deleted.");
}
