"use server";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { audit, DENIED, done, fail, text, type ActionResult } from "@/lib/admin/forms";
import { SITE_URL } from "@/lib/site";
import { serviceClient } from "@/lib/supabase/service";

const ROLES = ["owner", "admin", "editor", "sales"];

export async function inviteUser(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.users);
  if (!ctx) return DENIED;
  const svc = serviceClient();
  if (!svc) return fail("SUPABASE_SERVICE_ROLE_KEY is not set on the server.");
  const email = text(fd, "email").toLowerCase();
  const name = text(fd, "full_name");
  const role = text(fd, "role");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email.");
  if (!ROLES.includes(role)) return fail("Choose a role.");

  // Resolve an existing account from Supabase Auth itself. profiles.email is only
  // a copy, so it is never trusted to decide who receives a role.
  const { data: existing } = await svc.from("profiles").select("id").eq("email", email).maybeSingle();
  let userId: string | undefined;
  if (existing?.id) {
    const { data: au } = await svc.auth.admin.getUserById(existing.id as string);
    if (au.user?.email?.toLowerCase() === email) userId = au.user.id;
  }
  const hadAccount = Boolean(userId);
  if (!userId) {
    const { data, error } = await svc.auth.admin.inviteUserByEmail(email, {
      data: { full_name: name || null },
      // Fixed origin: never build auth links from request headers.
      redirectTo: `${SITE_URL}/admin-site/auth/callback?next=/admin-site/account`,
    });
    if (error || !data.user) return fail(error?.message ?? "Invite failed.");
    userId = data.user.id;
  }
  const { error } = await svc.from("profiles").upsert({ id: userId, email, full_name: name || null, role }, { onConflict: "id" });
  if (error) return fail(error.message);
  await audit(ctx.staff.id, hadAccount ? "granted access" : "invited", "user", userId, { email, role });
  return done(hadAccount ? `${email} now has the ${role} role.` : `Invitation sent to ${email}.`);
}

export async function setRole(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.users);
  if (!ctx) return DENIED;
  const id = text(fd, "id");
  const role = text(fd, "role");
  if (role && !ROLES.includes(role)) return fail("Invalid role.");
  if (role !== "owner") {
    const { data: owners } = await ctx.db.from("profiles").select("id").eq("role", "owner");
    if ((owners ?? []).length <= 1 && owners?.[0]?.id === id) return fail("There must always be at least one owner.");
  }
  const { error } = await ctx.db.from("profiles").update({ role: role || null }).eq("id", id);
  if (error) return fail(error.message);
  await audit(ctx.staff.id, role ? "changed role" : "revoked access", "user", id, { role: role || null });
  return done(role ? "Role updated." : "Access removed.");
}
