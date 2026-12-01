# UX, Positioning & Conversion Overhaul

This is a refinement of the existing site. The branding, colour scheme, architecture and CMS are unchanged. Everything marked **Done** is already in the code.

---

## 1. Homepage Audit

### Before

- **Length:** 11 sections, about 8,300 px on desktop and 13,400 px on mobile, even with no case studies or websites published. With content, it would have been well over 9,000 px.
- **Structure:** it opened with problem-framing prose, then:
  1. a 16-link capability index;
  2. five process cards, each with a paragraph;
  3. six principle cards;
  4. a six-row technology table;
  5. the academic band;
  6. ten FAQs.
- **The real work was buried.** Case studies and websites sat after about 2,500 px of text.

| Section | Problem | Change (**Done**) |
|---|---|---|
| Hero | Text-heavy, long subheading, "Scope a project" as primary action, unverifiable facts (founded/regions) | Rebuilt (see §4) |
| "Where operations break" | 6-row before/after table with a long intro, and it came second | Now "Sound familiar?": 4 compact before/after cards placed **after** the proof, ending in a WhatsApp prompt |
| Capabilities index | 5 rows × 16 links, like a directory | 4 service cards, each with a one-line value, headline services as chips and "Explore" |
| Selected work | Came 4th; no conversion path | Moved to 3rd, straight after services; added "Discuss something similar on WhatsApp" |
| Websites | Came 5th | Moved to 4th, next to case studies, so the real work is together |
| Process | 5 cards with paragraphs (≈600 words) | Compact 5-step strip: step + document delivered. Single-line rows on mobile |
| Principles | 6 cards | Now "Commitments": 4 short, verifiable commitments in a light grid, no cards |
| Technology table | Reads like documentation | **Hidden** by default (the stacks are on each service page); can be switched back on in Page Builder |
| Academic band | Academic on the agency homepage | **Hidden** by default; still reachable via Services → Academic Support and the footer |
| FAQ | 10 questions | First 6 on the homepage; the rest stay in the CMS and on the service and contact pages |
| Closing CTA | Wordy | Shorter body; WhatsApp stays primary |

### After

- **Length:** 9 visible sections, about 7,300 px desktop with real work shown. That's roughly 25% shorter, and far less text per section.
- **Order:** Hero → Services → Work → Websites → Sound familiar? → Process → Commitments → FAQ → CTA.
- **The flow:** what we do → proof → recognition of the problem → how it works → why trust us → act.

**Important for the live site:** if you've ever saved or reordered homepage sections in the Page Builder, the old saved order and copy override these defaults. Run `supabase/content-patches/2026-09-homepage-reset.sql` once to apply the new layout. It removes any homepage copy you edited there, so re-enter anything you want to keep.

---

## 2. Navigation Audit

### Before

- **Desktop:** Services (a 5-column mega-menu with 20+ links), plus Automation, Web Development, Case Studies, Insights, About, Portals and "Start a project".
- **The problems:**
  - Automation and Web Development appeared twice (in the menu and as top links).
  - The website showcase was hidden.
  - Contact wasn't named.
- **Mobile:** 9 numbered, large-type items, including separate Automation, Web Development and Research & Academic entries, with one button at the bottom.

### After (**Done**)

| Desktop | Contents |
|---|---|
| **Services** ▾ | Automation · Software Development · Web Development · AI & Integrations · *Academic Support* (after a divider, quieter) · All services → |
| **Work** ▾ | Case Studies · Website Showcase |
| Insights | |
| About | |
| Partner | |
| Portals (subtle, right) | |
| **Contact** (button, right) | Dedicated, always visible |

- **Dropdowns:** each item has a one-line description, so visitors pick by outcome rather than jargon. The mega-menu is gone.
- **Desktop nav** now shows from 1024 px (previously 1280 px), because there are fewer items.
- **Mobile menu:**
  - Two collapsible groups (Services, Work), then Insights, About, Partner with us, Portals.
  - The numbering is removed and the type is smaller.
  - A sticky bottom bar holds **Chat on WhatsApp** (primary) and **Contact**.
- **Every service page is still two clicks away** through the hubs and "All services", so no SEO internal links are lost. The service pages also link to each other.

---

## 3. Footer Audit

### Before

- Four link columns listing all 16 services, plus 8 company links.
- Five legal links, including Cookie Preferences.
- About 35 links in total.

### After (**Done**)

- **Brand column:** tagline, a **Chat on WhatsApp** button and the email address.
- **Services:** Automation, Software development, Web development, AI & integrations, Academic support.
- **Work:** Case studies, Website showcase, Insights.
- **Company:** About, Partner with us, Portals, Contact.
- **Bottom row:** © year and name, then Terms · Privacy · Refunds · Cookies.
- **Cookie Preferences** now appears **only when optional cookies are in use**, i.e. once you set a Google Analytics or Meta ID. Today the site sets no optional cookies, so the link isn't legally needed and is hidden. It reappears automatically when tracking is switched on, which is the point at which UK/EU rules require an easy way to change consent. The Cookie Policy page always keeps its own preferences button.
- **Footer year:** the copyright now shows the current year only, instead of "2021–2026".

---

## 4. Hero Redesign (**Done**)

| | Before | After |
|---|---|---|
| Headline | "We build the systems your business runs on." (abstract) | **"Automation, software and websites that run your business."** It names three of the four pillars in the first line |
| Supporting line | 30 words | 20 words: "Dashboards, client portals, internal tools and websites, built around how your team works and handed over with the source code." |
| Primary CTA | "Scope a project" → contact form | **WhatsApp: "Discuss your project"**, with icon and a pre-filled message |
| Secondary | "See how we work" → #process | "See our work" → case studies |
| Reassurance | – | "Free first conversation · No obligation · NDA on request" |
| Facts strip | "Operating since 2021 · Clients in UK · US · Canada · Europe · Australia · Middle East" | Replaced by a **four-pillar strip**: Automation · Software · Web development · Business systems, each linking to its page |
| Eyebrow pill | "Automation · Software · Web systems" | Removed (the headline and pillars now say it) |
| Layout | 6/6 columns, big caption under the visual | 7/5 columns and a larger headline. The caption is cut to one short line ("illustrative example, not client data") |

At 1440×900, the headline, CTAs, product visual and all four pillars fit in the first screen. On mobile, the headline, supporting line and both CTAs fit in the first screen.

---

## 5. Trust Signal Review

The code contains no counters, client counts, project counts, percentages or accuracy claims. Anything like that must be coming from content added in the admin; check the Page Builder and Settings.

| Signal | Where | Verdict |
|---|---|---|
| "Operating since 2021" | Hero (before) | **Removed from the hero.** It's still on About, which is the right place. Keep it only if true |
| "Clients in UK · US · Canada · **Europe** · Australia · Middle East" | Hero (before), About | **Removed from the hero.** On About, match it to reality: you've described UK, USA, Australia, UAE and Canada. Remove "Europe" in Settings → Regions served unless you have a European client. Say "UAE" rather than "Middle East" if that's the only one |
| Hero product visual | Hero | Keep. It's labelled "illustrative example, not client data", which is honest |
| "We aim to reply within one working day" | Contact, CTA band | Keep. It's phrased as an aim; only change it if you can't meet it |
| "Nothing is charged before you approve the scope" | Process | Keep **only if** that's your actual policy (the Terms and Refund Policy should match) |
| "NDA on request" | CTAs | Keep only if you will sign one. You have an NDA template, so this should be fine |
| Commitments (own everything, scope first, no lock-in, we use what we sell) | Homepage | Keep. These are verifiable. The last one is backed by the TRD operations case study |
| Case studies, websites showcase | Homepage, Work | **The strongest trust signals.** Now positioned directly after the services |
| Testimonials | None | Don't invent them. Add real quotes, with the client's written permission, as a one-line quote on each case study |

**Replace weak signals with real work:**

1. Publish 2–3 more real case studies (see the growth review).
2. Get screenshots of real dashboards and portals, with client data blurred, for each case study.
3. Collect Google reviews and link the profile.
4. Add client logos with permission.

---

## 6. Conversion Improvements (**Done** unless noted)

| Where | Change |
|---|---|
| Hero | WhatsApp is the primary action, with a pre-filled message |
| After the work section | "Discuss something similar on WhatsApp" |
| Sound familiar? | "Get a free automation assessment" button with a prompt ("Tell us which one…") |
| Header | Dedicated **Contact** button on every page |
| Mobile menu | Sticky **Chat on WhatsApp** and **Contact** buttons |
| Footer | **Chat on WhatsApp** button |
| Contact page | New **"Quickest: start on WhatsApp"** chips above the form: automation assessment, software requirements, project review, discovery call. Each opens WhatsApp with its own qualifying message. On mobile these now come *before* the long form, instead of after it |
| Every WhatsApp link | Tracked as `whatsapp_click` in GA4 once analytics is enabled, with the button text |
| Service, case study, blog and websites pages | Contextual WhatsApp CTAs (from the previous pass) |

**Recommended next (not done):**

- A short "What happens after you message us" (3 steps) near the hero CTA on the Automation and Web Development hubs.
- A pricing signal on service pages ("Most automation projects start from …").
- A real client quote on each case study.

---

## 7. Mobile UX Improvements (**Done**)

- **Mobile menu:** cut from 9 numbered items to 2 groups and 4 links, with sticky WhatsApp and Contact buttons.
- **Hero:**
  - The four pillars are a 2×2 grid.
  - The CTAs are full-width.
  - The reassurance line sits directly under them.
- **Process:** each step is one compact row (number · step · document), instead of five tall cards.
- **Service cards:** single column with chips.
- **Contact page:** the WhatsApp chips come first.
- **Mobile page length:** about 11,100 px, down from about 13,400 px, even with real work sections added.
- **Desktop navigation** now appears at 1024 px, so tablets in landscape get the full nav.

---

## 8. Agency Positioning Improvements (**Done**)

- **Positioning order everywhere:** Automation → Software → Web → AI/Integrations & consulting → *Academic (secondary)*. This applies to the hero pillars, the service cards, the Services menu and the footer.
- **Academic:**
  - Removed from the homepage by default.
  - Shown last in the Services menu, after a divider and in quieter type.
  - Last in the footer's Services column.
  - The academic page itself is unchanged and still has its WhatsApp consultation CTA.
- **Page rhythm:** fewer cards-with-paragraphs and more scannable structure (chips, one-liners, compact strips). Proof comes earlier.
- **Language:** outcome-first labels ("Discuss your project", "See our work", "Get a free automation assessment") instead of process jargon ("Scope a project", "See how we work").

---

## 9. Exact Implementation Changes

| File | Change |
|---|---|
| `src/components/site/nav.ts` (new) | Single source for the Services and Work menus and the direct links |
| `src/components/site/ServicesMenu.tsx` | Now `NavDropdown`: a compact dropdown with descriptions and a quieter secondary item |
| `src/components/site/Header.tsx` | New nav structure; Contact button; desktop nav from `lg` |
| `src/components/site/MobileNav.tsx` | Grouped accordion menu; sticky WhatsApp and Contact |
| `src/app/(site)/layout.tsx` | Passes the WhatsApp number to the header |
| `src/components/site/Footer.tsx` | Simplified columns; WhatsApp button; conditional Cookie Preferences |
| `src/app/(site)/page.tsx` | New hero with pillars, service cards, compact problem/process/commitments, WhatsApp prompts, FAQ limited to 6 |
| `src/lib/cms/sections.ts` | New defaults and order; `defaultEnabled` (Technology and Academic hidden by default) |
| `src/app/admin-site/(panel)/pages/actions.ts` | Reordering keeps default-hidden sections hidden |
| `src/components/site/HeroProductShot.tsx` | One-line caption |
| `src/components/site/primitives.tsx` | `WhatsAppIcon` |
| `src/components/site/blocks.tsx` | `processSteps` exported for the compact process strip |
| `src/app/(site)/contact/page.tsx` | WhatsApp quick-start chips above the form |
| `supabase/content-patches/2026-09-homepage-reset.sql` (new) | Optional: clears saved homepage rows so the new layout applies |

**Verified:**

- TypeScript and ESLint are clean.
- The production build succeeds.
- The end-to-end suite passes, including Page Builder reordering: hidden sections stay hidden.
- axe reports 0 accessibility violations on all public pages at desktop and mobile widths.
- There are no console or CSP errors.

---

## 10. Owner Actions

1. If you've used the Page Builder on the homepage, run `2026-09-homepage-reset.sql`, or reorder and hide sections there by hand.
2. In Settings → Regions served, keep only regions where you've actually had clients.
3. Confirm the "Nothing is charged before you approve the scope" and "NDA on request" claims.
4. Add real case studies and client quotes. They're now the centrepiece of the homepage.
