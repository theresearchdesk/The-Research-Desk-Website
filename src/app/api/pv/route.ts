import { NextResponse, type NextRequest } from "next/server";
import { serviceClient } from "@/lib/supabase/service";

/**
 * Cookieless page-view counter. Stores only (day, path, count): no IP address,
 * user agent or identifier. Hardened so it can't be used to write arbitrary rows:
 * same-origin JSON requests only, and only paths that can exist on this site.
 */
const KNOWN_PATH =
  /^\/(?:|services|automation|web-development|case-studies|websites|about|contact|partner|academic|blog|portals|privacy|terms|refund-policy|cookies|admin-portal|client-portal|writer-portal|services\/[a-z0-9-]{2,80}|case-studies\/[a-z0-9-]{2,120}|websites\/[a-z0-9-]{2,120}|blog\/[a-z0-9-]{2,120})$/;

const noContent = () => new NextResponse(null, { status: 204 });

export async function POST(req: NextRequest) {
  const db = serviceClient();
  if (!db) return noContent();

  // Only the site's own pages send beacons.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return noContent();
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) return noContent();
  if (!(req.headers.get("content-type") ?? "").startsWith("application/json")) return noContent();

  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || /bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(ua)) return noContent();

  try {
    const body = (await req.json()) as { path?: unknown };
    const path = typeof body.path === "string" ? body.path.replace(/\/$/, "") || "/" : "";
    if (!KNOWN_PATH.test(path)) return noContent();
    await db.rpc("record_page_view", { p_path: path });
  } catch {
    // Never surface analytics failures.
  }
  return noContent();
}
