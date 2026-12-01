# The Research Desk — Strategic Redesign

Repositioning theresearchdesks.com from "assignment help that also does tech" to "an automation and software company that also offers research support". This document covers the audit, strategy, information architecture, design system, SEO architecture, admin/CMS architecture and database schema behind the implementation in this repository.

Status: implemented, built and tested locally (see §11). Items that need a decision from TRD before launch are collected in §12.

---

## 1. Audit

### 1.1 The current site (theresearchdesks.com, September 2026)

**Positioning.** The title tag reads "Best Thesis, Assignment Help, Website Development & Automation Since 2021". The hero ("We Handle It.") leads with thesis writing, assignments and presentations, then lists automation. The "What we deliver" section presents "Two pillars", with the academic pillar first. The testimonials are six academic and two technical. Every signal tells a first-time visitor that TRD is an academic writing service with a tech sideline, the opposite of the intended hierarchy.

**Trust signals that cannot be verified.** These were removed outright:

| Current claim | Problem |
|---|---|
| 10,482 projects delivered | Unverifiable, suspiciously precise |
| 2,184 recurring clients | Unverifiable |
| 99.4% accuracy rate / "99% accuracy guaranteed" | Undefined metric |
| 42 countries served | Conflicts with the site's own list of 5–6 regions |
| Eight named testimonials with cities | Cannot be verified; several read as templated |
| "100% human-written", "Turnitin clean" | Academic-integrity liability; not appropriate on a systems company's homepage |
| "Designed as a luxury research intelligence platform" | Meaningless descriptor |

Kept, because they are true and checkable: operating since 2021; clients in the UK, USA, Australia, UAE, Canada and Europe; payment terms (50% upfront / 50% on delivery; bank transfer, Wise, Remitly); source code and documentation handed over; automations run inside the client's own Google account with minimal OAuth scopes.

**Information architecture.** Navigation had seven items with two dropdowns ("Academic Help" first). Tech services lived under a generic "Tech Solutions" page. The sitemap held 26 pages, ten of them thin academic sub-pages (SPSS, NVivo, methodology, etc.) and seven tech pages. There were no case studies, no portfolio and no about page, which is the single biggest trust gap for a software buyer.

**Conversion paths.** The primary CTA ("Start a Project") opened WhatsApp directly, which works for students but is a poor first step for a business buyer who wants to send a brief, share files or loop in colleagues. The homepage form asked for service type from a list that mixed "Thesis & Dissertations" with "Custom Software & SaaS". The contact page form used a different service list (Workflow Automation, Custom Scripting, API & Webhooks…) than the homepage form.

**Copy.** Strong in places (the Sheets automation and SaaS pages contain real expertise: "Architecture decisions made in week one are expensive to undo in year two"). Elsewhere generic: "You name it, we do it", "Any stack. Any scale. Any deadline. We don't say no", "Two pillars of excellence".

**SEO.** Meta description mixed "thesis" and "SaaS" in one sentence, diluting both. No Organization, Service, FAQ or Breadcrumb schema beyond defaults. Blog has four posts, two academic. The tech service pages are the strongest SEO assets and are preserved (same slugs under `/services/`).

**What works and is preserved:** the brand (navy, gold, TRD wordmark), the WhatsApp channel, the client/writer portals, the referral programme, the four blog URLs, every ranking URL (301-mapped), and the strongest service copy (rewritten and extended, not discarded).

### 1.2 What rameezscripts.com does well (and what we did not copy)

Reviewed for positioning, not visuals. Why it reads as more trustworthy than a typical agency:

1. **One job, stated plainly.** "Turn Your Spreadsheets Into a Real Business System." The buyer knows in five words whether they are in the right place.
2. **The process is the product.** Five named stages with the artifact each produces (written scope, fixed deliverables, price, "nothing is charged until you approve"). Uncertainty, not price, is what stops a small business from buying software.
3. **A named person.** A founder face and name replace a faceless "team".
4. **Specific over superlative.** Deliverables are concrete ("inventory with low-stock alerts", "role-based logins for 6 staff").

Not copied: the badge-and-counter hero (YouTube subscribers, "400+ projects", ratings), floating cards around the hero, the busy utility bar, the WhatsApp-community and "buy me a coffee" CTAs. They work for a creator audience but read as noise to a B2B buyer, and TRD has no verified equivalents to show.

TRD's own version of the same principles: a single sentence of positioning, a five-stage process with a named output per stage, the founder named on About, and specificity in every service page. TRD has something rameezscripts does not claim: it runs its own operations (client portal, writer portal, reminders, invoicing) on systems it built. That story anchors the About page and the "We run on our own systems" principle.

---

## 2. UX strategy

### 2.1 Audiences, in priority order

| Segment | Situation | What they need to see | Primary path |
|---|---|---|---|
| Owner-operators (5–50 staff) | Running on Sheets, WhatsApp, email and memory | That we understand their mess, a fixed-scope process, ownership of the result | Home → service page → Contact |
| Operations / finance managers | Own a painful process, need to justify spend | Specific deliverables, security posture, case studies | Service page → Case study → Contact |
| Founders | Need an MVP or SaaS built properly | Architecture thinking, timelines, stack | SaaS page → Case studies → Contact |
| Agencies | Clients asking for automation they can't deliver | White-label delivery terms | Partner → application form |
| Students / researchers (secondary) | Need research, analysis or editing support | Clear scope, confidentiality, WhatsApp | Academic → WhatsApp |

### 2.2 Principles

1. **Say what we build before anything else.** H1 on the homepage: "We build the systems your business runs on."
2. **Trust through substance.** Process with named artifacts, commitments we can be held to, real case studies and screenshots, architecture explanations. No counters, no ratings, no testimonials until they can be attributed with permission.
3. **Empty is honest.** CMS-driven sections (case studies, showcase, blog) hide themselves or show an honest "in preparation" message when empty. No placeholder projects.
4. **Diagnose, then prescribe.** Every service page opens with "You're likely in the right place if…" (symptoms the buyer recognises) before listing deliverables.
5. **One conversion model.** Primary CTA everywhere: "Scope a project" → `/contact`. Secondary: WhatsApp. The form asks for the problem in the visitor's words, with service, budget and timeline optional.
6. **Academic is visible, not prominent.** One band on the homepage, a footer link, `/academic`. Its copy frames the work as guidance and analysis, with an integrity note.

### 2.3 Voice

Plain, specific, calm. Short declaratives. Numbers only when true. No "transform", "unlock", "leverage", "cutting-edge", "world-class", "seamless". Each sentence should survive the question "so what?". Headlines state a position ("Automation that survives contact with a real business"); ledes explain the mechanism.

---

## 3. Information architecture

```
/                                 Home
/services                         Service architecture (5 groups, 15 services + research)
/services/[slug]                  15 service pages (see §8.2 keyword map)
/automation                       Automation hub (landing page for "business automation")
/web-development                  Web hub (landing page for "web development")
/case-studies                     Case studies index (CMS)
/case-studies/[slug]              Case study (CMS)
/websites                         Website showcase (CMS)
/websites/[slug]                  Website detail (CMS)
/partner                          Partner with us (referral + agency tracks, application form)
/portals                          Client & team portal access (links from Settings)
/about                            Story, facts, standards
/contact                          Project form + direct channels
/academic                         Research & academic support (secondary)
/blog, /blog/[slug]               Insights (CMS)
/privacy                          Privacy notice
/admin-site/*                          CMS (noindex, auth-protected)
```

**Primary navigation:** Services · Automation · Web Development · Case Studies · Websites · About · [Portals] · **Start a project**.
**Footer:** every service, plus Case studies, Websites, About, Partner, Portals, Research & academic, Insights, Contact, Privacy, and the "Built by The Research Desk" mark.

**Service groups** (`src/lib/services.ts`):

| § | Group | Services |
|---|---|---|
| 01 | Automation | Google Sheets Automation · Google Apps Script Development · Dashboards & Reporting · Workflow Automation |
| 02 | Software | SaaS Development · Internal Business Systems (CRM, ops, inventory, POS) · Admin Panels · Client Portals · Custom Software |
| 03 | Web | Company Websites · E-commerce · Web Applications · Mobile Applications |
| 04 | AI & Integrations | AI Automation (agents, extraction, voice/chat) · API Integrations |
| 05 | Consulting | Technical Consulting |
| 06 | Research (secondary) | `/academic` |

**Permanent redirects (308, treated like 301 by search engines)**, in `next.config.ts`: every URL in the old sitemap maps to its closest new page. Tech service slugs are kept verbatim under `/services/` (e.g. `/google-sheets-automation` → `/services/google-sheets-automation`). `/custom-crm-development` → Internal Business Systems; `/ai-calling-agents` → AI Automation; `/earn-with-us` → `/partner`; `/contact-us` → `/contact`; the ten academic pages → anchors on `/academic`. The four blog URLs stay identical at `/blog/[slug]` once re-created in the CMS.

---

## 4. Page-by-page redesign plan

**Home.** Hero (H1, supporting line, "Scope a project" / "See how we work", "Operating since 2021", regions) with a technical drawing of the TRD thesis: scattered inputs → one system → the views people use. Then: §01 The problem (a Today / With a system ledger of six operational failures), §02 Capabilities index (five groups as a table of contents, not an icon grid), §03 Selected work (featured case studies, hidden if none), §04 Showcase (featured websites, hidden if none), §05 Process (five stages, each with its output), §06 Principles (six commitments), §07 Technology by layer, a slim research band, FAQ (with FAQPage schema), closing CTA. Every section is reorderable, hideable and re-wordable in Admin → Page builder.

**Service page (×15).** Breadcrumbs, H1 targeting the primary keyword, lede, CTA pre-filling the contact form's service. §01 Is this you? (symptoms). §02 What we build (numbered deliverables). §03 How we build it (approach, on navy) + typical stack. §04 Related case studies (CMS, by `service_slugs`). §05 FAQ (code + CMS scope `service:<slug>`). Often combined with (internal links). CTA. Service + FAQPage + BreadcrumbList schema.

**Hubs (/automation, /web-development).** Point of view (four theses), the services it covers as cards, a trade-offs table (Apps Script vs no-code vs custom; page builder vs custom build), related case studies, process, FAQ, CTA. These are the pages that rank for the broad terms and feed the specific service pages.

**Case study.** Spec sheet (client or "Confidential", industry, year, duration, engagement, linked services, live URL, stack), cover, verified metrics row (only if entered), then numbered chapters: Problem, Process, Solution, Architecture (text + diagram), Screenshots (captioned "Fig. n"), Outcome. Sticky contents on desktop. Next case study. CreativeWork schema.

**Website showcase.** A spotlight (featured site in a browser frame with spec list), then an editorial numbered index: hovering or focusing a row drives a pinned preview on desktop; on mobile each row shows its screenshot. Filter by type. Detail pages show desktop + mobile screens, gallery, description, scope and a link to the full case study.

**Partner.** Two tracks: referral partners (cash commission on completed, paid projects; payouts via bank/Wise/Remitly; the existing 7-thesis-referral refund kept for thesis clients) and agency/delivery partners. Application form writes to leads (`form = partner`).

**Portals.** Portal cards from Settings, help links, and a quiet reminder that TRD builds portals like these.

**About.** "We learned to build systems by running on them": the true origin story, a facts spec list (founded, founder, focus, regions, how we work), and four standards ("Things we won't do").

**Contact.** Form (name, email, company, phone, service, budget, timeline, message, consent; honeypot and timing check; rate-limited), direct channels with response expectations, "What happens next" in three steps, FAQ.

**Academic.** Seven areas with anchors (redirect targets for the old pages), integrity note, FAQ, WhatsApp-first CTA.

---

## 5. Component structure

```
src/
├─ app/
│  ├─ layout.tsx                 html/body, fonts, metadataBase
│  ├─ (site)/layout.tsx          Header, Footer, Organization + WebSite JSON-LD, page-view beacon
│  ├─ (site)/…                   public pages (§3)
│  ├─ admin/login, admin/auth/callback
│  ├─ admin/(panel)/layout.tsx   role gate + sidebar
│  ├─ admin/(panel)/…            dashboard, analytics, leads, case-studies, websites, posts,
│  │                             faqs, pages, media, taxonomies, seo, users, settings, account
│  ├─ admin/leads-export         CSV route
│  ├─ api/pv                     cookieless page-view counter
│  ├─ sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg, not-found.tsx
├─ components/
│  ├─ site/
│  │  ├─ Header, NavLink*, MobileNav*, Footer, Logo, CtaBand
│  │  ├─ primitives   JsonLd, Label, SectionHead, Arrow, ArrowLink, SpecList, Tag
│  │  ├─ blocks       Markdown, Breadcrumbs, PageHero, FaqList, ProcessSteps,
│  │  │               CapabilityIndex, CaseStudyRow
│  │  ├─ HubPage      shared layout for /automation and /web-development
│  │  ├─ SystemSchematic (static SVG)
│  │  ├─ WebsiteIndex*, ShowcaseBrowser*, LeadForm*, PageViewBeacon*
│  └─ admin/
│     ├─ ui           PageHeader, Card, Badge, Table, Field/Input/Textarea/Select/Checkbox(Group)
│     ├─ client*      ActionForm, SubmitButton, DeleteButton, InlineAction, SlugInput,
│     │               MarkdownField (server preview), MediaPicker, GalleryEditor,
│     │               RowsEditor, UploadDropzone
│     └─ AdminNav*
├─ lib/
│  ├─ site.ts         company defaults (overridable in Settings), WhatsApp helper, watermark
│  ├─ services.ts     service catalogue (authored copy)
│  ├─ seo.ts          buildMetadata + JSON-LD builders
│  ├─ markdown.ts     marked + sanitize-html, heading shift
│  ├─ leads.ts        lead intake server action (validation, spam, rate limit, email)
│  ├─ cms/            types, cached queries + tags, page-section registry, default FAQs
│  ├─ admin/          guard (roles), form helpers, media actions, option loaders
│  └─ supabase/       public (anon, cookie-less), server (session), service (server-only), browser
└─ proxy.ts           /admin-site session refresh + sign-in redirect
(* = client component)
```

Server Components by default; only interactive leaves are client components. The public site ships no animation library and no UI kit.

---

## 6. Wireframe strategy

**Grid.** 12 columns, 3rem gutters, max width 84rem, 20/32/48px side padding. Every section uses the same split: a 3-column margin rail holding the mono section label (`§ 02 · CAPABILITIES`) above a hairline, and a 9-column content column holding the heading and body. Long lists and tables align to column 4 (`.col-indent`), so the page reads like a technical document with a consistent left edge.

**Surfaces alternate** between the dark base, a slightly lifted tone for indexes and specs, and a technical tone with a drafting grid for process and approach sections. Heroes carry the brand glow; content sits in dark cards.

```
HOME (desktop)
┌───────────────────────────────────────────────────────────────┐
│ TRD │ THE RESEARCH DESK   Services Automation Web …  [Start]  │ dark
├───────────────────────────────────────────────────────────────┤
│ ▪ AUTOMATION · SOFTWARE · WEB SYSTEMS │   FIG. 01            │
│ We build the                          │  [inputs]→[ONE      │ glow +
│ systems your business runs on.        │   SYSTEM]→[outputs] │ grid
│ lede…                                 │                      │
│ [Scope a project →] [See how we work] │  ─── ONE SOURCE ───  │
│ OPERATING SINCE 2021 │ CLIENTS IN …   │                      │
├───────────────────────────────────────────────────────────────┤
│ § 01 THE PROBLEM │ Most businesses don't need more software… │ base
│                  │ #  TODAY              │ WITH A SYSTEM     │
│                  │ 01 re-typed requests  │ — one intake…     │
├───────────────────────────────────────────────────────────────┤
│ § 02 CAPABILITIES│ What we build                             │ tone-2
│ 01 Automation  statement      │ Sheets →  │ Apps Script →    │
│ 02 Software    statement      │ SaaS →    │ Internal →  …    │
├───────────────────────────────────────────────────────────────┤
│ § 03 CASE STUDIES (CMS, hidden if empty)                       │
│ 01 · Industry · Year        │ [cover screenshot]              │
│ Title / summary / stack     │                                 │
├───────────────────────────────────────────────────────────────┤
│ § 04 SHOWCASE (CMS)  01 Name ──────── │ [pinned browser preview]│
│                      02 Name ──────── │                         │
├───────────────────────────────────────────────────────────────┤
│ § 05 PROCESS  Brief │ Study │ Scope │ Build │ Handover  (grid) │
│               output: brief · map · quote · staging · handover │
├───────────────────────────────────────────────────────────────┤
│ § 06 PRINCIPLES (3×2) · § 07 TECHNOLOGY (layer → items)        │
│ research band · § 08 FAQ · CTA card · footer (#070B0F) │
└───────────────────────────────────────────────────────────────┘

SERVICE PAGE
hero (breadcrumbs, group label, H1, lede, CTA) → §01 symptoms list → §02 numbered
deliverables (2-col) → §03 approach (navy, title|body rows) + stack tags → §04 case
studies → §05 FAQ → "often combined with" (3 links) → CTA

CASE STUDY
hero: title + summary │ spec sheet + stack tags → full-width cover → metrics row →
[sticky contents] │ §01 Problem §02 Process §03 Solution §04 Architecture (+diagram)
§05 Screenshots (Fig. 1…) §06 Outcome → next case study → CTA
```

Mobile: single column; the margin rail collapses above the heading; tables become stacked rows; the showcase index shows screenshots inline; the hero drawing moves below the CTAs.

---

## 7. Design system

**Brand source.** The palette and type are taken from the live TRD site (inspected September 2026) and the TRD business card, so the redesign reads as an evolution of the existing brand rather than a new one:

| Source value on theresearchdesks.com | Role in the redesign |
|---|---|
| Background `#0A0F14` | Base surface everywhere (dark theme throughout, admin included) |
| White at 100 / 72 / 48 % for text | Off-white text ramp: `#EDF0F3` / `#B3BAC4` / `#8B94A0` (never pure white for body copy) |
| White at 3–4 % surfaces, 6–12 % borders | Card fill `white/2.5 %`, borders `white/8 %`, hover `white/14 %` |
| Blue `#5B9DFF` (glows, icons, highlights) | Primary accent: links, focus rings, active nav, live data, diagram flows, hover glows |
| Sand `#DCB57F` (quote marks) + the business card's gold rule | Warm accent: section indices, stage outputs, the rule under "TRD", announcement bar |
| White primary CTA with dark text, ~10 px radius | Primary button (off-white on near-black) with a blue focus-glow on hover |
| Geist (display) + Inter (text) | Geist 600–700 for headings, Inter for body, Geist Mono for labels |
| "TRD │ The Research Desk" wordmark | Kept, with the business card's sand rule under the monogram |

**Surfaces** step through subtle tones instead of white blocks: base `#0A0F14`, alternate section `#0D1319`, technical section `#0C1117` with a faint 64 px drafting grid, footer `#070B0F`. Consecutive sections are separated by the original site's centred fading hairline. Heroes carry one restrained radial glow of TRD blue from the top-left and a trace of sand bottom-right.

**Contrast** (WCAG, measured): primary text 16.8:1, secondary 9.8:1, muted 6.3:1 (≥5.3:1 on every surface), blue 7.1:1, sand 10.0:1, button text on off-white 16.8:1. Lighthouse accessibility is 100 on every page tested.

**Type scale.** Display clamp(2.5rem → 4.9rem), h1 2.1 → 3.6rem, h2 1.7 → 2.6rem, h3 1.15 → 1.35rem, all Geist 600 with tight tracking (-0.04 to -0.015em); lede 1.06 → 1.22rem Inter; labels 0.7rem Geist Mono uppercase, +0.14em. Fonts are self-hosted, subset to Latin and trimmed to the weights used (Geist 17 KB, Inter 25 KB, Geist Mono 13 KB), `display: optional` with metric-matched fallbacks.

**Layout.** 12 columns, 3rem gutters, max width 84rem. Each section uses a 3-column margin rail with the mono label (`§ 02 · CAPABILITIES`) above a hairline, and a 9-column content column; lists align to column 4. Radius: 6 px (inputs, tags), 8 px (buttons), 12 px (cards).

**Cards.** Dark cards with subtle elevation: `white/2.5 %` fill, `white/8 %` border, a 1 px inner top highlight and a soft black drop shadow. Interactive cards lift 2 px on hover, brighten their border and show a pointer-following TRD-blue spotlight (one delegated listener, disabled on touch and under reduced motion).

**Motion.** Scroll reveal uses CSS scroll-driven animations (transform only, never opacity, so content is always readable and nothing is hidden from crawlers); hover transitions ≤300 ms; FAQ toggles rotate and turn blue. No animation library, no load animations, and `prefers-reduced-motion` switches all of it off.

**Avoided on purpose:** white or light sections, large glowing gradients, neon, purple AI palettes, heavy glassmorphism (only the sticky header uses a light blur), generic rounded SaaS cards with icon grids, stock imagery.

**Imagery rules (for editors).** Real screenshots only. Desktop covers ≥1600px wide, mobile captures in portrait. Blur client data where needed and say so in the caption. Every image needs alt text describing what it shows; the media library flags missing alt text.

---

## 8. SEO architecture

### 8.1 Approach

Location-neutral. The site never targets "Pakistan" or a city. Targeting comes from the language of the buyer (UK/US spelling tolerant, "business automation", "Apps Script developer"), `areaServed` in schema (UK, US, CA, AU, IE, DE, NL, UAE, KSA, QA), `en` content with `en_GB` Open Graph locale, and absence of local signals that would confine rankings. Each page owns one primary intent; broad terms land on hubs, specific terms on service pages, and hubs link down while service pages link sideways ("Often combined with") and up (breadcrumbs).

### 8.2 Keyword map

| URL | Primary intent | Supporting terms |
|---|---|---|
| `/` | business automation company / custom software development | automation, software, web systems, since 2021 |
| `/automation` | business automation services | workflow automation, automate manual work, Apps Script vs Zapier vs n8n |
| `/web-development` | web development services | website development, web application development, custom vs page builder |
| `/services` | automation and software development services | service architecture |
| `/services/google-sheets-automation` | Google Sheets automation | Sheets dashboards, automated reports, Sheets API integration |
| `/services/google-apps-script-development` | Google Apps Script developer | Apps Script web app, custom functions, Workspace add-ons |
| `/services/dashboard-development` | dashboard development | KPI dashboard, business reporting, Looker Studio |
| `/services/business-process-automation` | business process automation | workflow automation, approvals, reminders, n8n/Make/Zapier |
| `/services/custom-saas-development` | custom SaaS development | MVP development, multi-tenant, Stripe subscriptions |
| `/services/internal-business-systems` | custom internal business software | custom CRM development, inventory system, POS |
| `/services/admin-panel-development` | admin panel development | back-office dashboard, CMS admin, role-based access |
| `/services/client-portal-development` | client portal development | customer portal, partner portal, secure portal |
| `/services/custom-software-development` | custom software development | bespoke software, desktop app, data pipeline |
| `/services/website-development` | website development services | SEO-first website, Next.js website, CMS |
| `/services/ecommerce-development` | custom e-commerce development | storefront, checkout, order management |
| `/services/web-application-development` | web application development | Next.js PostgreSQL app, database-backed app |
| `/services/mobile-app-development` | mobile app development | iOS Android business app |
| `/services/ai-automation` | AI automation services | AI agents, document extraction, AI voice agent |
| `/services/api-integration` | API integration services | webhooks, CRM integration, payment integration |
| `/services/technical-consulting` | technical consulting | process mapping, automation roadmap, system audit |
| `/academic` | research consulting | SPSS/NVivo analysis, methodology, literature review, editing |

### 8.3 Metadata system

`buildMetadata()` (`src/lib/seo.ts`) is the single source for every page: title (with ` | The Research Desk` template), description, canonical, robots, Open Graph (1200×630) and Twitter card. Admin → SEO can override title, description, canonical, share image and noindex for any path without a deploy; noindexed paths are removed from the sitemap automatically. CMS items carry their own `seo_title`/`seo_description`/share image with sensible fallbacks (summary, cover). A generated default OG image lives at `/opengraph-image`.

### 8.4 Structured data

| Page type | Schema |
|---|---|
| All public pages | `Organization` + `ProfessionalService` (founder, founding date, areaServed, knowsAbout, contactPoint, sameAs from Settings), `WebSite` |
| Home, Contact, Partner, Academic, services, hubs | `FAQPage` (from the visible FAQ) |
| Services and hubs | `Service` with `OfferCatalog` of deliverables, `provider` → Organization |
| Every inner page | `BreadcrumbList` (matches the visible breadcrumb) |
| Services index, case studies, websites | `ItemList` |
| Case study / website | `CreativeWork` (creator, keywords = stack, dateCreated, sameAs = live URL) |
| Blog post | `BlogPosting` |
| About | `AboutPage` |

All JSON-LD is escaped against `</script>` injection from CMS text.

### 8.5 Semantics and technical

One `h1` per page; section headings are `h2`, items `h3`; CMS markdown headings are shifted down a level so authors can't create a second `h1`. Landmarks (`header`, `nav` with labels, `main#main`, `footer`), skip link, breadcrumbs as `nav > ol`, FAQ with native `details/summary`, tables with captions. `sitemap.xml` (static + services + published CMS items, respecting noindex), `robots.txt` (disallows `/admin-site` and `/api`), canonical on every page, `X-Robots-Tag: noindex` on `/admin-site`, 301s for all legacy URLs, security headers (HSTS, nosniff, frame, referrer, permissions).

### 8.6 Content plan (blog)

Recreate the four existing posts at their original slugs, then publish around the service keyword map, e.g.: "Google Apps Script quotas: designing automations that don't time out"; "When to move from Google Sheets to a database"; "Building a client portal on Apps Script vs Next.js"; "What a fixed-scope software quote should contain"; "Row-level security explained for business owners"; "Automating invoices from Google Sheets"; "Choosing between Zapier, Make and n8n" (existing). Each post links to its service page; each service page earns links from 2–3 posts.

### 8.7 Performance

Measured locally with Lighthouse (mobile preset, simulated slow 4G + 4× CPU) against `next start` (see §11). Levers used: Server Components for all content, static generation with ISR (1 h) and on-demand tag invalidation from the admin, self-hosted subset fonts with `display: optional`, no animation or UI libraries, `next/image` (AVIF/WebP, lazy by default, `priority` only on above-the-fold covers), a static SVG hero, and cookieless analytics sent with `sendBeacon`.

---

## 9. Admin portal architecture

### 9.1 Modules

| Module | Path | What it does |
|---|---|---|
| Login / reset / invite callback | `/admin-site/login`, `/admin-site/auth/callback` | Supabase email + password; reset by email; invite links land on "My account" to set a password |
| Dashboard | `/admin-site` | New leads, 30-day leads and page views, content counts, latest leads, recent activity (audit log) |
| Analytics | `/admin-site/analytics` | Daily page views, top pages, leads by interest, page, campaign source and pipeline stage |
| Leads | `/admin-site/leads` | Search, filter (status, form), pagination, CSV export; detail with message, attribution, status, owner, notes (status changes logged automatically), WhatsApp/email reply links |
| Case studies | `/admin-site/case-studies` | CRUD; problem/process/solution/architecture/outcome in markdown with live preview; architecture diagram; ordered screenshot gallery with captions; verified-metrics rows; linked services (drives service pages); stack; client confidentiality; scheduling; featured; ordering; SEO fields |
| Website showcase | `/admin-site/websites` | CRUD; desktop + mobile screenshots; gallery with device type; categories; technologies; industry; scope; launch date; link to case study; featured toggle; ordering |
| Blog | `/admin-site/posts` | CRUD with markdown, cover, category, tags, author, scheduling, SEO |
| FAQs | `/admin-site/faqs` | Per-page and per-service FAQs; copy built-in defaults to edit them; reorder; publish toggle |
| Page builder | `/admin-site/pages/home` | Reorder, hide and re-word every homepage section (fields generated from a typed registry); reset to default copy |
| Media library | `/admin-site/media` | Drag-and-drop upload to Supabase Storage (dimensions captured), alt text and captions, missing-alt filter, delete |
| Taxonomies | `/admin-site/taxonomies` | Case-study categories, website types, blog categories, technologies (grouped), industries |
| SEO | `/admin-site/seo` | Health checks (missing alt text, missing descriptions, missing screenshots) and per-path overrides |
| Users & roles | `/admin-site/users` | Invite by email with a role, change or revoke roles; the last owner cannot be demoted |
| Settings | `/admin-site/settings` | Company, founder, contact channels, social profiles, logo, default share image, announcement bar, lead-notification emails, form options, portal links |
| My account | `/admin-site/account` | Name and password |

### 9.2 Roles

| | Owner | Admin | Editor | Sales |
|---|---|---|---|---|
| Content, media, FAQs, page builder, taxonomies, SEO | ✔ | ✔ | ✔ | read |
| Leads and notes | ✔ | ✔ | — | ✔ |
| Delete leads | ✔ | ✔ | — | — |
| Settings | ✔ | ✔ | — | — |
| Users & roles | ✔ | — | — | — |
| Audit log | ✔ | ✔ | — | — |

Enforced three times: the admin layout and each page (`requireStaff`), every server action (`staffFor`), and Postgres row-level security. A signed-in user with no role sees nothing.

### 9.3 Publishing and caching

Public pages are statically generated and revalidated hourly. Every admin mutation calls `updateTag()` for the affected content (`case-studies`, `websites`, `posts`, `faqs`, `page-sections`, `seo`, `settings`, `taxonomies`), so changes are live on the next request. Items with a future `published_at` are scheduled (they appear at the next revalidation after that time). Drafts are visible only to staff (RLS).

---

## 10. Database schema (Supabase / Postgres)

Migrations: `supabase/migrations/0001_schema.sql`, `0002_policies.sql`, `0003_storage.sql`; optional reference tags in `supabase/seed.sql`.

```
auth.users ─1:1─ profiles (role: owner|admin|editor|sales|NULL)
                     │
media ◄──────────────┼── case_studies ──< case_study_technologies >── technologies
  ▲  ▲  ▲            │        │   └────< case_study_media >── media
  │  │  │            │        ├── industries, categories(kind=work)
  │  │  └── websites ┘        │
  │  │        ├──< website_categories >── categories(kind=website)
  │  │        ├──< website_technologies >── technologies
  │  │        ├──< website_media >── media
  │  │        └── case_study (optional link)
  │  └── posts ── categories(kind=blog)
  └── site_settings (singleton), seo_entries (by path)
faqs (scope)   page_sections (page, section_key, enabled, sort_order, content jsonb)
leads ──< lead_notes        page_views_daily (day, path, views)        audit_log
```

Key decisions: publishable content uses `status` + `published_at` (scheduling) with an `is_live()` predicate shared by RLS; slugs are constrained by regex and unique; `metrics` is a JSON array of `{label, value, context}` intended for verified figures only; page-builder content is JSON merged over code defaults, so the site never renders empty; leads have no anonymous insert policy (intake goes through a server action with the service role, validation, honeypot, timing check, hashed-IP rate limit); page views are aggregated per day and path with no identifiers; storage is a single public-read `media` bucket (10 MB, images + PDF) writable only by content editors.

---

## 11. Implementation and verification

Stack: Next.js 16.3 (App Router, Turbopack, `proxy.ts`), React 19, TypeScript (strict), Tailwind CSS 4, Supabase (Postgres, Auth, Storage), Zod 4, marked + sanitize-html. No other runtime dependencies.

What was verified in this build:

1. `tsc --noEmit` clean, ESLint clean, `next build` succeeds with and without Supabase configured (without it, the site renders and CMS sections hide).
2. Migrations applied to a real Postgres 16 with Supabase-equivalent `auth`/`storage` stubs. RLS tested per role: anon sees only live content and no leads (and cannot insert leads); editor sees drafts, can write content, cannot read leads, cannot escalate their own role, cannot change settings; sales reads/updates leads and adds notes but cannot write content or delete leads; a user without a role can do nothing; owner manages roles and settings.
3. End-to-end in a browser (Playwright) against PostgREST and a local auth/storage gateway: sign-in (including wrong password), taxonomy creation, image upload with dimensions, alt text, case study create → edit → publish with cover, gallery, services and stack, website create with screenshot, page-builder edit and reorder, FAQ import, settings (announcement bar), SEO override (title verified on the live page), user invite, contact form (validation errors keep typed values; success stores the lead with UTM source), lead status + notes, CSV export, and immediate reflection of edits on public pages via tag invalidation. No browser console errors.
4. Lighthouse after the dark redesign (mobile, simulated throttling, local `next start` without CDN or HTTP/2): Accessibility 100, Best Practices 100, SEO 100 on every page tested; Performance 89–98 (about 98, contact 97, services and web hub 95, home 89–95 depending on run). Production on Vercel's edge (HTTP/2, Brotli, CDN) typically scores higher; re-run after deploy.

---

## 12. Decisions needed from TRD before launch

1. **Real case studies.** The case-study and showcase systems are empty by design. Suggested first write-ups (all TRD's own or built by TRD; confirm launch status and client permission before publishing): TRD's multi-portal operations system (client, writer and admin portals on Apps Script, with reminders and notifications); PDF invoicing from sheet rows; the TRD → Next.js/Supabase migration (architecture and RLS approach); Alcantara (e-commerce with Apps Script back office); Greenline Insurance Group website; Green Cleaners (bilingual DE/EN lead-gen site); Advancetech Networks; iGadgetsPro; Paula Jordão Collection; 6 KAAF AND DOG IND; Ali Travels operations desk; the Smart Laundry SaaS; the SCCI lead pipeline and outreach CRM. Each needs real screenshots (blur client data) and only figures the client will confirm.
2. **Agency / delivery partner track** on `/partner` is new positioning. Keep, reword or remove. Commission rates are deliberately not stated anywhere.
3. **Stack claims.** Service pages list typical stacks (e.g. React Native/Expo for mobile, Twilio for voice agents, Python, .NET). Remove any TRD does not want to be hired for.
4. **Portal URLs.** Defaults point at `/client-portal` and `/writer-portal` on the current domain, which the new site does not serve. Set the real portal URLs in Settings (or keep the old site on a subdomain) before switching DNS.
5. **Privacy notice.** Retention period (24 months for non-converting enquiries) and processors are a sensible default, not legal advice. Review.
6. **Old blog posts.** Re-create the four existing posts in the CMS with the same slugs so their URLs keep working.
7. **Testimonials.** None are shown. If clients agree to be quoted by name and company, a testimonials block can be added as a CMS collection with a "permission recorded" field.
