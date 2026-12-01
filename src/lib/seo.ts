import "server-only";
import type { Metadata } from "next";
import { SITE_URL, siteDefaults, type SiteSettings } from "@/lib/site";
import { getSeoEntries, getSettings } from "@/lib/cms/queries";
import { mediaUrl } from "@/lib/media";
import { markdownToText } from "@/lib/markdown";
import type { Faq } from "@/lib/cms/types";

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

interface MetaInput {
  path: string;
  title: string;
  description: string;
  image?: string | null;
  /** Real pixel size of `image` when it isn't the 1200×630 default share card. */
  imageSize?: { width: number; height: number } | null;
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  noindex?: boolean;
  /** Use the title verbatim (no " | The Research Desk" suffix). */
  absoluteTitle?: boolean;
}

/**
 * Single source for page metadata. Code supplies sensible defaults; an entry in
 * Admin → SEO for the same path overrides title, description, OG image,
 * canonical and indexing without a deploy.
 */
export async function buildMetadata(input: MetaInput): Promise<Metadata> {
  const [entries, settings] = await Promise.all([getSeoEntries(), getSettings()]);
  const o = entries[input.path];
  const title = o?.title || input.title;
  const description = o?.description || input.description;
  // An override may be relative or carry tracking parameters; canonicals must be absolute and clean.
  const canonical = o?.canonical ? new URL(o.canonical, SITE_URL).href.split(/[?#]/)[0] : absoluteUrl(input.path);
  const ogOverride = mediaUrl(o?.og);
  const image = ogOverride || input.image || settings.defaultOgUrl || absoluteUrl("/opengraph-image");
  const size = !ogOverride && input.image && input.imageSize ? input.imageSize : { width: 1200, height: 630 };
  const noindex = o?.noindex ?? input.noindex ?? false;

  if (process.env.NODE_ENV !== "production") {
    const full = input.absoluteTitle || o?.title ? title.length : title.length + TITLE_SUFFIX.length;
    if (full > 65 || description.length > 160 || description.length < 70)
      console.warn(`[seo] ${input.path}: title ${full} chars, description ${description.length} chars (aim for ≤60 and 70–160)`);
  }

  return {
    title: input.absoluteTitle || o?.title ? { absolute: title } : title,
    description,
    alternates: { canonical },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      type: input.type ?? "website",
      url: canonical,
      siteName: settings.name,
      title,
      description,
      locale: "en_US",
      alternateLocale: ["en_GB"],
      images: [{ url: image, width: size.width, height: size.height, alt: title }],
      ...(input.type === "article"
        ? { publishedTime: input.publishedTime ?? undefined, modifiedTime: input.modifiedTime ?? undefined }
        : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Matches the title template in app/layout.tsx. */
export const TITLE_SUFFIX = " | TRD";

// ── JSON-LD ──────────────────────────────────────────────────────────────────
const ORG_ID = `${SITE_URL}/#organization`;

/** Location-neutral targeting: the markets TRD sells into (Admin → Settings → regions). */
const areaServed = (regions: string[]) => regions.map((name) => ({ "@type": "Place", name }));

export function organizationLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: s.name,
    alternateName: s.shortName,
    url: SITE_URL,
    logo: s.logoUrl ? s.logoUrl : { "@type": "ImageObject", url: absoluteUrl("/logo-512.png"), width: 512, height: 512 },
    image: s.defaultOgUrl || absoluteUrl("/opengraph-image"),
    description: s.description,
    foundingDate: String(s.foundingYear),
    founder: { "@type": "Person", name: s.founder.name, jobTitle: s.founder.role },
    email: s.contact.email,
    areaServed: areaServed(s.regions),
    knowsAbout: [
      "Google Sheets automation",
      "Google Apps Script development",
      "Business process automation",
      "Custom software development",
      "Web application development",
      "SaaS development",
      "Admin panel development",
      "Client portal development",
      "Dashboard development",
      "API integration",
      "AI automation",
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: s.contact.email,
        url: absoluteUrl("/contact"),
        availableLanguage: ["English"],
      },
    ],
    sameAs: Object.values(s.social).filter(Boolean),
  };
}

export function websiteLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: s.name,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  };
}

export function breadcrumbLd(items: Array<{ name: string; path: string }>) {
  const last = items[items.length - 1];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    ...(last ? { "@id": `${absoluteUrl(last.path)}#breadcrumb` } : {}),
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function serviceLd(input: { name: string; description: string; path: string; serviceType: string; offers?: string[]; regions?: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(input.path)}#service`,
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    url: absoluteUrl(input.path),
    provider: { "@id": ORG_ID },
    areaServed: areaServed(input.regions ?? siteDefaults.regions),
    ...(input.offers?.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: input.name,
            itemListElement: input.offers.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
          },
        }
      : {}),
  };
}

export function faqLd(faqs: Array<Pick<Faq, "question" | "answer_md">>) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: markdownToText(f.answer_md, 1000) },
    })),
  };
}

/** Meta description from an authored summary, falling back to body text when the
 *  summary is missing or too short, trimmed to ~155 characters at a word boundary. */
export function metaDescription(preferred: string | null | undefined, fallbackMd?: string | null): string {
  let text = (preferred ?? "").replace(/\s+/g, " ").trim();
  if (text.length < 70 && fallbackMd) {
    const extra = markdownToText(fallbackMd, 400);
    text = text ? `${text} ${extra}` : extra;
  }
  if (text.length <= 158) return text;
  return `${text.slice(0, 155).replace(/\s+\S*$/, "").replace(/[,;:.]$/, "")}…`;
}

export function articleLd(input: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  published?: string | null;
  modified?: string | null;
  author?: string | null;
}) {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    headline: input.title.slice(0, 110),
    description: input.description,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    // Google requires an image for Article rich results; fall back to the site share card.
    image: [input.image || absoluteUrl("/opengraph-image")],
    datePublished: input.published ?? undefined,
    dateModified: input.modified ?? input.published ?? undefined,
    inLanguage: "en",
    author: input.author ? { "@type": "Person", name: input.author, url: absoluteUrl("/about") } : { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
}

/** A case study: an article about a project, linked to the services it used. */
export function caseStudyLd(input: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  published?: string | null;
  modified?: string | null;
  services?: string[];
  liveUrl?: string | null;
  clientName?: string | null;
  keywords?: string[];
}) {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#casestudy`,
    url,
    headline: input.title.slice(0, 110),
    description: input.description,
    articleSection: "Case study",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: [input.image || absoluteUrl("/opengraph-image")],
    datePublished: input.published ?? undefined,
    dateModified: input.modified ?? input.published ?? undefined,
    inLanguage: "en",
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    keywords: input.keywords?.length ? input.keywords.join(", ") : undefined,
    about: [
      ...(input.services ?? []).map((slug) => ({ "@id": `${absoluteUrl(`/services/${slug}`)}#service` })),
      ...(input.liveUrl ? [{ "@type": "WebSite", name: input.clientName ?? undefined, url: input.liveUrl }] : []),
    ],
  };
}

/** A website in the showcase. It describes the site; it is not the site itself (no sameAs). */
export function creativeWorkLd(input: {
  name: string;
  description: string;
  path: string;
  image?: string | null;
  dateCreated?: string | number | null;
  keywords?: string[];
  url?: string | null;
}) {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#work`,
    name: input.name,
    description: input.description,
    url,
    image: input.image ?? undefined,
    dateCreated: input.dateCreated ? String(input.dateCreated) : undefined,
    keywords: input.keywords?.join(", "),
    creator: { "@id": ORG_ID },
    ...(input.url ? { about: { "@type": "WebSite", name: input.name, url: input.url } } : {}),
  };
}
