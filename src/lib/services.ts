/**
 * Service catalogue. This is authored copy (it shapes rankings and positioning),
 * so it lives in code and is reviewed like code. Titles/descriptions per page
 * can still be overridden from Admin → SEO, and FAQs per service can be added
 * from Admin → FAQs with scope `service:<slug>`.
 */

export type ServiceGroupKey = "automation" | "software" | "web" | "ai" | "consulting";

export interface ServiceGroup {
  key: ServiceGroupKey;
  index: string;
  name: string;
  statement: string;
  summary: string;
  hub?: string;
}

export interface Service {
  slug: string;
  group: ServiceGroupKey;
  name: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lede: string;
  signals: string[];
  deliverables: Array<{ title: string; body: string }>;
  approach: Array<{ title: string; body: string }>;
  stack: string[];
  faqs: Array<{ q: string; a: string }>;
  related: string[];
}

export const serviceGroups: ServiceGroup[] = [
  {
    key: "automation",
    index: "01",
    name: "Automation",
    statement: "Remove the manual work between your tools.",
    summary:
      "Google Sheets and Apps Script systems, scheduled reporting and workflow automation for teams whose operations already live in spreadsheets and inboxes.",
    hub: "/automation",
  },
  {
    key: "software",
    index: "02",
    name: "Software",
    statement: "The internal systems your team runs the business on.",
    summary:
      "SaaS products, internal tools, admin panels and client portals built on a real database with proper roles, audit trails and room to grow.",
  },
  {
    key: "web",
    index: "03",
    name: "Web",
    statement: "Websites and platforms engineered, not assembled.",
    summary:
      "Company websites, e-commerce and web applications built in code: fast, indexable, editable by your team and owned by you.",
    hub: "/web-development",
  },
  {
    key: "ai",
    index: "04",
    name: "AI & Integrations",
    statement: "Connect your systems. Put models where they are reliable.",
    summary:
      "API integrations, webhooks and AI features (document extraction, classification, voice and chat agents) wired into the systems you already use.",
  },
  {
    key: "consulting",
    index: "05",
    name: "Consulting",
    statement: "Decide what to build before paying to build it.",
    summary: "Process mapping, system audits and technical planning for owners who want a second opinion before committing budget.",
  },
];

export const services: Service[] = [
  // ── AUTOMATION ─────────────────────────────────────────────────────────────
  {
    slug: "google-sheets-automation",
    group: "automation",
    name: "Google Sheets Automation",
    metaTitle: "Google Sheets Automation Services & Apps Script",
    metaDescription:
      "Google Sheets automation for growing teams: Apps Script workflows, live dashboards, automated reports and integrations that remove manual spreadsheet work.",
    h1: "Google Sheets automation for teams that already run on spreadsheets",
    lede:
      "Most businesses don't need to leave Google Sheets. They need the copying, checking and chasing around it to stop. We turn working spreadsheets into systems: data arrives on its own, rules are enforced, reports send themselves and nobody edits the master tab by accident.",
    signals: [
      "Someone spends hours every week copying rows between tabs or files.",
      "Reports are rebuilt by hand every Monday and are out of date by Wednesday.",
      "One wrong edit in a shared sheet has broken formulas for everyone.",
      "Follow-ups and reminders depend on a person remembering to send them.",
      "The sheet has grown so large that it takes a minute to open.",
    ],
    deliverables: [
      { title: "Workflow automation", body: "Triggers that move, validate and route rows between sheets and teams: on edit, on form submit or on a schedule." },
      { title: "Live dashboards", body: "Summary views built from protected source data, with filters for owners and managers instead of copies for each person." },
      { title: "Automated reporting", body: "Formatted PDF or email reports generated and sent on a schedule, to the right people, with the right numbers." },
      { title: "Form and intake processing", body: "Google Forms or web forms that create records, assign owners, send confirmations and notify the team." },
      { title: "Document generation", body: "Invoices, quotations, certificates and letters produced from sheet rows as branded PDFs, saved to Drive and emailed." },
      { title: "External data", body: "Pull from and push to Stripe, Shopify, HubSpot, WhatsApp, accounting software or any REST API." },
    ],
    approach: [
      { title: "Your data stays in your account", body: "Automations run inside your own Google Workspace. We request only the OAuth scopes each script needs, and API keys are stored in your project's properties, not in ours." },
      { title: "Built for the quotas", body: "Apps Script has execution time limits and daily quotas. We batch reads and writes, use locks where two people can trigger the same job, and design long jobs to resume rather than fail halfway." },
      { title: "Structure before scripts", body: "We normalise the sheet first (one row per record, stable IDs, protected ranges) so the automation has something reliable to work on." },
      { title: "You can see what ran", body: "Every job writes to a log sheet: what it did, when, and what it skipped. When something looks wrong, you can check without calling us." },
    ],
    stack: ["Google Sheets", "Google Apps Script", "Google Forms", "Google Drive", "Gmail API", "Looker Studio", "REST APIs"],
    faqs: [
      { q: "Do we have to move off Google Sheets?", a: "No. If Sheets is working for your team, we automate around it. When a workload genuinely outgrows it (concurrent editors, row counts, permissions), we will tell you and show what a move to a database would involve." },
      { q: "Who owns the scripts?", a: "You do. Scripts live in your Google account, and you receive commented source code and a written handover explaining every trigger and setting." },
      { q: "Can you fix an automation someone else built?", a: "Yes. We start with a short audit of the existing scripts and triggers, then fix, refactor or rebuild depending on what we find." },
    ],
    related: ["google-apps-script-development", "dashboard-development", "business-process-automation"],
  },
  {
    slug: "google-apps-script-development",
    group: "automation",
    name: "Google Apps Script Development",
    metaTitle: "Google Apps Script Developer for Hire",
    metaDescription:
      "Custom Google Apps Script development: automations, add-ons, custom menus and web apps for Sheets, Gmail, Drive and Calendar, documented and handed over.",
    h1: "Google Apps Script development, done like software",
    lede:
      "Apps Script is a real runtime with real limits. We write it with version control, modular files, error handling and logging, so the script that runs your operations is something you can maintain, not something you are afraid to touch.",
    signals: [
      "You have a script that works, but nobody knows exactly how.",
      "Jobs time out or fail silently when the data grows.",
      "You need a small internal web app but don't want to pay for hosting.",
      "Gmail, Drive, Calendar and Sheets need to act as one system.",
    ],
    deliverables: [
      { title: "Custom functions and menus", body: "Spreadsheet functions and menu actions that put complex logic one click away from the people who need it." },
      { title: "Apps Script web apps", body: "Internal portals and forms served from Apps Script, with Google sign-in and role checks, at no extra hosting cost." },
      { title: "Workspace automation", body: "Gmail parsing and templated sending, Drive filing, Calendar scheduling and Docs generation, coordinated from one codebase." },
      { title: "Triggers and scheduled jobs", body: "Time-driven and event-driven triggers with locking, retries and resumable batches for long-running work." },
      { title: "Add-ons", body: "Editor add-ons for Sheets and Docs when the same tool is needed across many files or teams." },
      { title: "Rescue and refactor", body: "Audit and restructure of existing scripts: remove duplication, fix quota issues and document what each part does." },
    ],
    approach: [
      { title: "Source-controlled", body: "We develop locally with clasp and TypeScript where it makes sense, so every change is tracked and reversible." },
      { title: "Quota-aware design", body: "Batch reads and writes, caching and continuation tokens keep jobs within execution limits as data grows." },
      { title: "Fail loudly", body: "Errors are caught, logged and emailed to a named owner instead of disappearing into the execution log." },
      { title: "Clear limits", body: "When a requirement is beyond what Apps Script does well, we say so early and propose the smallest external component that solves it." },
    ],
    stack: ["Google Apps Script", "clasp", "TypeScript", "HTML Service", "Sheets API", "Gmail API", "Drive API", "Calendar API"],
    faqs: [
      { q: "What are the practical limits of Apps Script?", a: "Per-execution time limits, daily quotas on emails and URL fetches, and no long-running processes. Most business workloads fit comfortably when the code is written for those limits; we flag early when one doesn't." },
      { q: "Can Apps Script run a client-facing portal?", a: "For modest traffic and internal or known users, yes, and we have built multi-role portals on it. For public-facing products with heavy traffic we recommend a hosted web application instead." },
    ],
    related: ["google-sheets-automation", "client-portal-development", "internal-business-systems"],
  },
  {
    slug: "dashboard-development",
    group: "automation",
    name: "Dashboards & Reporting",
    metaTitle: "Dashboard Development & KPI Reporting",
    metaDescription:
      "Business dashboards and KPI reporting in Google Sheets, Looker Studio or custom web apps, with live data, role-based views and scheduled email reports.",
    h1: "Dashboards built on data you can trust",
    lede:
      "A dashboard is only as good as the pipeline behind it. We fix where the numbers come from first, then build the view: the figures owners check every morning, the queues teams work from and the reports clients receive.",
    signals: [
      "Different people quote different numbers for the same metric.",
      "The weekly report takes half a day to assemble.",
      "Managers ask for an update because they can't see status themselves.",
    ],
    deliverables: [
      { title: "Operational dashboards", body: "Live queues and status boards for the team: what's due, what's late, who owns it." },
      { title: "Management reporting", body: "Revenue, pipeline, delivery and cash views with consistent definitions, filtered by period, team or client." },
      { title: "Client-facing reports", body: "Branded reports or portal pages that show each client only their own data." },
      { title: "Scheduled delivery", body: "PDF and email reports generated on a schedule so nobody has to remember." },
    ],
    approach: [
      { title: "Define the metric first", body: "Each figure gets a written definition and a single source. Two dashboards never calculate the same number two ways." },
      { title: "Right tool for the audience", body: "Sheets or Looker Studio when the team lives in Google; a custom web dashboard when you need roles, speed or client access." },
      { title: "Readable over decorative", body: "Few charts, clear labels, and tables where exact numbers matter." },
    ],
    stack: ["Google Sheets", "Looker Studio", "Apps Script", "Next.js", "PostgreSQL", "Supabase"],
    faqs: [
      { q: "Can you combine data from several tools?", a: "Yes. We pull from spreadsheets, databases and APIs into one model, then build the dashboard on that model rather than on each source separately." },
    ],
    related: ["google-sheets-automation", "admin-panel-development", "internal-business-systems"],
  },
  {
    slug: "business-process-automation",
    group: "automation",
    name: "Workflow Automation",
    metaTitle: "Workflow & Business Process Automation",
    metaDescription:
      "Workflow automation for intake, approvals, reminders, invoicing and reporting, built on the tools you already use, with logging and alerts on every step.",
    h1: "Business process automation that follows how your team actually works",
    lede:
      "We map the process as it happens today (every handoff, reminder and copy-paste) and then automate the parts that are repetitive and rule-based. People keep the decisions; the system does the chasing.",
    signals: [
      "Work waits in someone's inbox until they notice it.",
      "Customers ask for status updates because nobody sends them.",
      "Invoices, reminders and follow-ups go out late or not at all.",
      "You pay for several SaaS tools that don't talk to each other.",
    ],
    deliverables: [
      { title: "Intake to assignment", body: "Enquiries and orders captured from forms, email or WhatsApp, logged, assigned and acknowledged automatically." },
      { title: "Approvals", body: "Structured approval steps with notifications, escalation after a deadline and a record of who approved what." },
      { title: "Reminders and deadlines", body: "Due-date tracking with reminders to staff and clients, suppressed when work is already waiting on someone else." },
      { title: "Billing flows", body: "Invoice generation, payment tracking and overdue reminders tied to the work that was delivered." },
      { title: "Cross-tool sync", body: "Keep CRM, spreadsheets, accounting and messaging in step without manual re-entry." },
    ],
    approach: [
      { title: "Map before automating", body: "A short written process map comes first. Automating a broken process just makes it break faster." },
      { title: "Tool-neutral", body: "We use Apps Script, n8n, Make or Zapier where they fit, and custom code when volume, cost or logic calls for it. We'll explain the trade-off." },
      { title: "Human override", body: "Every automated step can be paused, retried or handled manually, and every action is logged." },
    ],
    stack: ["Google Apps Script", "n8n", "Make", "Zapier", "Node.js", "Supabase", "WhatsApp Business API", "Gmail API"],
    faqs: [
      { q: "Zapier, Make, n8n or custom code?", a: "Low-volume, simple flows are often cheapest on Zapier or Make. n8n suits higher volumes and self-hosting. Custom code wins when logic is complex or per-task pricing gets expensive. We recommend based on your volumes, not a preference." },
      { q: "What happens when an automation fails?", a: "Failures are caught and reported to a named person with enough context to act, and the step can be retried. Nothing fails silently." },
    ],
    related: ["google-sheets-automation", "api-integration", "internal-business-systems"],
  },

  // ── SOFTWARE ───────────────────────────────────────────────────────────────
  {
    slug: "custom-saas-development",
    group: "software",
    name: "SaaS Development",
    metaTitle: "Custom SaaS Development: MVP to Platform",
    metaDescription:
      "Custom SaaS development from MVP to multi-tenant platform: authentication, roles, subscriptions and billing, admin panels and a secure Postgres database.",
    h1: "SaaS development with the architecture decided up front",
    lede:
      "Decisions made in the first weeks of a SaaS build (tenancy, permissions, billing, data model) are the expensive ones to undo later. We make them deliberately, write them down, and build an MVP that can become the product rather than be thrown away.",
    signals: [
      "You have validated demand and need a product, not a prototype.",
      "An internal tool you built works well and other businesses want it.",
      "Your current MVP can't support multiple customers safely.",
    ],
    deliverables: [
      { title: "MVP builds", body: "The smallest version that real customers can pay for, built on a foundation that scales." },
      { title: "Multi-tenant architecture", body: "Tenant isolation enforced in the database with row-level security, not just in the interface." },
      { title: "Auth and roles", body: "Sign-up, invites, organisations and role-based permissions, including an internal admin console." },
      { title: "Billing", body: "Stripe subscriptions, trials, usage limits and invoices, with webhooks handled idempotently." },
      { title: "APIs", body: "Documented APIs for your frontend, mobile apps and partners." },
    ],
    approach: [
      { title: "Architecture document first", body: "Data model, tenancy, permissions and integrations are specified and agreed before sprint one." },
      { title: "Typical timelines", body: "MVPs usually take 4–10 weeks; a full production platform 3–6 months. Your written scope gives the real estimate." },
      { title: "Production from day one", body: "Environments, migrations, backups and error monitoring are set up at the start, not added before launch." },
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Stripe", "Vercel", "Tailwind CSS"],
    faqs: [
      { q: "Do we own the code and the infrastructure?", a: "Yes. Repositories, hosting and third-party accounts are created in your name or transferred to you at handover." },
      { q: "Can you take over an existing SaaS codebase?", a: "Yes, after a paid code and architecture review so we can quote the work honestly." },
    ],
    related: ["admin-panel-development", "web-application-development", "api-integration"],
  },
  {
    slug: "internal-business-systems",
    group: "software",
    name: "Internal Business Systems",
    metaTitle: "Custom Internal Business Systems & CRM",
    metaDescription:
      "Custom internal business software (CRM, operations, inventory and job tracking) that replaces fragile spreadsheets with one secure, role-based system.",
    h1: "Custom internal systems: CRM, operations, inventory and more",
    lede:
      "Off-the-shelf software makes you change how you work to fit its model. When your process is what makes you competitive, the better answer is a system shaped around it: the records you track, the steps you follow, the people who need to see each piece.",
    signals: [
      "Your 'system' is a spreadsheet plus WhatsApp plus memory.",
      "You pay for a CRM or ERP but the team works around it.",
      "Staff need different views and permissions, and a shared sheet can't do that safely.",
    ],
    deliverables: [
      { title: "Custom CRM", body: "Leads, clients, deals and follow-ups modelled on your sales process, with reminders and activity history." },
      { title: "Operations management", body: "Jobs, orders, projects or bookings with statuses, owners, deadlines and file handling." },
      { title: "Inventory and POS", body: "Stock levels, movements, low-stock alerts and point-of-sale flows connected to invoicing." },
      { title: "Staff and contractor management", body: "Assignments, workloads and payouts, with each person seeing only what they should." },
      { title: "Migration from spreadsheets", body: "Existing data cleaned, de-duplicated and imported with a reconciliation report, so nothing is lost." },
    ],
    approach: [
      { title: "Preserve the business logic", body: "We document the rules your team follows today (including the unwritten ones) before replacing the tools that hold them." },
      { title: "Phased cut-over", body: "Old and new run side by side until the numbers match, then the spreadsheet is retired." },
      { title: "Permissions in the database", body: "Access is enforced by row-level security, so a bug in one screen can't expose data that role shouldn't see." },
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Google Apps Script", "Tailwind CSS"],
    faqs: [
      { q: "Should we build or buy?", a: "Buy when a mature product fits your process with minor changes. Build when it doesn't, or when the process itself is your edge. We'll give you a straight recommendation, including when that means not hiring us." },
    ],
    related: ["admin-panel-development", "client-portal-development", "dashboard-development"],
  },
  {
    slug: "admin-panel-development",
    group: "software",
    name: "Admin Panels",
    metaTitle: "Admin Panel & Back-Office Development",
    metaDescription:
      "Custom admin panels and back-office dashboards to manage content, orders, users, leads and media, with roles, audit logs and exports built in.",
    h1: "Admin panels your team can run the business from",
    lede:
      "The admin panel is where your staff spend their day. We build it as a first-class product: fast tables, sensible forms, bulk actions, clear permissions and an audit trail of who changed what.",
    signals: [
      "Your team edits the database directly or asks a developer to change content.",
      "Everyone has the same access because the tool can't do roles.",
      "Nobody can tell who changed a record or when.",
    ],
    deliverables: [
      { title: "Role-based access", body: "Owner, admin, editor, sales or any roles you define, enforced server-side." },
      { title: "Content management", body: "Pages, products, case studies, media and SEO edited without touching code." },
      { title: "Operational tooling", body: "Orders, users, bookings and support queues with search, filters and bulk actions." },
      { title: "Audit and history", body: "Every change recorded with who, when and what." },
    ],
    approach: [
      { title: "Designed around tasks", body: "We watch how staff actually work and design screens for the ten things they do most." },
      { title: "Secure by default", body: "Server-side authorisation on every action, not just hidden buttons." },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS"],
    faqs: [
      { q: "Can you add an admin panel to our existing site?", a: "Usually, yes. We connect to your existing database or API and build the panel alongside it." },
    ],
    related: ["client-portal-development", "internal-business-systems", "custom-saas-development"],
  },
  {
    slug: "client-portal-development",
    group: "software",
    name: "Client Portals",
    metaTitle: "Client Portal Development",
    metaDescription:
      "Secure client portals where customers see project status, files, invoices and messages, with permissions enforced in the database, not just the UI.",
    h1: "Client portals that cut down status-update emails",
    lede:
      "When clients can see progress, files and invoices themselves, your team answers fewer of the same questions. We build portals for clients, partners, staff and contractors, each seeing exactly their own work and nothing else.",
    signals: [
      "A large share of your inbox is clients asking for updates.",
      "Files are exchanged over email and WhatsApp and get lost.",
      "Contractors or partners need access to some data but not all of it.",
    ],
    deliverables: [
      { title: "Project tracking", body: "Status, milestones and deadlines visible to the client in real time." },
      { title: "Files and submissions", body: "Secure upload and download with versioning, tied to the right project." },
      { title: "Invoices and payments", body: "Clients see what they owe and what they've paid, and never your internal costs." },
      { title: "Messaging and notifications", body: "Project-scoped messages with email or WhatsApp notifications." },
      { title: "Multi-portal systems", body: "Separate client, staff and contractor portals on one data model with strict visibility rules." },
    ],
    approach: [
      { title: "Visibility rules written first", body: "We define exactly which fields each audience can see, then enforce those rules in the database." },
      { title: "We run our own", body: "TRD runs its own client and team portals. The patterns we sell are the ones we use every day." },
    ],
    stack: ["Next.js", "Supabase", "PostgreSQL", "Google Apps Script", "Tailwind CSS"],
    faqs: [
      { q: "Can clients log in without a password?", a: "Yes. Magic-link or one-time-code sign-in is often the best fit for clients who log in occasionally." },
    ],
    related: ["admin-panel-development", "internal-business-systems", "google-apps-script-development"],
  },
  {
    slug: "custom-software-development",
    group: "software",
    name: "Custom Software",
    metaTitle: "Custom Software Development for Business",
    metaDescription:
      "Custom software for problems off-the-shelf tools don't fit: web applications, desktop tools, data pipelines and automation, with full source handover.",
    h1: "Custom software for the problems packaged tools don't solve",
    lede:
      "Some requirements don't fit a category. A data pipeline, a desktop tool for an offline workshop, a scraper that feeds your CRM. We specify the problem in writing, agree on what done means, and build it.",
    signals: [
      "You've looked for a product and none of them do the one thing you need.",
      "A manual process is costing more each month than building a tool would.",
    ],
    deliverables: [
      { title: "Web applications", body: "Browser-based tools for internal teams or customers." },
      { title: "Desktop applications", body: "Cross-platform desktop software when work happens offline or needs local hardware." },
      { title: "Data pipelines", body: "Collection, cleaning and enrichment of data from files, websites and APIs." },
    ],
    approach: [
      { title: "Written scope", body: "Fixed deliverables, timeline and price, approved before any code is written." },
      { title: "Full handover", body: "Source code, documentation and deployment instructions, in your repositories." },
    ],
    stack: ["TypeScript", "Node.js", "Python", ".NET", "PostgreSQL"],
    faqs: [],
    related: ["web-application-development", "internal-business-systems", "technical-consulting"],
  },

  // ── WEB ────────────────────────────────────────────────────────────────────
  {
    slug: "website-development",
    group: "web",
    name: "Company Websites",
    metaTitle: "Company Website Development",
    metaDescription:
      "Company websites built in code for speed and search: SEO-ready structure, structured data, redirect planning and an admin panel your team can edit.",
    h1: "Company websites built for speed and search, and edited by your team",
    lede:
      "A website that looks good but loads slowly or can't be found is a liability. We build in code, not page builders, with structured data, clean markup and Core Web Vitals treated as requirements. You get an admin panel to manage content without us.",
    signals: [
      "Your current site is slow, hard to update, or built on a theme nobody maintains.",
      "You rank for nothing that brings in business.",
      "Every content change needs a developer.",
    ],
    deliverables: [
      { title: "Information architecture", body: "Sitemap, page purposes and internal linking planned around what your buyers search for." },
      { title: "Design and build", body: "Custom design in your brand, built with Next.js and server rendering for speed." },
      { title: "Technical SEO", body: "Semantic HTML, metadata, schema markup, sitemaps, redirects from old URLs and performance budgets." },
      { title: "CMS and admin", body: "Edit pages, case studies, blog posts, media and SEO fields from a secure admin." },
      { title: "Lead capture", body: "Forms that store enquiries in your own database and notify the right person." },
    ],
    approach: [
      { title: "SEO in the architecture", body: "URL structure, headings and schema are decided with the sitemap, not patched in after launch." },
      { title: "Redirects planned to protect rankings", body: "Every old URL is mapped to a new one with permanent redirects." },
      { title: "Performance budgets", body: "Minimal JavaScript, optimised images and self-hosted fonts, measured before launch." },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Vercel"],
    faqs: [
      { q: "Do you use WordPress or page builders?", a: "Not by default. We build in code for speed and control, with a custom admin for content. If WordPress is a firm requirement for your team, we'll discuss it." },
      { q: "Will we be able to edit the site ourselves?", a: "Yes. Pages, case studies, portfolio items, blog posts, FAQs, media and SEO fields are all editable from the admin." },
    ],
    related: ["ecommerce-development", "web-application-development", "admin-panel-development"],
  },
  {
    slug: "ecommerce-development",
    group: "web",
    name: "E-commerce",
    metaTitle: "Custom E-commerce Development",
    metaDescription:
      "Custom e-commerce stores with product catalogues, checkout, payments, order management and stock sync to your spreadsheets or accounting software.",
    h1: "E-commerce stores built around your catalogue and your operations",
    lede:
      "The storefront is half the job. The other half is what happens after checkout: stock, fulfilment, returns, invoices and customer messages. We build both, so orders flow into operations without manual re-entry.",
    signals: [
      "Platform fees and app subscriptions keep growing.",
      "Your catalogue or pricing rules don't fit a standard store.",
      "Orders are re-typed into another system after they arrive.",
    ],
    deliverables: [
      { title: "Storefront", body: "Fast product listing, search, filtering and product pages designed for your range." },
      { title: "Checkout and payments", body: "Card, wallet and local payment methods, plus cash-on-delivery where relevant." },
      { title: "Order management", body: "Admin for orders, fulfilment status, returns and customer communication." },
      { title: "Inventory", body: "Stock tracking across variants and locations with low-stock alerts." },
    ],
    approach: [
      { title: "Settings-driven", body: "Shipping rules, payment methods and storefront content are configured from the admin, not hard-coded." },
      { title: "Search-ready", body: "Product schema, clean URLs and fast pages so products can rank." },
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Stripe", "Google Apps Script", "Tailwind CSS"],
    faqs: [
      { q: "Shopify or custom?", a: "Shopify is a good choice for standard catalogues. Custom makes sense when your pricing, catalogue or operations don't fit, or when platform fees outweigh build cost." },
    ],
    related: ["website-development", "internal-business-systems", "api-integration"],
  },
  {
    slug: "web-application-development",
    group: "web",
    name: "Web Applications",
    metaTitle: "Web Application Development",
    metaDescription:
      "Custom web application development with Next.js, TypeScript and PostgreSQL: secure sign-in, role-based access, dashboards and integrations.",
    h1: "Web applications with a real database behind them",
    lede:
      "When a spreadsheet can no longer hold the rules, the data or the number of people using it, the next step is a web application: a proper database, proper permissions and an interface designed for the job.",
    signals: [
      "Your spreadsheet has more rules than data.",
      "Many people edit the same data at the same time and conflicts are common.",
      "You need customers or partners to use the system, not just staff.",
    ],
    deliverables: [
      { title: "Data model and backend", body: "PostgreSQL schema, constraints and row-level security designed around your records." },
      { title: "Application interface", body: "Responsive screens for each role, built for speed on real data volumes." },
      { title: "Integrations", body: "Email, payments, messaging, storage and third-party APIs." },
      { title: "Deployment", body: "Hosting, environments, backups and monitoring configured and documented." },
    ],
    approach: [
      { title: "Data model first", body: "Get the tables and relationships right and most of the application follows." },
      { title: "Migrate, don't restart", body: "Existing spreadsheet data is imported and reconciled, so you launch with your history intact." },
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Vercel", "Tailwind CSS"],
    faqs: [],
    related: ["custom-saas-development", "internal-business-systems", "admin-panel-development"],
  },
  {
    slug: "mobile-app-development",
    group: "web",
    name: "Mobile Applications",
    metaTitle: "Mobile App Development for Business",
    metaDescription:
      "Mobile apps for iOS and Android, or mobile-first web apps, sharing one backend with your website and admin panel, published under your accounts.",
    h1: "Mobile apps connected to the systems you already run",
    lede:
      "Most business apps are a window onto a system: orders, jobs, bookings or accounts. We build the app and the backend together, so mobile, web and admin work from the same data and the same rules.",
    signals: [
      "Field staff need to update records away from a desk.",
      "Customers expect to book, order or track from their phone.",
    ],
    deliverables: [
      { title: "Cross-platform apps", body: "One codebase for iOS and Android where native features aren't the core requirement." },
      { title: "Shared backend", body: "The same database, auth and APIs as your web platform and admin." },
      { title: "Offline-aware flows", body: "Capture work without signal and sync when back online." },
    ],
    approach: [
      { title: "Web first when it's enough", body: "A mobile-optimised web app is sometimes all you need. We'll tell you when an app store release is worth it." },
    ],
    stack: ["React Native", "Expo", "TypeScript", "Supabase", "PostgreSQL"],
    faqs: [],
    related: ["web-application-development", "custom-saas-development", "api-integration"],
  },

  // ── AI & INTEGRATIONS ──────────────────────────────────────────────────────
  {
    slug: "ai-automation",
    group: "ai",
    name: "AI Automation",
    metaTitle: "AI Automation Services & AI Agents",
    metaDescription:
      "AI automation for real workflows: document extraction, classification, chat and voice agents, with human review for low-confidence results.",
    h1: "AI automation where it is reliable, with checks where it isn't",
    lede:
      "Language models are good at reading messy input, classifying it and drafting a first response. They are not good at being the only safeguard on money or commitments. We design AI features with that line drawn clearly, so they can save time without adding new risk.",
    signals: [
      "Your team reads and re-types information from emails, PDFs or forms.",
      "Enquiries need sorting and routing before anyone can act on them.",
      "You receive calls or messages that follow the same few patterns.",
    ],
    deliverables: [
      { title: "Document and email extraction", body: "Pull structured data from invoices, forms, CVs or emails into your systems, with confidence checks." },
      { title: "Classification and routing", body: "Tag, prioritise and route enquiries or tickets to the right person or workflow." },
      { title: "Chat and voice agents", body: "Assistants that answer routine questions and take structured requests over chat, WhatsApp or phone, handing off to humans cleanly." },
      { title: "Drafting assistants", body: "First drafts of replies, summaries and reports that staff review before sending." },
    ],
    approach: [
      { title: "Human in the loop", body: "Low-confidence results and anything involving money or commitments go to a person for review." },
      { title: "Measured, not assumed", body: "We test against real samples of your data before rollout and show you the error cases." },
      { title: "Your data, your keys", body: "Model provider accounts are in your name, with data-retention settings chosen deliberately." },
    ],
    stack: ["OpenAI API", "Anthropic API", "n8n", "Node.js", "Python", "Supabase", "Twilio"],
    faqs: [
      { q: "Will AI replace our staff?", a: "That's not how we design these systems. The aim is to remove repetitive reading, sorting and typing so your team spends its time on decisions and customers." },
    ],
    related: ["api-integration", "business-process-automation", "technical-consulting"],
  },
  {
    slug: "api-integration",
    group: "ai",
    name: "API Integrations",
    metaTitle: "API Integration Services",
    metaDescription:
      "API integrations that connect your CRM, payments, spreadsheets and apps with webhooks, retries, de-duplication and alerts when something fails.",
    h1: "API integrations so your tools share one version of the truth",
    lede:
      "When the same customer exists in four tools with four different spellings, something is missing: an integration that keeps them in step. We connect systems with webhooks and scheduled syncs that handle retries, duplicates and failures properly.",
    signals: [
      "Data is exported from one tool and imported into another by hand.",
      "Systems disagree about the same customer or order.",
      "A vendor has an API but nobody has connected it.",
    ],
    deliverables: [
      { title: "Two-way sync", body: "Keep records aligned between CRM, spreadsheets, databases and SaaS tools." },
      { title: "Webhooks", body: "Receive and act on events from payment, form and messaging providers, idempotently." },
      { title: "Custom APIs", body: "Expose your own data to partners, apps or other systems with authentication and rate limits." },
      { title: "Payment integrations", body: "Stripe and other providers wired to orders, invoices and access rights." },
    ],
    approach: [
      { title: "Idempotent by design", body: "Every event can be received twice without creating a duplicate." },
      { title: "Observable", body: "Sync logs and alerts so you know when a provider changes something or goes down." },
    ],
    stack: ["REST", "Webhooks", "Node.js", "Google Apps Script", "n8n", "Stripe", "Supabase"],
    faqs: [],
    related: ["business-process-automation", "ai-automation", "google-sheets-automation"],
  },

  // ── CONSULTING ─────────────────────────────────────────────────────────────
  {
    slug: "technical-consulting",
    group: "consulting",
    name: "Technical Consulting",
    metaTitle: "Technical Consulting & Automation Planning",
    metaDescription:
      "Process mapping, system audits and automation planning: a written roadmap with priorities, effort and running costs before you commit a budget.",
    h1: "Technical consulting before you commit budget",
    lede:
      "Sometimes the right first step is not a build but a clear plan: what to automate, in what order, with which tools, and what it will cost to run. You get it in writing, and you are free to build it with anyone.",
    signals: [
      "You know things are inefficient but not where to start.",
      "You've been quoted very different prices and approaches for the same idea.",
      "You inherited a system nobody can explain.",
    ],
    deliverables: [
      { title: "Process mapping", body: "A documented map of how work moves through your business today, with the bottlenecks marked." },
      { title: "System and spreadsheet audit", body: "A review of existing scripts, sheets and tools: what's fragile, what's duplicated, what's at risk." },
      { title: "Automation roadmap", body: "A prioritised plan with estimated effort, running costs and expected time saved per item." },
      { title: "Build-vs-buy advice", body: "An honest recommendation, including when an existing product is the better choice." },
    ],
    approach: [
      { title: "Written deliverable", body: "Every engagement ends in a document you keep, not just a call." },
    ],
    stack: [],
    faqs: [],
    related: ["business-process-automation", "internal-business-systems", "custom-software-development"],
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
export const servicesInGroup = (key: ServiceGroupKey) => services.filter((s) => s.group === key);
export const groupByKey = (key: ServiceGroupKey) => serviceGroups.find((g) => g.key === key)!;

/** Options for contact-form "what do you need" select. */
export const serviceInterestOptions = [
  ...serviceGroups.flatMap((g) => servicesInGroup(g.key).map((s) => s.name)),
  "Research guidance & tutoring",
  "Something else",
];
