export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" }) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "Asia/Karachi" }).format(new Date(iso));
}

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function hostOf(url: string | null | undefined) {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Date n days before now (server-side request time). */
export function daysAgo(n: number) {
  return new Date(Date.now() - n * 864e5);
}
