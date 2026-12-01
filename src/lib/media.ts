import { publicStorageUrl } from "@/lib/supabase/env";
import type { Media } from "@/lib/cms/types";

export function mediaUrl(m: Pick<Media, "path"> | null | undefined): string | null {
  if (!m?.path) return null;
  return publicStorageUrl(m.path);
}

export function mediaDims(m: Pick<Media, "width" | "height"> | null | undefined, fallback: [number, number] = [1600, 1000]) {
  return { width: m?.width || fallback[0], height: m?.height || fallback[1] };
}
