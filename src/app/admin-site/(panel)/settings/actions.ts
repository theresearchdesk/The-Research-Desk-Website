"use server";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/cms/queries";
import { PERMS, staffFor } from "@/lib/admin/guard";
import { audit, DENIED, done, fail, intOrNull, json, lines, list, text, uuidOrNull, type ActionResult } from "@/lib/admin/forms";

export async function saveSettings(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const ctx = await staffFor(PERMS.settings);
  if (!ctx) return DENIED;
  const email = text(fd, "contact_email");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Contact email looks invalid.");
  const notify = list(fd, "notify_emails");
  if (notify.some((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))) return fail("One of the notification emails looks invalid.");

  const social = Object.fromEntries(
    json<Array<{ label: string; url: string }>>(fd, "social", [])
      .filter((r) => r.label && /^https:\/\//.test(r.url))
      .map((r) => [r.label, r.url]),
  );
  const portals = json<Array<{ name: string; audience: string; description: string; url: string }>>(fd, "portals", []).filter((p) => p.name && p.url);
  // Only web links or site-relative paths: blocks javascript:, data: and similar schemes.
  const safeUrl = (u: string) => /^https:\/\//i.test(u) || (/^\//.test(u) && !u.startsWith("//"));
  if (portals.some((p) => !safeUrl(p.url))) return fail("Portal links must start with https:// or /.");
  const annHref = text(fd, "announcement_href");
  if (annHref && !safeUrl(annHref)) return fail("The announcement link must start with https:// or /.");

  const data = {
    name: text(fd, "name"),
    tagline: text(fd, "tagline"),
    description: text(fd, "description"),
    foundingYear: intOrNull(fd, "founding_year") ?? undefined,
    founder: { name: text(fd, "founder_name"), role: text(fd, "founder_role"), email: text(fd, "founder_email") },
    contact: { email, whatsapp: text(fd, "whatsapp"), whatsappDisplay: text(fd, "whatsapp_display") },
    regions: list(fd, "regions"),
    social,
    portals,
    forms: {
      successMessage: text(fd, "success_message"),
      budgets: lines(fd, "budgets"),
      timelines: lines(fd, "timelines"),
    },
    announcement: text(fd, "announcement_text") ? { text: text(fd, "announcement_text"), href: text(fd, "announcement_href") || undefined } : null,
  };

  const { error } = await ctx.db
    .from("site_settings")
    .update({ data, notify_emails: notify, logo_media_id: uuidOrNull(fd, "logo_media_id"), default_og_media_id: uuidOrNull(fd, "default_og_media_id") })
    .eq("id", 1);
  if (error) return fail(error.message);
  await audit(ctx.staff.id, "updated", "site_settings", "1");
  updateTag(TAGS.settings);
  return done("Settings saved. The site updates immediately.");
}
