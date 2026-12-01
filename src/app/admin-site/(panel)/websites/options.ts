import "server-only";
import { taxonomyOptions } from "@/lib/admin/options";
import { serverClient } from "@/lib/supabase/server";

export async function websiteFormOptions() {
  const db = await serverClient();
  const [tax, cs] = await Promise.all([taxonomyOptions("website"), db.from("case_studies").select("id,title").order("title")]);
  return { ...tax, caseStudies: (cs.data ?? []).map((c) => ({ value: c.id, label: c.title })) };
}
