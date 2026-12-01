/**
 * Additional FAQs per service page (shown after the ones in services.ts, and
 * before any added in Admin → FAQs). Every answer describes how TRD actually
 * works; nothing here promises figures or results.
 */
export const serviceFaqs: Record<string, Array<{ q: string; a: string }>> = {
  "google-sheets-automation": [
    { q: "How much time can automation save us?", a: "It depends on how often the task runs and how long it takes by hand. During the study stage we list each manual step with its frequency, so you can see the time involved before you approve anything. We don't quote savings we haven't measured." },
    { q: "Will the automation still work if my team adds rows or columns?", a: "Yes, if it's designed for it. We read data by header name rather than fixed column letters, validate inputs, and protect the ranges that scripts depend on, so normal day-to-day edits don't break anything." },
    { q: "Is our data safe while you work on it?", a: "We work inside your Google account with the access you grant, request only the permissions each script needs, and you can revoke our access at any time. We're happy to work on a copy of the sheet first if you prefer." },
    { q: "Can you connect Google Sheets to our other tools?", a: "Yes. Common examples are Stripe, Shopify, HubSpot, WhatsApp, accounting software, Gmail and any service with a REST API. Data can flow in on a schedule, when something happens, or both ways." },
    { q: "Can our team change settings without a developer?", a: "Yes. Recipients, templates, rates, deadlines and similar values live in a settings tab, so your team can adjust them without touching code." },
  ],
  "google-apps-script-development": [
    { q: "Do you write Apps Script in TypeScript?", a: "For larger projects, yes: we develop locally with clasp and TypeScript, keep the code in version control, and deploy to Apps Script. Small scripts can be written directly in the editor if that suits your team better." },
    { q: "Can you build an Apps Script web app with logins?", a: "Yes. Apps Script web apps can use Google sign-in and check roles from a sheet or database, so different users see different screens and data." },
    { q: "Our script keeps timing out. Can you fix it?", a: "Usually. Timeouts are most often caused by reading and writing one cell at a time or processing everything in one run. Batching, caching and splitting long jobs into resumable steps normally solves it." },
    { q: "Will you document what the script does?", a: "Yes. You get commented code plus a written guide to every trigger, setting and scheduled job, and what to do if one fails." },
  ],
  "dashboard-development": [
    { q: "Which tool will the dashboard be built in?", a: "Google Sheets or Looker Studio when your data and team already live in Google Workspace; a custom web dashboard when you need logins, per-client views, speed on large data or a branded experience. We recommend one based on who will use it." },
    { q: "Can different people see different data?", a: "Yes. In a custom dashboard, permissions are enforced by the database, so a manager, a salesperson and a client each see only their own figures." },
    { q: "How often will the numbers update?", a: "Anything from live to a scheduled refresh (hourly, daily). We choose based on where the data comes from and how fresh it needs to be, and show the last-updated time on the dashboard." },
    { q: "Can reports be emailed automatically?", a: "Yes. Dashboards can generate PDF or email summaries on a schedule, sent to the right people with the right filters applied." },
  ],
  "business-process-automation": [
    { q: "Which processes are worth automating first?", a: "The ones that repeat often, follow clear rules and cause problems when they're late: intake, reminders, status updates, invoicing and reporting are the usual candidates. We rank them with you before quoting." },
    { q: "Can you automate WhatsApp messages?", a: "Yes, through the official WhatsApp Business Platform: confirmations, reminders and status updates sent from templates you approve. We don't use unofficial tools that risk your number being banned." },
    { q: "Will staff still be in control?", a: "Yes. Approvals and judgement calls stay with people. Every automated step is logged and can be paused, retried or handled manually." },
    { q: "Do we need to replace our current software?", a: "Usually not. Most automation connects the tools you already use. We only suggest replacing something if it's the bottleneck and explain why." },
  ],
  "custom-saas-development": [
    { q: "Can you build our MVP quickly and improve it later?", a: "Yes, and we build it so it can grow: the data model, permissions and billing are designed properly from the start so later features don't require a rewrite." },
    { q: "How do you keep customers' data separate?", a: "Each record belongs to a tenant, and separation is enforced by row-level security in the database, not only in the interface. We test that one customer can't read another's data." },
    { q: "Can you handle subscriptions and payments?", a: "Yes. We integrate Stripe for plans, trials, upgrades, invoices and failed-payment handling, with webhooks processed safely so no payment is counted twice." },
    { q: "What happens after launch?", a: "We can continue with ongoing development and support, or hand everything to your own team with documentation. Either way the code, hosting and accounts are yours." },
  ],
  "internal-business-systems": [
    { q: "Can you move our data out of spreadsheets?", a: "Yes. We clean and de-duplicate the existing data, import it, and give you a reconciliation report so you can confirm nothing was lost before the old sheet is retired." },
    { q: "Can the system work on mobile?", a: "Yes. Screens are built responsive, so staff can use the system on phones and tablets as well as desktops." },
    { q: "Can staff have different permissions?", a: "Yes. Roles such as owner, manager, staff or contractor each get their own access, enforced in the database, with an audit trail of changes." },
    { q: "Can it send invoices, reminders and notifications?", a: "Yes. Invoices, reminders, status updates and alerts by email or WhatsApp are typical parts of these systems." },
  ],
  "admin-panel-development": [
    { q: "What can we manage from the admin panel?", a: "Whatever the system needs: content, products, orders, users, bookings, leads, media and SEO fields are common. We design it around the tasks your team does most." },
    { q: "Is the admin panel secure?", a: "Access requires sign-in, every action is checked on the server against the user's role, and the database enforces the same rules again. Changes are recorded in an audit log." },
    { q: "Can we export data?", a: "Yes. CSV exports and filtered views are standard, and reports can be added where needed." },
    { q: "Will non-technical staff be able to use it?", a: "That's the aim. Forms use plain labels, validation explains problems in words, and we walk your team through it at handover." },
  ],
  "client-portal-development": [
    { q: "What can clients do in a portal?", a: "Typically: see project status and deadlines, upload and download files, view invoices and payment status, and send messages to your team. The exact features are agreed in the scope." },
    { q: "Will clients see our internal information?", a: "No. We define exactly which fields each audience can see (clients, staff, contractors) and enforce it in the database, so internal costs, notes and other clients' data stay private." },
    { q: "Can the portal carry our branding?", a: "Yes. Your logo, colours and domain (for example portal.yourcompany.com) can be used." },
    { q: "Do you have experience running portals?", a: "Yes. TRD's own operations run on client, team and admin portals we built ourselves, which is where most of our portal patterns come from." },
  ],
  "custom-software-development": [
    { q: "Can you build a desktop application?", a: "Yes, when the work needs to run offline or talk to local hardware. For most business tools a web application is simpler to deploy and maintain, and we'll recommend that when it fits." },
    { q: "Can you collect data from websites or files automatically?", a: "Yes, from files, APIs and permitted web sources, with cleaning and de-duplication. We only collect data you're entitled to use." },
    { q: "How do you price custom work?", a: "After a short study we send a written scope with fixed deliverables, timeline and price. Nothing is charged before you approve it." },
    { q: "Will we get the source code?", a: "Yes. Source code, documentation and deployment instructions are handed over in your repositories when the project is paid." },
  ],
  "website-development": [
    { q: "How long does a company website take?", a: "Most company websites take two to four weeks from approved scope to launch, depending on the number of pages and how quickly content is ready. Your scope states the timeline." },
    { q: "Do you write the content?", a: "We can structure pages and write or refine copy based on what you tell us about your business. You review and approve all content before launch." },
    { q: "Will the website be mobile-friendly and fast?", a: "Yes. Every page is built responsive and tested on phones, with performance and accessibility checked before launch." },
    { q: "Do you handle hosting and domains?", a: "We set up hosting (typically Vercel) and connect your domain, in your name. We tell you the expected running costs before you approve the build." },
    { q: "Will the site be set up for Google?", a: "Yes. Page titles, descriptions, headings, structured data, sitemap, redirects from your old site and Search Console setup are part of the build." },
  ],
  "ecommerce-development": [
    { q: "Which payment methods can the store accept?", a: "Card payments through providers such as Stripe, plus local options like bank transfer or cash on delivery where they make sense for your market." },
    { q: "Can we manage products ourselves?", a: "Yes. Products, variants, prices, stock, shipping rules and orders are managed from the admin panel." },
    { q: "Can the store connect to our inventory or accounting?", a: "Yes. Orders and stock can sync with spreadsheets, inventory systems or accounting software so nothing is typed twice." },
    { q: "Will product pages rank on Google?", a: "They're built for it: clean URLs, fast pages, product structured data and unique titles and descriptions per product." },
  ],
  "web-application-development": [
    { q: "What's the difference between a website and a web application?", a: "A website mainly publishes information and collects enquiries. A web application lets signed-in users create and change data, such as orders, bookings, projects or accounts." },
    { q: "Which technology do you use?", a: "Usually Next.js and TypeScript with a PostgreSQL database (often through Supabase), hosted on Vercel. It's widely used, well documented and easy for other developers to maintain." },
    { q: "Can it grow as we add users?", a: "Yes. The database, hosting and permissions are set up to handle growth, and we explain the running costs at each stage." },
    { q: "Can you work from our existing spreadsheet or prototype?", a: "Yes. An existing sheet or prototype is often the best specification: it shows the real data and rules the application needs." },
  ],
  "mobile-app-development": [
    { q: "Do we need a native app or will a web app do?", a: "If users mainly need access on the go, a mobile-friendly web app is often enough and cheaper to maintain. A store app makes sense for offline use, push notifications or device features. We'll recommend honestly." },
    { q: "Can the app share data with our website and admin?", a: "Yes. The app, website and admin panel use the same backend, so everyone works from the same data." },
    { q: "Do you publish to the App Store and Google Play?", a: "Yes. We prepare the store listings and builds and publish them under your developer accounts." },
  ],
  "ai-automation": [
    { q: "Is our data used to train AI models?", a: "We use providers and settings where your data is not used for training, and set up the accounts in your name so you control retention and access." },
    { q: "How accurate is AI extraction?", a: "It depends on your documents. We test on real samples before rollout, show you the errors, and route low-confidence results to a person for review." },
    { q: "Can an AI agent answer customers on WhatsApp or the phone?", a: "Yes, for routine questions and structured requests, with a clear handover to a human for anything else. We define what it may and may not answer before it goes live." },
    { q: "What does AI automation cost to run?", a: "Model usage is billed by the provider per request. We estimate the monthly cost from your volumes before building, and you pay the provider directly." },
  ],
  "api-integration": [
    { q: "What if a tool doesn't have an API?", a: "We look for alternatives: webhooks, exports, email parsing or official connectors. If none is reliable, we'll tell you rather than build something fragile." },
    { q: "What happens if one of the connected services goes down?", a: "Integrations retry failed calls, queue events and alert a named person when something needs attention. No data is silently dropped." },
    { q: "Can you build an API for our own system?", a: "Yes, with authentication, rate limits and documentation so partners or apps can connect safely." },
    { q: "Will duplicate records be created?", a: "No. Each event is processed once, even if a provider sends it twice, and records are matched on stable IDs." },
  ],
  "technical-consulting": [
    { q: "What do we receive from a consulting engagement?", a: "A written document you keep: the process map, findings, recommendations, priorities, estimated effort and running costs." },
    { q: "Do we have to hire TRD to build what you recommend?", a: "No. The roadmap is yours to use with any team. If we think an existing product is the better choice, we'll say so." },
    { q: "Can you review a system someone else built?", a: "Yes. We audit scripts, spreadsheets, databases and code, and explain in plain language what's fragile, what's at risk and what to fix first." },
    { q: "How long does consulting take?", a: "Most engagements take a few days to two weeks, depending on how many processes and systems are involved." },
  ],
};

/** Questions that apply to every service, shown last. */
export const commonServiceFaqs: Array<{ q: string; a: string }> = [
  { q: "How is the price decided?", a: "After a short study of your process we send a written scope with fixed deliverables, timeline and price. Nothing is charged before you approve it; payment is typically 50% to start and 50% on delivery." },
  { q: "Who owns the work when it's finished?", a: "You do. Code, accounts and documentation are handed over in your name once the project is paid." },
];
