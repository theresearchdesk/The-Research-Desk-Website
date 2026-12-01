/**
 * Page-builder registry. Each composed page lists its sections, their default
 * order and default copy. Admin → Page Builder can reorder, hide or re-word any
 * section; missing fields always fall back to these defaults.
 */

export interface FieldDef {
  key: string;
  label: string;
  type: "text" | "textarea" | "rows";
  /** For type "rows": the columns of each row. */
  columns?: Array<{ key: string; label: string }>;
  help?: string;
}

export interface SectionDef {
  key: string;
  name: string;
  description: string;
  fields: FieldDef[];
  defaults: Record<string, unknown>;
  /** Hidden until switched on in Admin → Page Builder. */
  defaultEnabled?: boolean;
}

export const homeSections: SectionDef[] = [
  {
    key: "hero",
    name: "Hero",
    description: "Headline, one supporting line, the WhatsApp call to action and a secondary link.",
    fields: [
      { key: "heading", label: "Headline (H1)", type: "text", help: "The only H1 on the page. Keep it under ~60 characters." },
      { key: "subheading", label: "Supporting line", type: "textarea", help: "One sentence. The four service pillars are shown under the buttons automatically." },
      { key: "primaryLabel", label: "WhatsApp button label", type: "text" },
      { key: "secondaryLabel", label: "Secondary button label", type: "text" },
      { key: "secondaryHref", label: "Secondary button link", type: "text" },
    ],
    defaults: {
      heading: "Automation, software and websites that run your business.",
      subheading: "Dashboards, client portals, internal tools and websites, built around how your team works and handed over with the source code.",
      primaryLabel: "Discuss your project",
      secondaryLabel: "See our work",
      secondaryHref: "/case-studies",
    },
  },
  {
    key: "capabilities",
    name: "Services",
    description: "Four service cards generated from the service catalogue.",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "intro", label: "Intro", type: "textarea" },
    ],
    defaults: {
      heading: "What we build",
      intro: "Understand the process, then build the simplest system that removes the manual work.",
    },
  },
  {
    key: "work",
    name: "Selected case studies",
    description: "Featured case studies from the CMS. Hidden automatically when none are published.",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "intro", label: "Intro", type: "textarea" },
    ],
    defaults: {
      heading: "Selected work",
      intro: "Real systems for real businesses: the problem, what we built and what changed.",
    },
  },
  {
    key: "websites",
    name: "Website showcase",
    description: "Featured websites from the showcase. Hidden automatically when none are published.",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "intro", label: "Intro", type: "textarea" },
    ],
    defaults: {
      heading: "Websites we've launched",
      intro: "Company sites, stores and platforms, built in code with an admin the client controls.",
    },
  },
  {
    key: "symptoms",
    name: "Sound familiar?",
    description: "Before / after cards naming the problems TRD solves, with a WhatsApp prompt. Shows up to six.",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "rows",
        label: "Cards",
        type: "rows",
        columns: [
          { key: "before", label: "Today" },
          { key: "after", label: "With a system" },
        ],
      },
    ],
    defaults: {
      heading: "Sound familiar?",
      rows: [
        { before: "Requests arrive by form, email and WhatsApp, and someone re-types them.", after: "One intake that logs and assigns every request." },
        { before: "The weekly report takes half a day.", after: "Live dashboards and reports that send themselves." },
        { before: "Clients message to ask for updates.", after: "A client portal with status, files and invoices." },
        { before: "Invoices and reminders go out when someone remembers.", after: "Scheduled billing, reminders and follow-ups." },
      ],
    },
  },
  {
    key: "process",
    name: "Process",
    description: "Five-stage engagement model with the document each stage produces.",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "intro", label: "Intro", type: "textarea" },
    ],
    defaults: {
      heading: "How a project runs",
      intro: "A written document at every stage. Nothing is charged before you approve the scope.",
    },
  },
  {
    key: "principles",
    name: "Commitments",
    description: "Verifiable commitments in place of testimonials. Shows up to four.",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "items",
        label: "Commitments",
        type: "rows",
        columns: [
          { key: "title", label: "Title" },
          { key: "body", label: "Body" },
        ],
      },
    ],
    defaults: {
      heading: "Commitments we put in writing",
      items: [
        { title: "You own everything", body: "Code, accounts and data are created in your name or transferred at handover." },
        { title: "Scope before code", body: "Deliverables, timeline and price agreed in writing before any build starts." },
        { title: "No lock-in", body: "Mainstream technology, documented so any competent developer can take over." },
        { title: "We use what we sell", body: "TRD's own portals, reminders and invoicing run on systems we built." },
      ],
    },
  },
  {
    key: "faq",
    name: "FAQ",
    description: "Questions come from Admin → FAQs (scope: home). The homepage shows the first six.",
    fields: [{ key: "heading", label: "Heading", type: "text" }],
    defaults: { heading: "Questions owners ask before starting" },
  },
  {
    key: "cta",
    name: "Closing call to action",
    description: "Final prompt before the footer.",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "body", label: "Body", type: "textarea" },
    ],
    defaults: {
      heading: "Tell us what's slowing you down.",
      body: "Describe the process or system in a few lines. You'll hear back from the person who would build it.",
    },
  },
  {
    key: "stack",
    name: "Technology (hidden by default)",
    description: "Technology the team works with, grouped by layer. Off on the homepage to keep it focused; the service pages list each stack.",
    defaultEnabled: false,
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "groups",
        label: "Groups",
        type: "rows",
        columns: [
          { key: "layer", label: "Layer" },
          { key: "items", label: "Items (comma-separated)" },
        ],
      },
    ],
    defaults: {
      heading: "Chosen for longevity, not novelty",
      groups: [
        { layer: "Automation", items: "Google Apps Script, Google Sheets, Looker Studio, n8n, Make, Zapier" },
        { layer: "Applications", items: "Next.js, React, TypeScript, Tailwind CSS" },
        { layer: "Data", items: "PostgreSQL, Supabase, Google Drive" },
        { layer: "Integrations", items: "REST APIs, webhooks, Stripe, Gmail API, WhatsApp Business" },
        { layer: "AI", items: "OpenAI and Anthropic APIs, document extraction, voice and chat agents" },
        { layer: "Infrastructure", items: "Vercel, Google Cloud, GitHub" },
      ],
    },
  },
  {
    key: "academic",
    name: "Research & academic band (hidden by default)",
    description: "Secondary line of business. Off on the homepage; reachable from Services → Academic Support and the footer.",
    defaultEnabled: false,
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "body", label: "Body", type: "textarea" },
    ],
    defaults: {
      heading: "Also from TRD: research guidance and tutoring",
      body: "Research guidance, methodology and statistics tutoring (SPSS, NVivo, R), thesis mentoring and proofreading.",
    },
  },
];

export const pageRegistry: Record<string, SectionDef[]> = { home: homeSections };

export interface ResolvedSection {
  key: string;
  enabled: boolean;
  order: number;
  content: Record<string, unknown>;
}

export function resolveSections(
  defs: SectionDef[],
  stored: Array<{ section_key: string; enabled: boolean; sort_order: number; content: Record<string, unknown> }>,
): ResolvedSection[] {
  const byKey = new Map(stored.map((s) => [s.section_key, s]));
  return defs
    .map((def, i) => {
      const s = byKey.get(def.key);
      const content = { ...def.defaults };
      for (const [k, v] of Object.entries(s?.content ?? {})) {
        const empty = v === null || v === undefined || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && v.length === 0);
        if (!empty) content[k] = v;
      }
      return { key: def.key, enabled: s ? s.enabled : def.defaultEnabled !== false, order: s ? s.sort_order : i * 10, content };
    })
    .sort((a, b) => a.order - b.order);
}

export const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
export const rows = <T extends Record<string, string>>(v: unknown): T[] =>
  Array.isArray(v) ? (v.filter((r) => r && typeof r === "object") as T[]) : [];
