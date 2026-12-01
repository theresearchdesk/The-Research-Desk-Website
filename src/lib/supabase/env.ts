export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True when the public Supabase credentials are present. The public site
 *  renders (with empty CMS sections hidden) when this is false. */
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export function publicStorageUrl(path: string, bucket = "media") {
  if (!SUPABASE_URL) return "";
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
}
