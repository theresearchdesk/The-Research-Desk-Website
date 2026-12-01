"use server";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { serverClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/env";
import type { ActionResult } from "@/lib/admin/result";

export async function signInAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  if (!hasSupabase) return { ok: false, message: "Supabase is not configured. Set the environment variables in .env.local." };
  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  const next = String(fd.get("next") ?? "/admin-site");
  if (!email || !password) return { ok: false, message: "Enter your email and password." };
  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: "Those details didn't match an account." };

  // Signed in, but the admin only opens for accounts with a staff role.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user?.id ?? "").maybeSingle();
  if (profileError || !profile?.role) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: profileError
        ? "Password accepted, but the database isn't set up yet. Run the three files in supabase/migrations in the Supabase SQL Editor, then give this account the owner role (see README, step 1)."
        : "Password accepted, but this account has no admin role yet. An owner needs to assign one (see README, step 1 for the first owner).",
    };
  }
  redirect(next.startsWith("/admin-site") ? next : "/admin-site");
}

export async function resetPasswordAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  if (!hasSupabase) return { ok: false, message: "Supabase is not configured." };
  const email = String(fd.get("email") ?? "").trim();
  if (!email) return { ok: false, message: "Enter your email address first." };
  const supabase = await serverClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${SITE_URL}/admin-site/auth/callback?next=/admin-site/account` });
  // Same response whether or not the account exists.
  return { ok: true, message: "If that address has an account, a reset link is on its way." };
}

export async function signOutAction() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/admin-site/login");
}
