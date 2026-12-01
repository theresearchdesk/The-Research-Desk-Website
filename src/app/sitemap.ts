import type { MetadataRoute } from "next";
import { getCaseStudies, getPosts, getSeoEntries, getWebsites } from "@/lib/cms/queries";
import { absoluteUrl } from "@/lib/seo";
import { services } from "@/lib/services";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [caseStudies, websites, posts, seo] = await Promise.all([getCaseStudies(), getWebsites(), getPosts(), getSeoEntries()]);
  // Static pages change only on deploys; a fixed date keeps lastModified honest
  // (update it when the copy of these pages changes). Index pages use their newest item.
  const CONTENT_DATE = new Date("2026-09-25T00:00:00Z");
  const newest = (xs: Array<{ updated_at: string }>) =>
    xs.reduce((d, x) => (new Date(x.updated_at) > d ? new Date(x.updated_at) : d), CONTENT_DATE);
  const indexDates: Record<string, Date> = { "/case-studies": newest(caseStudies), "/websites": newest(websites), "/blog": newest(posts) };

  const staticPages: Array<[string, number]> = [
    ["/", 1],
    ["/services", 0.9],
    ["/automation", 0.9],
    ["/web-development", 0.9],
    ["/case-studies", 0.8],
    ["/websites", 0.8],
    ["/about", 0.6],
    ["/contact", 0.7],
    ["/partner", 0.5],
    ["/academic", 0.5],
    ["/blog", 0.5],
    ["/privacy", 0.1],
    ["/terms", 0.1],
    ["/refund-policy", 0.1],
    ["/cookies", 0.1],
  ];

  const entries: MetadataRoute.Sitemap = [
    ...staticPages.map(([path, priority]) => ({ url: absoluteUrl(path), lastModified: indexDates[path] ?? CONTENT_DATE, priority })),
    ...services.map((s) => ({ url: absoluteUrl(`/services/${s.slug}`), lastModified: CONTENT_DATE, priority: 0.8 })),
    ...caseStudies.map((c) => ({ url: absoluteUrl(`/case-studies/${c.slug}`), lastModified: new Date(c.updated_at), priority: 0.7 })),
    ...websites.map((w) => ({ url: absoluteUrl(`/websites/${w.slug}`), lastModified: new Date(w.updated_at), priority: 0.6 })),
    ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: new Date(p.updated_at), priority: 0.6 })),
  ];

  // Respect per-path overrides from Admin → SEO: drop noindexed pages and pages canonicalised elsewhere.
  return entries.filter((e) => {
    const o = seo[new URL(e.url).pathname];
    if (o?.noindex) return false;
    if (o?.canonical && new URL(o.canonical, e.url).href.split(/[?#]/)[0] !== e.url) return false;
    return true;
  });
}
