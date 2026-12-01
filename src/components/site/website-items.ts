import { mediaDims, mediaUrl } from "@/lib/media";
import { hostOf } from "@/lib/utils";
import type { Website } from "@/lib/cms/types";
import type { WebsiteIndexItem } from "./WebsiteIndex";

export function toIndexItems(websites: Website[]): WebsiteIndexItem[] {
  return websites.map((w) => {
    const url = mediaUrl(w.cover);
    return {
      slug: w.slug,
      name: w.name,
      industry: w.industry?.name ?? null,
      categories: w.categories.map((c) => c.name),
      technologies: w.technologies.map((t) => t.name),
      year: w.launched_on ? w.launched_on.slice(0, 4) : null,
      host: w.url ? hostOf(w.url) : null,
      cover: url ? { url, ...mediaDims(w.cover), alt: w.cover?.alt || `${w.name} website` } : null,
    };
  });
}
