"use server";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { createClient } from "@supabase/supabase-js";
import { DENIED, done, fail, text, type ActionResult } from "@/lib/admin/forms";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/** A sign-in within this window (e.g. from an invite or reset link) counts as fresh. */
const FRESH_MS = 15 * 60 * 1000;

export async function updateAccount(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.any);
  if (!ctx) return DENIED;
  const name = text(fd, "full_name");
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password) {
    if (password.length < 10) return fail("Use at least 10 characters for your password.");
    if (password !== confirm) return fail("Passwords don't match.");
    // A stolen session must not be enough to change the password: unless the user
    // has just signed in (invite / reset link), confirm the current password first.
    const { data: me } = await ctx.db.auth.getUser();
    const lastSignIn = me.user?.last_sign_in_at ? Date.parse(me.user.last_sign_in_at) : 0;
    if (Date.now() - lastSignIn > FRESH_MS) {
      const current = String(fd.get("current_password") ?? "");
      if (!current) return fail("Enter your current password to set a new one.");
      const check = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
      const { error: authErr } = await check.auth.signInWithPassword({ email: me.user?.email ?? "", password: current });
      if (authErr) return fail("Your current password is incorrect.");
    }
    const { error } = await ctx.db.auth.updateUser({ password });
    if (error) return fail(error.message);
  }
  const { error } = await ctx.db.from("profiles").update({ full_name: name || null }).eq("id", ctx.staff.id);
  if (error) return fail(error.message);
  return done(password ? "Profile and password updated." : "Profile updated.");
}
