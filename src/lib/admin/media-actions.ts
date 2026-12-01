"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { renderMarkdown } from "@/lib/markdown";
import { publicStorageUrl } from "@/lib/supabase/env";
import { PERMS, staffFor } from "./guard";
import { audit, DENIED, done, fail, text, type ActionResult } from "./forms";

export interface MediaItem {
  id: string;
  path: string;
  url: string;
  alt: string;
  caption: string | null;
  width: number | null;
  height: number | null;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export async function listMediaAction(query = "", limit = 60): Promise<MediaItem[]> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return [];
  let q = ctx.db.from("media").select("id,path,alt,caption,width,height,mime_type,size_bytes,created_at").order("created_at", { ascending: false }).limit(limit);
  if (query.trim()) q = q.or(`alt.ilike.%${query.replace(/[%,()]/g, "")}%,path.ilike.%${query.replace(/[%,()]/g, "")}%`);
  const { data } = await q;
  return (data ?? []).map((m) => ({ ...m, url: publicStorageUrl(m.path) }));
}

export async function registerMediaAction(input: {
  path: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  alt: string;
}): Promise<{ ok: boolean; message: string; item?: MediaItem }> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return { ok: false, message: "Not permitted." };
  // Validate everything the browser sends: the storage bucket enforces the same limits.
  const MIME = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif", "application/pdf"];
  const dim = (n: unknown) => (typeof n === "number" && Number.isInteger(n) && n > 0 && n < 20000 ? n : null);
  if (typeof input?.path !== "string" || !/^\d{4}\/\d{2}\/[a-z0-9-]+-[0-9a-f]{8}\.[a-z0-9]{2,5}$/.test(input.path)) return { ok: false, message: "Invalid path." };
  if (!MIME.includes(input.mime_type)) return { ok: false, message: "That file type isn't allowed. Use PNG, JPG, WebP, AVIF, GIF or PDF." };
  if (typeof input.size_bytes !== "number" || input.size_bytes < 0 || input.size_bytes > 10 * 1024 * 1024) return { ok: false, message: "Files must be 10 MB or smaller." };
  input = { ...input, width: dim(input.width), height: dim(input.height), alt: typeof input.alt === "string" ? input.alt : "" };
  const { data, error } = await ctx.db
    .from("media")
    .insert({ ...input, alt: input.alt.slice(0, 300), created_by: ctx.staff.id })
    .select("id,path,alt,caption,width,height,mime_type,size_bytes,created_at")
    .single();
  if (error || !data) return { ok: false, message: error?.message ?? "Could not register upload." };
  await audit(ctx.staff.id, "upload", "media", data.id, { path: input.path });
  return { ok: true, message: "Uploaded.", item: { ...data, url: publicStorageUrl(data.path) } };
}

export async function updateMediaAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const id = text(fd, "id");
  const { error } = await ctx.db
    .from("media")
    .update({ alt: text(fd, "alt").slice(0, 300), caption: text(fd, "caption") || null })
    .eq("id", id);
  if (error) return fail(error.message);
  // Alt text appears across the site.
  Object.values(TAGS).forEach((t) => updateTag(t));
  return done("Saved.");
}

export async function deleteMediaAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.content);
  if (!ctx) return DENIED;
  const id = text(fd, "id");
  const { data: m } = await ctx.db.from("media").select("path").eq("id", id).maybeSingle();
  if (!m) return fail("Not found.");
  const rm = await ctx.db.storage.from("media").remove([m.path]);
  if (rm.error) return fail(`Storage: ${rm.error.message}`);
  const { error } = await ctx.db.from("media").delete().eq("id", id);
  if (error) return fail(error.message);
  await audit(ctx.staff.id, "delete", "media", id, { path: m.path });
  Object.values(TAGS).forEach((t) => updateTag(t));
  return done("Deleted.");
}

export async function previewMarkdownAction(md: string): Promise<string> {
  const ctx = await staffFor(PERMS.any);
  if (!ctx) return "";
  return renderMarkdown(md.slice(0, 100_000));
}
