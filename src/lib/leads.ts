"use server";
import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { getSettings } from "@/lib/cms/queries";
import { serviceInterestOptions } from "@/lib/services";
import { serviceClient } from "@/lib/supabase/service";

export interface LeadState {
  ok: boolean;
  message: string;
  errors?: Partial<Record<string, string>>;
}

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const LeadSchema = z.object({
  form: z.enum(["contact", "partner"]),
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.email("Please enter a valid email address.").max(200),
  company: optional(160),
  phone: optional(40),
  country: optional(80),
  service: optional(120),
  budget: optional(60),
  timeline: optional(60),
  message: z.string().trim().min(20, "A couple of sentences helps us reply usefully (20+ characters).").max(5000),
  source_path: optional(300),
  consent: z.literal("on", { error: "Please confirm we may contact you about this enquiry." }),
});

// Keyed hash so the stored value can't be reversed by hashing every IPv4 address.
// IP_HASH_SALT should be set (32+ random bytes); the service key is a secret fallback.
const IP_KEY = process.env.IP_HASH_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || randomBytes(32).toString("hex");

/** IPv6 visitors can rotate addresses within their /64, so limit per /64. */
function networkOf(ip: string) {
  if (!ip.includes(":")) return ip;
  return ip.split(":").slice(0, 4).join(":") + "::/64";
}

function hashIp(ip: string) {
  return createHmac("sha256", IP_KEY).update(networkOf(ip)).digest("hex").slice(0, 32);
}

/** The platform-set client address; x-forwarded-for can be supplied by the client off-platform. */
function clientIp(h: Headers) {
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    ""
  );
}

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  // Honeypot + minimum fill time: silently accept obvious bots.
  const trap = String(formData.get("website") ?? "");
  // The form sets started_at after it loads in the browser, so a missing value means a scripted post.
  const started = Number(formData.get("started_at") ?? 0);
  if (trap || !Number.isFinite(started) || started <= 0 || Date.now() - started < 2500) {
    return { ok: true, message: "Thank you. We'll be in touch." };
  }

  const raw = Object.fromEntries(
    ["form", "name", "email", "company", "phone", "country", "service", "budget", "timeline", "message", "source_path", "consent"].map((k) => [
      k,
      formData.get(k) ?? undefined,
    ]),
  );
  const parsed = LeadSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] ??= issue.message;
    }
    return { ok: false, message: "Please check the highlighted fields.", errors };
  }

  const db = serviceClient();
  const settings = await getSettings();
  if (!db) {
    return {
      ok: false,
      message: `The form isn't connected yet. Please email ${settings.contact.email} or message us on WhatsApp.`,
    };
  }

  // Choice fields must be one of the offered options (or empty).
  const d = parsed.data;
  const allowed = {
    service: d.form === "contact" ? serviceInterestOptions : null, // partner types are free-form labels
    budget: settings.forms.budgets,
    timeline: settings.forms.timelines,
  } as const;
  for (const k of ["service", "budget", "timeline"] as const) {
    const list = allowed[k];
    if (d[k] && list && !list.includes(d[k]!)) d[k] = null;
  }

  const h = await headers();
  const ip = clientIp(h);
  const ipHash = ip ? hashIp(ip) : null;

  // Rate limit: 5 submissions per IP per hour.
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = ipHash
    ? await db.from("leads").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since)
    : { count: 0 };
  if ((count ?? 0) >= 5) {
    return { ok: false, message: "We've received several messages from you already. We'll reply shortly, or reach us on WhatsApp." };
  }

  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
    const v = formData.get(k);
    if (typeof v === "string" && v) utm[k] = v.slice(0, 120);
  }

  const { consent: _consent, ...lead } = parsed.data;
  void _consent;
  const { error } = await db.from("leads").insert({
    ...lead,
    utm,
    referrer: ((h.get("referer") ?? "").split(/[?#]/)[0] ?? "").slice(0, 300) || null,
    ip_hash: ipHash,
    // Browser strings aren't needed to answer an enquiry, so they aren't stored.
    user_agent: null,
  });
  if (error?.message?.includes("rate_limited")) {
    return { ok: false, message: "We've received several messages from you already. We'll reply shortly, or reach us on WhatsApp." };
  }
  if (error) {
    console.error("[lead:insert]", error);
    return { ok: false, message: `Something went wrong on our side. Please email ${settings.contact.email}.` };
  }

  // Recipients live in a server-only column (see migration 0004); fall back to the defaults.
  const { data: priv } = await db.from("site_settings").select("notify_emails").eq("id", 1).maybeSingle();
  const recipients = (priv as { notify_emails?: string[] } | null)?.notify_emails?.length
    ? (priv as { notify_emails: string[] }).notify_emails
    : settings.forms.notifyEmails;
  await notify(lead, recipients).catch((e) => console.error("[lead:notify]", e));
  return { ok: true, message: settings.forms.successMessage };
}

async function notify(lead: Omit<z.infer<typeof LeadSchema>, "consent">, to: string[]) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to.length) return;
  const esc = (s: string | null | undefined) =>
    (s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

  const receivedPKT = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date()) + " PKT";

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.theresearchdesks.com").replace(/\/$/, "");
  const adminLoginUrl = `${siteUrl}/admin-site/login`;

  const rows = [
    ["Received", receivedPKT],
    ["Form", lead.form],
    ["Name", lead.name],
    ["Email", lead.email],
    ["Company", lead.company],
    ["Phone", lead.phone],
    ["Country", lead.country],
    ["Service", lead.service],
    ["Budget", lead.budget],
    ["Timeline", lead.timeline],
    ["Page", lead.source_path],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#566072;white-space:nowrap">${k}</td><td>${esc(v)}</td></tr>`)
    .join("");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.LEAD_EMAIL_FROM || "TRD Website <onboarding@resend.dev>",
      to,
      reply_to: lead.email,
      subject: `New ${lead.form} enquiry — ${lead.name}${lead.service ? ` (${lead.service})` : ""}`,
      html: `
<div style="font:14px/1.6 system-ui,sans-serif;max-width:600px">
  <table style="width:100%;border-collapse:collapse;margin-bottom:20px">${rows}</table>
  <p style="white-space:pre-wrap;font:14px/1.6 system-ui,sans-serif;border-left:3px solid #e5e7eb;padding:10px 16px;margin:0 0 24px;color:#374151">${esc(lead.message)}</p>
  <a href="${adminLoginUrl}" style="display:inline-block;background:#1e293b;color:#fff;text-decoration:none;padding:10px 20px;border-radius:6px;font-size:13px;font-weight:600">Open Admin Panel →</a>
  <p style="margin-top:24px;font-size:12px;color:#9ca3af">Replying to this email will reply directly to ${esc(lead.name)} (${esc(lead.email)}).</p>
</div>`,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "(unreadable)");
    console.error(`[lead:notify] Resend error ${res.status}:`, body);
  } else {
    console.log("[lead:notify] Email sent OK to:", to.join(", "));
  }
}
