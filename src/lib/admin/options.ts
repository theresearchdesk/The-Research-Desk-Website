import "server-only";
import { serverClient } from "@/lib/supabase/server";
import { publicStorageUrl } from "@/lib/supabase/env";
import type { PickedMedia } from "@/components/admin/client";

export interface Option {
  value: string;
  label: string;
}

export async function taxonomyOptions(kind?: "work" | "website" | "blog") {
  const db = await serverClient();
  const [cats, techs, inds] = await Promise.all([
    kind ? db.from("categories").select("id,name").eq("kind", kind).order("sort_order") : Promise.resolve({ data: [] as Array<{ id: string; name: string }> }),
    db.from("technologies").select("id,name,tech_group").order("name"),
    db.from("industries").select("id,name").order("name"),
  ]);
  const toOpt = (rows: Array<{ id: string; name: string }> | null) => (rows ?? []).map((r) => ({ value: r.id, label: r.name }));
  return { categories: toOpt(cats.data), technologies: toOpt(techs.data), industries: toOpt(inds.data) };
}

export function picked(m: { id: string; path: string; alt: string; mime_type: string } | null | undefined): PickedMedia | null {
  if (!m) return null;
  return { id: m.id, path: m.path, alt: m.alt, mime_type: m.mime_type, url: publicStorageUrl(m.path) };
}

export const MEDIA_COLS = "id,path,alt,mime_type,caption";
