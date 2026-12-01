import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/env";
import type { AppRole } from "@/lib/cms/types";

export interface Staff {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
}

export const ROLE_LABEL: Record<AppRole, string> = {
  owner: "Owner",
  admin: "Admin",
  editor: "Editor",
  sales: "Sales",
};

/** What each role may open in the admin. Enforced again by RLS in the database. */
export const PERMS = {
  content: ["owner", "admin", "editor"] as AppRole[],
  leads: ["owner", "admin", "sales"] as AppRole[],
  settings: ["owner", "admin"] as AppRole[],
  users: ["owner"] as AppRole[],
  audit: ["owner", "admin"] as AppRole[],
  any: ["owner", "admin", "editor", "sales"] as AppRole[],
};

/** Current staff member or null. Memoised per request. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!hasSupabase) return null;
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("id,email,full_name,role").eq("id", user.id).maybeSingle();
  if (!data?.role) return null;
  return data as Staff;
});

/** Page-level guard. Redirects to login (not signed in) or dashboard (insufficient role). */
export async function requireStaff(roles: AppRole[] = PERMS.any): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin-site/login");
  if (!roles.includes(staff.role)) redirect("/admin-site?denied=1");
  return staff;
}

/** Action-level guard. Returns null instead of redirecting so actions can report the error. */
export async function staffFor(roles: AppRole[]): Promise<{ staff: Staff; db: Awaited<ReturnType<typeof serverClient>> } | null> {
  const staff = await getStaff();
  if (!staff || !roles.includes(staff.role)) return null;
  return { staff, db: await serverClient() };
}

export const can = (staff: Staff, key: keyof typeof PERMS) => PERMS[key].includes(staff.role);
