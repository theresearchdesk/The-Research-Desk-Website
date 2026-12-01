import "server-only";
import { serverClient } from "@/lib/supabase/server";

import type { ActionResult } from "./result";
export type { ActionResult } from "./result";

export const fail = (message: string, errors?: Record<string, string>): ActionResult => ({ ok: false, message, errors });
export const done = (message: string, id?: string): ActionResult => ({ ok: true, message, id });
export const DENIED = fail("You don't have permission to do that.");

// ── FormData readers ─────────────────────────────────────────────────────────
export const text = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};
export const textOrNull = (fd: FormData, k: string) => text(fd, k) || null;
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export const intOrNull = (fd: FormData, k: string) => {
  const v = text(fd, k);
  if (!v) return null;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
};
export const int = (fd: FormData, k: string, fallback = 0) => intOrNull(fd, k) ?? fallback;
export const list = (fd: FormData, k: string) =>
  text(fd, k)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
export const all = (fd: FormData, k: string) => fd.getAll(k).filter((v): v is string => typeof v === "string" && v !== "");
export const json = <T,>(fd: FormData, k: string, fallback: T): T => {
  try {
    const v = text(fd, k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
export const uuidOrNull = (fd: FormData, k: string) => {
  const v = text(fd, k);
  return /^[0-9a-f-]{36}$/i.test(v) ? v : null;
};

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateSlug(slug: string): string | null {
  if (!slug) return "Slug is required.";
  if (!SLUG_RE.test(slug)) return "Use lowercase letters, numbers and single hyphens only.";
  return null;
}

/** datetime-local (interpreted as UTC) → ISO, or null. */
export function isoOrNull(v: string) {
  if (!v) return null;
  const d = new Date(v.length === 16 ? `${v}:00Z` : v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function pgError(e: { code?: string; message: string } | null, what = "record"): ActionResult | null {
  if (!e) return null;
  if (e.code === "23505") return fail(`A ${what} with that slug already exists.`, { slug: "Already in use." });
  if (e.code === "42501") return DENIED;
  console.error("[admin]", e);
  return fail(`Could not save the ${what}: ${e.message}`);
}

export async function audit(actorId: string, action: string, entity: string, entityId?: string | null, detail: Record<string, unknown> = {}) {
  try {
    const db = await serverClient();
    await db.from("audit_log").insert({ actor_id: actorId, action, entity, entity_id: entityId ?? null, detail });
  } catch {
    /* audit is best-effort */
  }
}

/** Replace a many-to-many set in one go. */
export async function syncJoin(
  db: Awaited<ReturnType<typeof serverClient>>,
  table: string,
  ownerCol: string,
  ownerId: string,
  otherCol: string,
  ids: string[],
) {
  const del = await db.from(table).delete().eq(ownerCol, ownerId);
  if (del.error) return del.error;
  if (!ids.length) return null;
  const ins = await db.from(table).insert(ids.map((id) => ({ [ownerCol]: ownerId, [otherCol]: id })));
  return ins.error;
}

/** Move a row up/down in an ordered table by renumbering sort_order (10, 20, 30…). */
export async function reorder(
  db: Awaited<ReturnType<typeof serverClient>>,
  table: string,
  id: string,
  dir: "up" | "down",
  scope?: { col: string; value: string },
) {
  let q = db.from(table).select("id,sort_order").order("sort_order").order("created_at");
  if (scope) q = q.eq(scope.col, scope.value);
  const { data, error } = await q;
  if (error || !data) return error;
  const ids = data.map((r) => r.id as string);
  const i = ids.indexOf(id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return null;
  [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  const results = await Promise.all(ids.map((rid, k) => db.from(table).update({ sort_order: (k + 1) * 10 }).eq("id", rid)));
  return results.find((r) => r.error)?.error ?? null;
}

/** One value per line (for options that may contain commas). */
export const lines = (fd: FormData, k: string) =>
  text(fd, k)
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
