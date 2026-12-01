export type ContentStatus = "draft" | "published" | "archived";
export type AppRole = "owner" | "admin" | "editor" | "sales";
export type LeadStatus = "new" | "contacted" | "qualified" | "proposal" | "won" | "lost" | "spam";

export interface Media {
  id: string;
  path: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  alt: string;
  caption: string | null;
  created_at: string;
}

export interface Taxonomy {
  id: string;
  name: string;
  slug: string;
}
export interface Category extends Taxonomy {
  kind: "work" | "website" | "blog";
  description: string | null;
  sort_order: number;
}
export interface Technology extends Taxonomy {
  tech_group: string;
  website: string | null;
}

export interface Metric {
  label: string;
  value: string;
  context?: string;
}

export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  client_name: string | null;
  client_confidential: boolean;
  year: number | null;
  duration: string | null;
  engagement: string | null;
  summary: string;
  problem_md: string;
  process_md: string;
  solution_md: string;
  architecture_md: string;
  outcome_md: string;
  metrics: Metric[];
  service_slugs: string[];
  live_url: string | null;
  status: ContentStatus;
  featured: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  updated_at: string;
  industry: Taxonomy | null;
  category: Taxonomy | null;
  cover: Media | null;
  architecture_image: Media | null;
  og: Media | null;
  technologies: Technology[];
  gallery: Array<{ id: string; caption: string | null; sort_order: number; media: Media }>;
}

export interface Website {
  id: string;
  slug: string;
  name: string;
  url: string | null;
  client_name: string | null;
  summary: string;
  description_md: string;
  scope: string[];
  launched_on: string | null;
  status: ContentStatus;
  featured: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  updated_at: string;
  industry: Taxonomy | null;
  cover: Media | null;
  mobile: Media | null;
  case_study: { slug: string; title: string } | null;
  categories: Category[];
  technologies: Technology[];
  gallery: Array<{ id: string; caption: string | null; device: string; sort_order: number; media: Media }>;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body_md: string;
  tags: string[];
  author_name: string | null;
  status: ContentStatus;
  featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  updated_at: string;
  cover: Media | null;
  category: Taxonomy | null;
}

export interface Faq {
  id: string;
  scope: string;
  question: string;
  answer_md: string;
  sort_order: number;
}

export interface PageSection {
  section_key: string;
  enabled: boolean;
  sort_order: number;
  content: Record<string, unknown>;
}

export interface SeoEntry {
  path: string;
  title: string | null;
  description: string | null;
  canonical: string | null;
  noindex: boolean;
  og: Media | null;
}
