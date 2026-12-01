"use server";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { audit, DENIED, done, fail, text, uuidOrNull, type ActionResult } from "@/lib/admin/forms";

const STATUSES = ["new", "contacted", "qualified", "proposal", "won", "lost", "spam"];

export async function updateLead(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.leads);
  if (!ctx) return DENIED;
  const id = text(fd, "id");
  const status = text(fd, "status");
  if (!STATUSES.includes(status)) return fail("Invalid status.");
  const { data: before } = await ctx.db.from("leads").select("status").eq("id", id).maybeSingle();
  const patch: Record<string, unknown> = { status, assigned_to: uuidOrNull(fd, "assigned_to") };
  if (status === "contacted" && before?.status === "new") patch.last_contacted_at = new Date().toISOString();
  const { error } = await ctx.db.from("leads").update(patch).eq("id", id);
  if (error) return fail(error.message);
  if (before?.status !== status) {
    await ctx.db.from("lead_notes").insert({ lead_id: id, author_id: ctx.staff.id, body: `Status changed: ${before?.status ?? "?"} → ${status}` });
  }
  await audit(ctx.staff.id, "updated", "lead", id, { status });
  return done("Lead updated.");
}

export async function addLeadNote(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.leads);
  if (!ctx) return DENIED;
  const body = text(fd, "body");
  if (!body) return fail("Write a note first.");
  const { error } = await ctx.db.from("lead_notes").insert({ lead_id: text(fd, "id"), author_id: ctx.staff.id, body: body.slice(0, 5000) });
  if (error) return fail(error.message);
  return done("Note added.");
}

export async function deleteLead(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(["owner", "admin"]);
  if (!ctx) return DENIED;
  const id = text(fd, "id");
  const { error } = await ctx.db.from("leads").delete().eq("id", id);
  if (error) return fail(error.message);
  await audit(ctx.staff.id, "deleted", "lead", id);
  return done("Lead deleted.");
}
