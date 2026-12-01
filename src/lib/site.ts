/**
 * Code-level defaults. Every value here can be overridden from
 * Admin → Settings (stored in site_settings.data); these are the fallbacks
 * used when the database is empty or unreachable.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.theresearchdesks.com").replace(/\/$/, "");

export const siteDefaults = {
  name: "The Research Desk",
  shortName: "TRD",
  legalName: "The Research Desk",
  tagline: "Automation, software and web systems for growing businesses.",
  description:
    "The Research Desk builds business systems: Google Sheets and Apps Script automation, client portals, admin panels, dashboards, SaaS platforms and websites.",
  foundingYear: 2021,
  founder: { name: "Omer Farrukh", role: "Founder", email: "omer@theresearchdesks.com" },
  contact: {
    email: "info@theresearchdesks.com",
    whatsapp: "+923399732724",
    whatsappDisplay: "+92 339 973 2724",
  },
  regions: ["United Kingdom", "United States", "Canada", "Europe", "Australia", "Middle East"],
  social: {} as Record<string, string>,
  portals: [
    {
      name: "Client Portal",
      audience: "Clients",
      description: "Track the status of your project, see deliverables and message the team without chasing anyone on email.",
      url: "https://www.theresearchdesks.com/client-portal",
    },
    {
      name: "Team Portal",
      audience: "Research team",
      description: "Tasks, deadlines, files and payments for TRD's team and specialists.",
      url: "https://www.theresearchdesks.com/writer-portal",
    },
  ],
  forms: {
    notifyEmails: ["info@theresearchdesks.com"],
    successMessage:
      "Received. We read every brief ourselves and aim to reply within one working day. If it's urgent, message us on WhatsApp.",
    budgets: ["Not sure yet", "Under $1,000", "$1,000 – $5,000", "$5,000 – $15,000", "$15,000+"],
    timelines: ["As soon as possible", "Within a month", "1 – 3 months", "Just exploring"],
  },
  announcement: null as null | { text: string; href?: string },
};

export type SiteSettings = typeof siteDefaults & {
  logoUrl?: string | null;
  defaultOgUrl?: string | null;
};

export function whatsappLink(number: string, text?: string) {
  const digits = number.replace(/[^\d]/g, "");
  const msg = text ?? "Hi TRD team, I'd like to discuss a project.";
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

