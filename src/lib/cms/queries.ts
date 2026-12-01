import "server-only";
import { unstable_cache } from "next/cache";
import { publicClient } from "@/lib/supabase/public";
import { publicStorageUrl, SUPABASE_URL } from "@/lib/supabase/env";
import { siteDefaults, type SiteSettings } from "@/lib/site";
import type { CaseStudy, Category, Faq, PageSection, Post, SeoEntry, Technology, Website } from "./types";

/** Cache tags. Admin server actions call revalidateTag()/updateTag() with these. */
export const TAGS = {
  caseStudies: "case-studies",
  websites: "websites",
  posts: "posts",
  faqs: "faqs",
  sections: "page-sections",
  seo: "seo",
  settings: "settings",
  taxonomies: "taxonomies",
} as const;

const HOUR = 3600;
/** Cache keys include the Supabase project, so a build made without credentials
 *  (empty results) can never be served once credentials are added. */
const NS = SUPABASE_URL || "no-supabase";

const MEDIA = "id,path,mime_type,size_bytes,width,height,alt,caption,created_at";

const CASE_STUDY_SELECT = `
  id,slug,title,client_name,client_confidential,year,duration,engagement,summary,
  problem_md,process_md,solution_md,architecture_md,outcome_md,metrics,service_slugs,live_url,
  status,featured,sort_order,seo_title,seo_description,published_at,updated_at,
  industry:industries(id,name,slug),
  category:categories(id,name,slug),
  cover:media!case_studies_cover_media_id_fkey(${MEDIA}),
  architecture_image:media!case_studies_architecture_media_id_fkey(${MEDIA}),
  og:media!case_studies_og_media_id_fkey(${MEDIA}),
  technologies:case_study_technologies(technology:technologies(id,name,slug,tech_group,website)),
  gallery:case_study_media(id,caption,sort_order,media:media(${MEDIA}))
`;

const WEBSITE_SELECT = `
  id,slug,name,url,client_name,summary,description_md,scope,launched_on,status,featured,sort_order,
  seo_title,seo_description,published_at,updated_at,
  industry:industries(id,name,slug),
  cover:media!websites_cover_media_id_fkey(${MEDIA}),
  mobile:media!websites_mobile_media_id_fkey(${MEDIA}),
  case_study:case_studies(slug,title),
  categories:website_categories(category:categories(id,name,slug,kind,description,sort_order)),
  technologies:website_technologies(technology:technologies(id,name,slug,tech_group,website)),
  gallery:website_media(id,caption,device,sort_order,media:media(${MEDIA}))
`;

const POST_SELECT = `
  id,slug,title,excerpt,body_md,tags,author_name,status,featured,seo_title,seo_description,published_at,updated_at,
  cover:media!posts_cover_media_id_fkey(${MEDIA}),
  category:categories(id,name,slug)
`;

 
function normaliseCaseStudy(row: any): CaseStudy {
  return {
    ...row,
    metrics: Array.isArray(row.metrics) ? row.metrics : [],
    technologies: (row.technologies ?? []).map((t: any) => t.technology).filter(Boolean),
    gallery: (row.gallery ?? []).filter((g: any) => g.media).sort((a: any, b: any) => a.sort_order - b.sort_order),
  };
}

function normaliseWebsite(row: any): Website {
  return {
    ...row,
    categories: (row.categories ?? []).map((c: any) => c.category).filter(Boolean),
    technologies: (row.technologies ?? []).map((t: any) => t.technology).filter(Boolean),
    gallery: (row.gallery ?? []).filter((g: any) => g.media).sort((a: any, b: any) => a.sort_order - b.sort_order),
  };
}
 

function logError(scope: string, error: unknown) {
  if (error) console.error(`[cms:${scope}]`, error);
}

const nowIso = () => new Date().toISOString();

// ── Case studies ─────────────────────────────────────────────────────────────
export const getCaseStudies = unstable_cache(
  async (opts: { featuredOnly?: boolean; limit?: number } = {}): Promise<CaseStudy[]> => {
    const db = publicClient();
    if (!db) return [];
    let q = db
      .from("case_studies")
      .select(CASE_STUDY_SELECT)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false });
    if (opts.featuredOnly) q = q.eq("featured", true);
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    logError("case_studies", error);
    return (data ?? []).map(normaliseCaseStudy);
  },
  ["case-studies-list", NS],
  { tags: [TAGS.caseStudies], revalidate: HOUR },
);

export const getCaseStudy = unstable_cache(
  async (slug: string): Promise<CaseStudy | null> => {
    const db = publicClient();
    if (!db) return null;
    const { data, error } = await db
      .from("case_studies")
      .select(CASE_STUDY_SELECT)
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .maybeSingle();
    logError("case_study", error);
    return data ? normaliseCaseStudy(data) : null;
  },
  ["case-study", NS],
  { tags: [TAGS.caseStudies], revalidate: HOUR },
);

// ── Websites ─────────────────────────────────────────────────────────────────
export const getWebsites = unstable_cache(
  async (opts: { featuredOnly?: boolean; limit?: number } = {}): Promise<Website[]> => {
    const db = publicClient();
    if (!db) return [];
    let q = db
      .from("websites")
      .select(WEBSITE_SELECT)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("launched_on", { ascending: false, nullsFirst: false });
    if (opts.featuredOnly) q = q.eq("featured", true);
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    logError("websites", error);
    return (data ?? []).map(normaliseWebsite);
  },
  ["websites-list", NS],
  { tags: [TAGS.websites], revalidate: HOUR },
);

export const getWebsite = unstable_cache(
  async (slug: string): Promise<Website | null> => {
    const db = publicClient();
    if (!db) return null;
    const { data, error } = await db
      .from("websites")
      .select(WEBSITE_SELECT)
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .maybeSingle();
    logError("website", error);
    return data ? normaliseWebsite(data) : null;
  },
  ["website", NS],
  { tags: [TAGS.websites], revalidate: HOUR },
);

// ── Blog ─────────────────────────────────────────────────────────────────────
export const getPosts = unstable_cache(
  async (opts: { limit?: number } = {}): Promise<Post[]> => {
    const db = publicClient();
    if (!db) return [];
    let q = db
      .from("posts")
      .select(POST_SELECT)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .order("published_at", { ascending: false });
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    logError("posts", error);
    return (data ?? []) as unknown as Post[];
  },
  ["posts-list", NS],
  { tags: [TAGS.posts], revalidate: HOUR },
);

export const getPost = unstable_cache(
  async (slug: string): Promise<Post | null> => {
    const db = publicClient();
    if (!db) return null;
    const { data, error } = await db
      .from("posts")
      .select(POST_SELECT)
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .maybeSingle();
    logError("post", error);
    return (data as unknown as Post) ?? null;
  },
  ["post", NS],
  { tags: [TAGS.posts], revalidate: HOUR },
);

// ── FAQs ─────────────────────────────────────────────────────────────────────
export const getFaqs = unstable_cache(
  async (scope: string): Promise<Faq[]> => {
    const db = publicClient();
    if (!db) return [];
    const { data, error } = await db
      .from("faqs")
      .select("id,scope,question,answer_md,sort_order")
      .eq("scope", scope)
      .eq("published", true)
      .order("sort_order");
    logError("faqs", error);
    return data ?? [];
  },
  ["faqs", NS],
  { tags: [TAGS.faqs], revalidate: HOUR },
);

// ── Page sections ────────────────────────────────────────────────────────────
export const getPageSections = unstable_cache(
  async (page: string): Promise<PageSection[]> => {
    const db = publicClient();
    if (!db) return [];
    const { data, error } = await db
      .from("page_sections")
      .select("section_key,enabled,sort_order,content")
      .eq("page", page)
      .order("sort_order");
    logError("page_sections", error);
    return (data ?? []) as PageSection[];
  },
  ["page-sections", NS],
  { tags: [TAGS.sections], revalidate: HOUR },
);

// ── SEO overrides ────────────────────────────────────────────────────────────
export const getSeoEntries = unstable_cache(
  async (): Promise<Record<string, SeoEntry>> => {
    const db = publicClient();
    if (!db) return {};
    const { data, error } = await db
      .from("seo_entries")
      .select(`path,title,description,canonical,noindex,og:media(${MEDIA})`);
    logError("seo_entries", error);
    return Object.fromEntries(((data ?? []) as unknown as SeoEntry[]).map((e) => [e.path, e]));
  },
  ["seo-entries", NS],
  { tags: [TAGS.seo], revalidate: HOUR },
);

// ── Taxonomies ───────────────────────────────────────────────────────────────
export const getCategories = unstable_cache(
  async (kind: Category["kind"]): Promise<Category[]> => {
    const db = publicClient();
    if (!db) return [];
    const { data, error } = await db.from("categories").select("*").eq("kind", kind).order("sort_order");
    logError("categories", error);
    return data ?? [];
  },
  ["categories", NS],
  { tags: [TAGS.taxonomies], revalidate: HOUR },
);

export const getTechnologies = unstable_cache(
  async (): Promise<Technology[]> => {
    const db = publicClient();
    if (!db) return [];
    const { data, error } = await db.from("technologies").select("*").order("name");
    logError("technologies", error);
    return data ?? [];
  },
  ["technologies", NS],
  { tags: [TAGS.taxonomies], revalidate: HOUR },
);

// ── Settings ─────────────────────────────────────────────────────────────────
export const getSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    const db = publicClient();
    if (!db) return { ...siteDefaults };
    const { data, error } = await db
      .from("site_settings")
      .select(`data, logo:media!site_settings_logo_media_id_fkey(path), og:media!site_settings_default_og_media_id_fkey(path)`)
      .eq("id", 1)
      .maybeSingle();
    logError("site_settings", error);
    const stored = (data?.data ?? {}) as Partial<SiteSettings>;
    const logo = (data as { logo?: { path: string } | null } | null)?.logo;
    const og = (data as { og?: { path: string } | null } | null)?.og;
    return mergeSettings(stored, logo?.path ? publicStorageUrl(logo.path) : null, og?.path ? publicStorageUrl(og.path) : null);
  },
  ["site-settings", NS],
  { tags: [TAGS.settings], revalidate: HOUR },
);

function mergeSettings(stored: Partial<SiteSettings>, logoUrl: string | null, defaultOgUrl: string | null): SiteSettings {
  const clean = <T,>(v: T | undefined | null, fallback: T): T =>
    v === undefined || v === null || (typeof v === "string" && v.trim() === "") ? fallback : v;
  return {
    ...siteDefaults,
    name: clean(stored.name, siteDefaults.name),
    tagline: clean(stored.tagline, siteDefaults.tagline),
    description: clean(stored.description, siteDefaults.description),
    contact: { ...siteDefaults.contact, ...pruneEmpty(stored.contact) },
    founder: { ...siteDefaults.founder, ...pruneEmpty(stored.founder) },
    social: { ...pruneEmpty(stored.social) } as Record<string, string>,
    regions: stored.regions?.length ? stored.regions : siteDefaults.regions,
    portals: stored.portals?.length ? stored.portals : siteDefaults.portals,
    forms: {
      ...siteDefaults.forms,
      ...pruneEmpty(stored.forms),
      budgets: stored.forms?.budgets?.length ? stored.forms.budgets : siteDefaults.forms.budgets,
      timelines: stored.forms?.timelines?.length ? stored.forms.timelines : siteDefaults.forms.timelines,
      notifyEmails: stored.forms?.notifyEmails?.length ? stored.forms.notifyEmails : siteDefaults.forms.notifyEmails,
    },
    announcement: stored.announcement?.text ? stored.announcement : null,
    logoUrl,
    defaultOgUrl,
  };
}

function pruneEmpty<T extends object>(obj: T | undefined | null): Partial<T> {
  if (!obj) return {};
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && !(typeof v === "string" && v.trim() === "")),
  ) as Partial<T>;
}

/** CMS FAQs for a scope, falling back to the authored defaults until any exist. */
export async function getFaqsOrDefault(scope: string): Promise<Faq[]> {
  const { defaultFaqs } = await import("./default-faqs");
  const cms = await getFaqs(scope);
  if (cms.length) return cms;
  return (defaultFaqs[scope] ?? []).map((f, i) => ({ id: `${scope}-${i}`, scope, sort_order: i, ...f }));
}
