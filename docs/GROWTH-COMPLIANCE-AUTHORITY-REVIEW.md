# TRD: Growth, Compliance & Authority Review

Scope: a final review of the live redesign covering privacy and consent, academic-services compliance, topical authority, case studies, conversion and WhatsApp lead generation. The design is unchanged. Items marked **Done** are already in the code in this delivery. Everything else is a recommendation.

This review is not legal advice. The UK and Australian contract-cheating laws are summarised so you can see why the copy changed. If academic work remains a meaningful source of revenue, a one-hour review with a UK education lawyer is worth the cost.

---

## 1. Privacy & Consent Review

### What the site actually does today

| Area | Finding | Status |
|---|---|---|
| Non-essential tracking | None. There is no Google Analytics, Meta Pixel, LinkedIn tag or third-party embed. Page views are counted first-party (`/api/pv`) with no cookie, no IP storage and no fingerprint. | Compliant. No banner needed |
| Cookies set | `trd-consent-v2` records your choices (localStorage, not a cookie). The Supabase auth cookie (`sb-…-auth-token`) is set only in `/admin-site`. | Both strictly necessary |
| Forms | The contact and partner forms have a required consent checkbox linking to the Privacy Policy. The data use is described next to the submit button. There is a honeypot and a server-side rate limit. | Compliant |
| Privacy Policy | Covers controller, data collected, purposes, lawful bases, processors (Supabase, email provider), retention, rights, international transfers and complaints. It now reads the integrations list, so it updates itself when tracking is enabled. | **Done** |
| Cookie Policy | Rebuilt. It generates tables by category from the same integrations registry and includes a "Cookie preferences" button. | **Done** |
| Terms / Refund Policy | Present and linked in the footer. The academic section of the Terms has been rewritten (see section 2). | **Done** |
| "Last updated" stamps | Removed from all four legal pages. | **Done** |
| Contact & business details | The footer, Contact page and legal pages show the email, WhatsApp and business name. | See risks below |

### Consent management system (built, dormant until needed)

This is **Done**. The architecture is as follows:

- **`src/lib/consent.ts`** is a registry of integrations. Each integration has a category (Analytics, Marketing or Functional), a provider, a purpose, the cookies it sets and the CSP origins it needs. An integration switches on only when its environment variable is set:

  | Integration | Env var |
  |---|---|
  | Google Analytics 4 | `NEXT_PUBLIC_GA_MEASUREMENT_ID` |
  | Meta Pixel | `NEXT_PUBLIC_META_PIXEL_ID` |
  | LinkedIn Insight | `NEXT_PUBLIC_LINKEDIN_PARTNER_ID` |
  | Functional embeds | `NEXT_PUBLIC_ENABLE_THIRD_PARTY_EMBEDS=true` |

- **`ConsentManager`** decides when to show the banner:
  - It shows only if at least one integration is configured and the visitor hasn't chosen yet.
  - It shows again if a new category is added later.
  - The banner offers **Accept all**, **Reject all** and **Customise**.
  - The preferences dialog has switches for Necessary (always on), Analytics, Marketing and Functional. It is keyboard-accessible with a focus trap and closes on Escape.
- **No script loads before consent.**
  - GA4 loads with Consent Mode, IP anonymisation and Google Signals off.
  - Meta and LinkedIn load only after marketing consent.
  - Withdrawing consent deletes that category's cookies and reloads the page.
- **Choices are stored** in `trd-consent-v2` with a timestamp and the categories the visitor has seen.
- **The CSP is generated from the same registry**, so enabling GA adds exactly GA's origins and nothing else.
- **A "Cookie preferences" link** is always in the footer, and the Cookie Policy has the same button.
- **`<ConsentGate category="functional">`** wraps any future YouTube, Calendly or Maps embed. It shows a placeholder with an "Allow and load" button until the visitor opts in.

Testing covered both states:

- **No env vars:** no banner, and nothing is stored.
- **GA and Meta set:**
  - No tag requests are made before a choice.
  - Choosing "Customise → Analytics only" loads gtag alone.
  - "Reject all" loads nothing.
  - There are no CSP errors.

### Remaining risks (need your action)

1. **Legal entity and address.** The UK GDPR and the ICO expect the controller's identity and a contact address. Add the registered business name and a postal or registered address to the Privacy Policy and the footer. It can be a business address, not your home.
2. **UK/EU representative (Art. 27).** If TRD is established outside the UK or EU and targets UK/EU clients, a UK and/or EU representative is technically required. Low-cost services exist. Alternatively, state clearly who the controller is and where it is established.
3. **ICO registration.** A business processing client personal data for UK customers may need to pay the ICO data protection fee. Check the ICO self-assessment.
4. **Governing law in the Terms.** Pick a jurisdiction and state it.
5. **Migration `0004_hardening.sql`** must be run on production Supabase, and `pg_cron` enabled, for the lead-retention purge the Privacy Policy promises.
6. **WhatsApp as a processor.** Enquiries sent by WhatsApp go through Meta. The Privacy Policy already mentions WhatsApp. Keep sensitive details (student data, contracts) out of WhatsApp and move them to email or the portal.
7. **The +92 WhatsApp number** is a location signal and slightly weakens the location-neutral positioning. A UK virtual WhatsApp Business number, or a WhatsApp Business display name with a verified business profile, would help trust with UK, US and AU buyers.
8. **When you turn on GA or Meta**, just set the env var. The banner, policy tables and CSP update automatically. Configure your Meta and Google accounts so they don't send hashed emails or advanced matching data without separate consent.

---

## 2. Academic Services Compliance Review

### Legal context

- **England: Skills and Post-16 Education Act 2022, s.26–s.30.**
  - It is a criminal offence to provide or arrange, in the course of business, a service that completes all or part of an assignment for a post-16 student in England, where the student isn't permitted to use it.
  - It is also an offence to *advertise* such a service.
  - The advertising offence is what makes copy risky, even if the actual service is legitimate.
- **Australia: TEQSA Act 2011, s.114A–114B**, inserted by the 2020 Prohibiting Academic Cheating Services amendment.
  - Providing or advertising academic cheating services to students of Australian providers is a criminal offence or civil penalty.
  - TEQSA also gets Federal Court orders to block websites.
  - A site blocked in Australia would lose all AU traffic, including automation clients.
- **Search and payments.** Google Ads and many payment providers restrict "academic assistance" advertisers. Language that reads as "we write it for you" invites account reviews.

### Risky wording found and replaced (all **Done** in code)

| Where | Risky wording | Why it's risky | Replacement |
|---|---|---|---|
| Partner page | "For thesis clients: refer seven thesis students and your entire thesis fee is refunded" | An incentive scheme that recruits students into buying thesis work reads as promoting a completion service | Removed. Referral copy now says "…or an organisation that needs research consulting" |
| Academic page | "assessed presentations" | Implies preparing work that is graded | "Presentation & viva coaching": you practise and we give feedback |
| Academic page | "model material to learn from" | "Model answers" is the classic essay-mill euphemism | Removed. The integrity section now says we *don't* supply "model" work |
| Academic page | "running and interpreting analyses" / "run the analysis" | Doing the student's graded analysis | "Statistics tutoring **in live sessions using your own data**. For organisations and funded projects we also carry out analysis as consultants" |
| Academic page | "Bachelor's, Master's and doctoral work" | "Work" implies delivering the artefact | Levels are described as who we *tutor* |
| Site / Portals | "Writer Portal… Assignments, deadlines, submissions and earnings for TRD's research and writing specialists" | The single strongest ghostwriting signal on the site | "**Team Portal**: tasks, deadlines, files and payments for TRD's team and specialists." The URL `/writer-portal` is unchanged for existing logins |
| Services data | "writers", "research & writing" | Same as above | "Research guidance & tutoring", "team", "specialists" |
| Header menu | Academic items | Implied deliverables | "Research & Proposal Guidance", "Statistics Tutoring (SPSS, NVivo, R)", "Thesis & Dissertation Mentoring", "Proofreading & Editing" |
| FAQs | Ambiguous answers | Unclear on authorship | "Will you write my assignment?" **No**, and it explains what we do instead. "Can you do my statistical analysis?" We teach you. Consultancy is for organisations only |
| Terms | Generic academic clause | No integrity commitment | The student remains the author. We don't write or complete assessed work. We may decline or end an engagement. Proofreading follows the institution's policy |
| Partner page | "a student who needs research support" | Recruiting students via partners | Removed |

### Still needs your action: CMS content (not in code)

The case study **"From one spreadsheet to three portals"** and the article **"What a client portal should include"** still say "specialist writer", "Writer Portal", "writers" and "submissions". Together with an academic service, this reads as ghostwriting.

**Fix:** run `supabase/content-patches/2026-09-academic-wording.sql` once in the Supabase SQL editor.

- It rewrites only the wording, e.g. writers → team members/specialists, Writer Portal → Team Portal, submissions → file hand-offs.
- It ends with a check query that should return `0 | 0`.
- It was tested against a copy of the content.

Then re-save both items in `/admin-site` to refresh the cache. Also change that case study's **Industry** from "Education & research" to "Professional services" or "Internal operations". The case study is valuable automation proof, and it doesn't need an education label.

### Other recommendations

- **Keep academic secondary.** It is not in the Services menu, it is not in the homepage services band beyond one line, and it is not in `llms.txt` priorities. That is the right balance: it doesn't dilute topical authority for automation.
- **`/assignment-help` redirect.** It 301s to `/academic`. That's fine for inbound links, but don't link to it anywhere or buy ads on the term. Remove it after about 12 months, once its backlinks have consolidated.
- **Don't publish** academic blog posts, samples, grade claims, "guaranteed pass/distinction" wording, deadline-speed claims ("24-hour dissertation") or word-count pricing. Each is a regulator and ad-platform signal.
- **Price by session or hour, never per word or per page.** Per-word pricing implies you are producing text.
- **Keep an intake record.** Log the stated purpose of each academic engagement and the student's confirmation that they remain the author. It supports the s.26 "reasonable diligence" position.

### Academic CTAs (**Done**)

- **Primary:** "Book a free consultation on WhatsApp", with this pre-filled message:

  > Hi TRD team, I'd like a free consultation about research guidance.
  > Subject and level:
  > What I'd like help understanding or improving:
  > Deadline:

  The fields qualify the lead, and "understanding or improving" steers the conversation towards tutoring.
- **Secondary:** "Send your questions" goes to the contact form, pre-set to "Research guidance & tutoring".
- The WhatsApp button uses the same academic message on `/academic`.

---

## 3. Topical Authority Roadmap

**Principle:** one strong page per real buying question, each linked to a service, a case study and a WhatsApp offer. There are no location pages and no thin "X in [city]" variants.

The current core is 16 service pages, 2 hubs (`/automation`, `/web-development`), `/portals`, 4 case studies and 5 articles. The gaps are **solution pages** (problem-first), **comparison pages** (decision-stage) and **proof** (case studies per service).

Priority key:

- **CRITICAL:** build in the next 60 days. These target high-intent searches the site already half-ranks for, or they are needed to support the money pages.
- **HIGH:** build in 2–6 months.
- **MEDIUM:** build in 6–12 months.

---

## 4. Missing Service Pages

The existing 16 cover the main categories. The gaps are specific, high-intent sub-services that currently sit as a sentence inside a broader page.

| Priority | Title | Slug | Intent | Primary KW | Secondary KWs | CTA | Internal links / related services | Related case study | Business value |
|---|---|---|---|---|---|---|---|---|---|
| CRITICAL | Google Sheets Dashboard Development | `/services/google-sheets-dashboards` | Commercial | google sheets dashboard developer | sheets KPI dashboard, looker studio google sheets, automated reporting google sheets | Free automation assessment | dashboard-development, google-sheets-automation, google-apps-script-development | TRD operations | High. The cheapest entry project, and it converts into automation retainers |
| CRITICAL | Apps Script Web App Development | `/services/apps-script-web-apps` | Commercial | google apps script web app | apps script portal, apps script html service, doGet web app developer | Discuss your software requirements | google-apps-script-development, client-portal-development, internal-business-systems | TRD operations (3 portals in one web app) | High. A niche with few specialists, and your strongest proof |
| HIGH | Google Workspace Automation | `/services/google-workspace-automation` | Commercial | google workspace automation | gmail automation, google drive automation, google forms automation, google docs templates | Free automation assessment | google-sheets-automation, business-process-automation, api-integration | TRD operations | Medium to high. It captures Gmail, Docs and Forms searches that don't mention Sheets |
| HIGH | CRM Development & Customisation | `/services/custom-crm-development` | Commercial | custom crm development | crm for small business, google sheets crm, crm integration | Discuss your software requirements | internal-business-systems, admin-panel-development, api-integration | (new: CRM case) | High. A very common buying trigger |
| HIGH | WhatsApp Business API Integration | `/services/whatsapp-automation` | Commercial | whatsapp business api integration | whatsapp automation, automated whatsapp messages, whatsapp crm integration | Discuss an integration | api-integration, business-process-automation, ai-automation | (new) | High. The existing article already ranks for this, and a service page captures the buyer |
| HIGH | Invoicing & Quotation Automation | `/services/invoice-automation` | Commercial | automated invoicing google sheets | pdf invoice generator apps script, quotation automation, billing automation | Free automation assessment | google-sheets-automation, business-process-automation | TRD operations (PDF invoices) | Medium to high. A clear ROI story |
| MEDIUM | Spreadsheet to Web App Migration | `/services/spreadsheet-to-web-app` | Commercial | convert spreadsheet to web app | replace excel with database, spreadsheet to app, outgrown google sheets | Discuss your software requirements | web-application-development, custom-saas-development, internal-business-systems | TRD operations, Franko | High. This is exactly your ideal client's trigger moment |
| MEDIUM | Automation Maintenance & Support | `/services/automation-support` | Commercial / retention | apps script support | fix google apps script, apps script maintenance, automation retainer | Book a free discovery call | technical-consulting, google-apps-script-development | — | Medium. Recurring revenue |

---

## 5. Missing Solution Pages

These are problem-first pages. Each opens with the operational pain, shows the system, links to the service and case study, and ends with a WhatsApp assessment offer. Use a `/solutions/` path so they sit apart from the service pages. They need a new route (`src/app/(site)/solutions/[slug]`), which can be a simple variant of the service template.

| Priority | Title | Slug | Intent | Primary KW | Secondary KWs | CTA | Internal links | Case study | Business value |
|---|---|---|---|---|---|---|---|---|---|
| CRITICAL | Client Portal for Service Businesses | `/solutions/client-portal-for-service-businesses` | Commercial | client portal for small business | client portal software custom, secure client portal, client file sharing portal | Discuss your software requirements | client-portal-development, /portals, web-application-development | TRD operations | High |
| CRITICAL | Automated Order & Job Tracking | `/solutions/order-tracking-system` | Commercial | order tracking system for small business | job tracking system, order management google sheets | Free automation assessment | internal-business-systems, google-sheets-automation | Franko (B2B catalogue) | High |
| CRITICAL | Admin Dashboard for Operations Teams | `/solutions/operations-admin-dashboard` | Commercial | operations dashboard | admin dashboard for business, internal dashboard development | Discuss your software requirements | admin-panel-development, dashboard-development | TRD operations | High |
| HIGH | Lead Capture to CRM Automation | `/solutions/lead-to-crm-automation` | Commercial | lead management automation | web form to google sheets, automatic lead follow-up, whatsapp lead alerts | Free automation assessment | business-process-automation, api-integration, website-development | Shoaib Caterers | High. It links your website work to automation |
| HIGH | Automated Client Reminders & Notifications | `/solutions/automated-reminders` | Commercial | automated deadline reminders | automatic email reminders google sheets, whatsapp reminders | Free automation assessment | google-apps-script-development, business-process-automation | TRD operations | Medium to high |
| HIGH | Staff / Freelancer Task Portal | `/solutions/team-task-portal` | Commercial | freelancer management portal | task assignment system, contractor portal | Discuss your software requirements | client-portal-development, internal-business-systems | TRD operations (Team Portal) | Medium |
| MEDIUM | Accounting Firm Client Portal | `/solutions/accounting-firm-client-portal` | Commercial (vertical) | client portal for accountants | document request portal, cpa client portal | Request a free project review | client-portal-development, website-development | ARMS Accounting | Medium. A vertical proof point, not location spam |
| MEDIUM | AI Document Processing | `/solutions/ai-document-processing` | Commercial | ai document extraction | invoice data extraction, pdf to google sheets ai | Discuss an integration or AI project | ai-automation, api-integration | (new) | Medium to high as AI demand grows |

### Comparison pages (decision stage, strong converters)

| Priority | Title | Slug | Primary KW | CTA | Links |
|---|---|---|---|---|---|
| CRITICAL | Google Sheets vs a Custom Database: When to Switch | `/compare/google-sheets-vs-database` | google sheets vs database | Discuss your software requirements | spreadsheet-to-web-app, internal-business-systems, the "signs your sheet has become a system" article |
| HIGH | Custom Client Portal vs Off-the-Shelf Portal Software | `/compare/custom-vs-off-the-shelf-client-portal` | custom client portal vs software | Discuss your software requirements | client-portal-development, /portals |
| HIGH | Custom Software vs SaaS Subscriptions | `/compare/custom-software-vs-saas` | custom software vs saas | Book a free discovery call | custom-software-development, custom-saas-development |
| MEDIUM | Apps Script vs Power Automate | `/compare/apps-script-vs-power-automate` | apps script vs power automate | Free automation assessment | google-apps-script-development, business-process-automation |

The existing article "Apps Script vs Zapier vs Make" already covers that comparison. Link it from `/compare/` rather than duplicating it.

---

## 6. Missing Case Studies (Case Study Strategy)

Every service page shows the case studies tagged to it, so each new study strengthens several pages at once. The CTA on every case study is **Done**: "Tell us about yours on WhatsApp", with a pre-filled message that names the case study.

Standard structure is already in the template:

1. Problem, in the client's words
2. Process
3. Solution
4. Architecture, with a diagram
5. Screenshots
6. Outcome, with real metrics only
7. Tech stack
8. Linked services
9. Next case study
10. CTA

| Priority | Title (pattern: result + system) | Target keyword | Intent | Internal links | CTA angle |
|---|---|---|---|---|---|
| CRITICAL | Split the existing TRD study into 2 focused pieces: "Daily reminders & PDF invoices from Google Sheets" and "Three portals in one Apps Script web app" | apps script invoice automation / apps script web app portal | Commercial proof | google-sheets-automation, apps-script-web-apps, client-portal-development | Free automation assessment |
| CRITICAL | A client dashboard project (any real client) | google sheets dashboard for [function] | Commercial proof | google-sheets-dashboards, dashboard-development | Free automation assessment |
| HIGH | A CRM or lead system build (e.g. Shoaib Caterers lead routing → Sheets → WhatsApp alert, if that was built) | lead management automation | Commercial proof | lead-to-crm-automation, api-integration | Discuss an integration |
| HIGH | An API integration (e.g. Shopify/WooCommerce → Sheets, Stripe → invoices) | [tool] google sheets integration | Commercial proof | api-integration | Discuss an integration |
| HIGH | Franko Beauty: expand with the order or catalogue workflow behind the site, if one exists | b2b catalogue website / order system | Commercial proof | ecommerce-development, order-tracking-system | Request a project review |
| MEDIUM | An AI automation project, once delivered | ai document processing case study | Commercial proof | ai-automation | Discuss an AI project |
| MEDIUM | A website migration that preserved rankings (ties to the existing article) | website redesign without losing seo | Commercial proof | website-development | Request a free project review |

**Rules:**

- Only publish real projects.
- Use "Confidential" for the client name when needed. The template supports it.
- Only include metrics you can back up. "Before: 3 hours a day. After: 10 minutes" is ideal when it's true.
- Get a one-line client quote with written permission. If you don't have one, leave it out.

---

## 7. Missing FAQ Hubs

The site has FAQs per service and FAQPage schema. A central FAQ hub captures "People also ask" queries and gives WhatsApp-hesitant visitors reassurance.

| Priority | Hub | Slug | Question clusters | CTA |
|---|---|---|---|---|
| HIGH | Working with TRD | `/faq` | Process, timelines, pricing model, NDA, ownership of code, support after launch, time zones, how WhatsApp consultations work | Start a conversation on WhatsApp |
| HIGH | Google Sheets & Apps Script FAQ | `/faq/google-sheets-apps-script` | Quotas and limits, security, "will it break when Google updates?", sharing and permissions, when to leave Sheets | Free automation assessment |
| MEDIUM | Client Portal FAQ | `/faq/client-portals` | Security, logins, hosting, costs, custom vs off-the-shelf, mobile access | Discuss your software requirements |
| MEDIUM | Research Guidance FAQ (academic, noindex optional) | reuse the `/academic` FAQ | Authorship, proofreading policy, what we won't do | Book a free consultation |

Aggregate each hub from the existing `faqs` table filtered by group, so answers aren't duplicated.

---

## 8. CRO Recommendations

### Implemented (**Done**)

- **Contextual offers everywhere** (`src/lib/cta.ts`). Each service group has its own free first step and a pre-filled WhatsApp message that asks the three qualifying questions you'd ask anyway:

  | Group | Offer |
  |---|---|
  | Automation | Free automation assessment |
  | Software | Discuss your software requirements |
  | Web | Request a free project review |
  | AI / integrations | Discuss an integration or AI project |
  | Consulting | Book a free discovery call |

- **Service pages**
  - The hero is WhatsApp-first ("Get a free automation assessment"), with "Send a written brief" secondary and the line "Free first conversation · No obligation · NDA on request".
  - A mid-page prompt follows the pain-point list: "Sound familiar? Tell us which one on WhatsApp".
  - The end CTA names the service.
- **Hubs** (`/automation`, `/web-development`) are WhatsApp-first with the hub's offer.
- **Case studies** end with "Tell us about yours on WhatsApp", and the message names the case study.
- **Blog posts** end with the offer of the most related service. The message names the article, which tells you which content converts.
- **Dead ends fixed:**
  - The `/blog` index now has a CTA (it had none).
  - The `/services` index offers a discovery call for people who don't know which service fits.
  - The `/case-studies` index has a "similar problem" prompt.
  - Every other CTA band has a sensible default message instead of an empty chat.
- **Websites showcase** shows "Request a free project review" with a message naming the site.

### Recommended next

1. **Add a proof strip to service heroes** once real numbers exist, for example "4 portals live · 30+ automations delivered". Use real counts only.
2. **Add a "What happens after you message us" block** (3 steps) near the first CTA on the hubs. The academic page already has this and it reduces hesitation.
3. **Add a pricing signal.** A "Typical projects start from…" range, or "Fixed-price quote after the first call", on each service page removes the #1 silent objection. Even a range qualifies leads.
4. **Show response-time honesty** next to WhatsApp, e.g. "We usually reply within a few hours, Mon–Sat". Only use it if it's true.
5. **Contact page:** list the three WhatsApp offers as selectable chips that open a pre-filled message, above the form.
6. **Measure it:**
   - The pre-filled message wording already tells you the source page.
   - For numbers, add a first-party click counter to `/api/pv`, e.g. `wa_click` with the page path. It needs no consent because it's cookieless.
   - Once GA is enabled, it can also fire a `generate_lead` event on consent.
7. **Low-trust sections to strengthen:**
   - **About:** add real team photos with names and roles.
   - **Case studies:** add client logos with permission.
   - **Contact:** state the registered business name and address (this is also a privacy item).

---

## 9. WhatsApp Lead Gen Improvements

**Done:**

- Qualifying pre-filled messages per page type.
- Contextual button labels framed as a consultation, assessment or review rather than "contact us".
- WhatsApp is primary in every CTA band and hero, with the written brief kept as a secondary option.
- The floating button carries a page-specific message on `/academic` and a general one elsewhere.

**Recommended (outside the codebase):**

1. **WhatsApp Business profile:**
   - Verified business name "The Research Desk".
   - Category "IT Services".
   - The website URL.
   - Business hours.
   - A catalogue of your 5 offers.
2. **Quick replies** for each pre-filled opener:
   - `/assessment` returns your assessment questions.
   - `/review` asks for the site URL and goals.
   - `/academic` sends the integrity statement and session pricing.
3. **Labels** for Automation, Software, Web, AI and Academic, plus New, Qualified, Proposal sent and Won. This mirrors the CTA groups so you can see which pages produce revenue.
4. **Greeting message:** "Thanks for getting in touch with TRD. Tell us a little about the process or project and we'll reply with next steps, usually the same day."
5. **Away message** with the reply time and a link to `/contact` for detailed briefs.
6. **Move qualified leads to email and a proposal** within 24 hours. WhatsApp opens the conversation; email carries the contract.
7. **Number:** see privacy risk 7. A UK or international business number improves trust for UK, US and AU buyers.

---

## 10. Prioritised 12-Month Authority Building Plan

Aim for about 2 substantial pages per month. Every page follows these rules:

- One clear intent.
- A real example or screenshot.
- 3 or more contextual internal links: service ↔ solution ↔ case study.
- FAQ schema where there are real questions.
- A contextual WhatsApp offer.

**Month 1: compliance and foundations**

- Run the academic content patch SQL, change the case-study industry, and run migration 0004 in production.
- Add the business name and address, governing law and the ICO check (privacy risks 1–4).
- Set up the WhatsApp Business profile, quick replies and labels.
- Submit the sitemap in Google Search Console and Bing. Request indexing for the 16 service pages.

**Month 2: the Google Sheets and Apps Script core (CRITICAL)**

- Service: Google Sheets Dashboard Development.
- Service: Apps Script Web App Development.
- Split the TRD operations study into its two focused case studies.

**Month 3: portals and dashboards (CRITICAL)**

- Solution: Client Portal for Service Businesses.
- Solution: Admin Dashboard for Operations Teams.
- Comparison: Google Sheets vs a Custom Database.

**Month 4: operations systems**

- Solution: Automated Order & Job Tracking.
- A new real case study: a dashboard or client project.
- Add the "What happens next" block and a pricing signal to all service pages.

**Month 5: integrations**

- Service: WhatsApp Business API Integration.
- Service: Custom CRM Development.
- Solution: Lead Capture to CRM Automation.

**Month 6: FAQ and trust**

- The `/faq` hub and the Google Sheets & Apps Script FAQ hub.
- About page with the real team; client logos with permission.
- **Review:** in Search Console, check which pages get impressions but low CTR, and rewrite their titles and descriptions.

**Month 7: Workspace breadth**

- Service: Google Workspace Automation.
- Service: Invoicing & Quotation Automation.
- Solution: Automated Reminders.

**Month 8: decision content**

- Comparison: Custom Client Portal vs Off-the-Shelf.
- Comparison: Custom Software vs SaaS.
- A new case study: an API integration.

**Month 9: software depth**

- Service: Spreadsheet to Web App Migration.
- Solution: Team / Freelancer Task Portal.
- Client Portal FAQ hub.

**Month 10: AI**

- Solution: AI Document Processing.
- An AI case study, if you've delivered one; otherwise a documented internal build.
- Update the AI Automation service page with real limits and examples.

**Month 11: verticals and retention**

- Solution: Accounting Firm Client Portal, using the ARMS proof.
- Service: Automation Maintenance & Support.
- Comparison: Apps Script vs Power Automate.

**Month 12: consolidate**

- Prune or merge any page with no impressions after 4 months.
- Refresh the top 10 pages with new screenshots and numbers.
- Earn backlinks: Google Workspace Marketplace listing, Apps Script community answers, and guest posts on accounting and operations blogs linking to the matching solution pages.
- Retire the `/assignment-help` redirect.

**What not to do:**

- City or country landing pages.
- AI-generated filler articles.
- Keyword-stuffed titles.
- Academic blog content.
- Buying links.
- Fake reviews or stats.

**Success measures:** Search Console impressions for "google sheets automation", "apps script developer" and "client portal development"; WhatsApp conversations per month by label; the proposal-to-won rate.

---

## Files changed in this pass

- **Consent:**
  - `src/lib/consent.ts`
  - `src/components/site/ConsentManager.tsx`
  - `src/app/(site)/layout.tsx`
  - `src/components/site/Footer.tsx`
  - `next.config.ts` (CSP from the registry)
- **Legal:**
  - `src/app/(site)/cookies/page.tsx`
  - `src/app/(site)/privacy/page.tsx`
  - `src/app/(site)/terms/page.tsx`
  - `src/app/(site)/refund-policy/page.tsx`
  - `src/components/site/LegalPage.tsx` ("Last updated" removed)
- **Academic:**
  - `src/app/(site)/academic/page.tsx`
  - `src/app/(site)/partner/page.tsx`
  - `src/app/(site)/portals/page.tsx`
  - `src/components/site/Header.tsx`
  - `src/lib/cms/default-faqs.ts`
  - `src/lib/site.ts`
  - `src/lib/services.ts`
  - `src/lib/cms/sections.ts`
  - `src/app/(site)/services/page.tsx`
  - `src/components/site/WhatsAppFab.tsx`
- **CRO:**
  - `src/lib/cta.ts` (new)
  - `src/components/site/CtaBand.tsx`
  - `src/components/site/HubPage.tsx`
  - `src/app/(site)/automation/page.tsx`
  - `src/app/(site)/web-development/page.tsx`
  - `src/app/(site)/services/[slug]/page.tsx`
  - `src/app/(site)/case-studies/page.tsx`
  - `src/app/(site)/case-studies/[slug]/page.tsx`
  - `src/app/(site)/blog/page.tsx`
  - `src/app/(site)/blog/[slug]/page.tsx`
  - `src/app/(site)/websites/page.tsx`
  - `src/app/(site)/websites/[slug]/page.tsx`
- **Content patch:** `supabase/content-patches/2026-09-academic-wording.sql`

**Verification:**

- TypeScript and ESLint are clean.
- The production build succeeded.
- The end-to-end suite passed: admin CRUD, contact form, CSV export and revalidation.
- axe reports 0 accessibility violations across all public pages at desktop and mobile widths.
- There are no CSP console errors.
- Consent was tested with tracking off and on.

**Sources for the legal summary:**

- [Skills and Post-16 Education Act 2022, explanatory notes](https://www.legislation.gov.uk/ukpga/2022/21/notes/division/9/index.htm)
- [DfE: Essay mills are now illegal](https://educationhub.blog.gov.uk/2022/04/essay-mills-are-now-illegal-skills-minister-calls-on-internet-service-providers-to-crack-down-on-advertising/)
- [TEQSA: Offences and civil penalties](https://www.teqsa.gov.au/provider-registration/maintaining-provider-registration/offences-and-penalties-under-teqsa-act)
- [MinterEllison: first site-blocking orders under the TEQSA Act](https://www.minterellison.com/articles/the-fight-for-academic-integrity-first-site-blocking-orders-issued-under-teqsa-act)
