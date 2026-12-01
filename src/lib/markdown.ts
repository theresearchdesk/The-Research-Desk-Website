import "server-only";
import { Marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { SUPABASE_URL } from "@/lib/supabase/env";

const marked = new Marked({ gfm: true, breaks: false });

const isOwnHost = (href: string) => {
  try {
    const host = new URL(href).hostname;
    return host === "theresearchdesks.com" || host.endsWith(".theresearchdesks.com");
  } catch {
    return false;
  }
};
/** Images in CMS content must come from the media library (or this site), so pages
 *  make no third-party requests and stay within the Content-Security-Policy. */
const isAllowedImage = (src: string) =>
  src.startsWith("/") || (Boolean(SUPABASE_URL) && src.startsWith(`${SUPABASE_URL}/storage/v1/object/public/`)) || isOwnHost(src);

/** Renders CMS markdown to sanitised HTML. Headings are re-levelled so the
 *  highest one the author used becomes `baseLevel` (h2 by default), keeping the
 *  outline valid whether they wrote "#" or "##", and never competing with the
 *  page's single <h1>. Pass baseLevel 3 where the markdown sits under an h2. */
export function renderMarkdown(md: string | null | undefined, opts: { baseLevel?: number } = {}): string {
  if (!md?.trim()) return "";
  const raw = marked.parse(md, { async: false }) as string;
  const levels = [...raw.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  const offset = levels.length ? (opts.baseLevel ?? 2) - Math.min(...levels) : 0;
  const shifted = raw.replace(/<(\/?)h([1-6])(\s|>)/g, (_m, slash: string, level: string, rest: string) => {
    const next = Math.max(2, Math.min(6, Number(level) + offset));
    return `<${slash}h${next}${rest}`;
  });
  const html = sanitizeHtml(shifted, {
    allowedTags: [
      "h2", "h3", "h4", "h5", "h6", "p", "a", "ul", "ol", "li", "strong", "em", "code", "pre", "blockquote",
      "hr", "br", "table", "thead", "tbody", "tr", "th", "td", "img", "figure", "figcaption", "del", "sup", "sub",
    ],
    allowedAttributes: {
      a: ["href", "title", "rel", "target"],
      img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
      code: ["class"],
      th: ["align"],
      td: ["align"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https"] },
    exclusiveFilter: (frame) => frame.tag === "img" && !isAllowedImage(frame.attribs.src ?? ""),
    transformTags: {
      a: (tagName, attribs) => {
        const external = /^https?:\/\//.test(attribs.href ?? "") && !isOwnHost(attribs.href ?? "");
        return {
          tagName,
          attribs: external ? { ...attribs, rel: "noopener noreferrer", target: "_blank" } : attribs,
        };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, alt: attribs.alt ?? "", loading: "lazy", decoding: "async" } }),
    },
  });
  // Tables written with an empty first header ("| | A | B |") still need a header
  // name for screen readers.
  return html.replace(/<th([^>]*)>\s*<\/th>/g, '<th$1><span class="sr-only">Item</span></th>');
}

/** Plain-text version for meta descriptions and JSON-LD answers. */
export function markdownToText(md: string | null | undefined, max = 500): string {
  if (!md) return "";
  const text = md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function readingMinutes(md: string): number {
  const words = md.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 230));
}
