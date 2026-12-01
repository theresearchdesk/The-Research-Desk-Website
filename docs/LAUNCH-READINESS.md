# Launch readiness report: theresearchdesks.com

Audit date: 25 September 2026 · Scope: every public page, the admin (`/admin-site`), forms, API routes, database policies, storage, content and assets.

## Verdict

**Ready to launch once the owner actions in section 2 are done.** All code-level issues found in the audit are fixed and verified. What remains is configuration only you can do (running one SQL migration, setting two environment values, two Supabase settings), plus legal decisions and claim confirmations that shouldn't be made on your behalf.

| Check (production build) | Result |
|---|---|
| Accessibility: axe-core WCAG 2.2 AA, 22 page types × desktop + mobile | **0 violations** |
| Lighthouse Accessibility / Best Practices / SEO (mobile) | **100 / 100 / 100** on every page tested |
| Lighthouse Performance (mobile, simulated slow 4G, median of 3) | Inner pages **93–96**; homepage **92** (see 4.3) |
| Core Web Vitals (lab) | CLS 0.00 everywhere; LCP 2.4–2.9 s; TBT 60–300 ms |
| End-to-end admin test (login → content → settings → forms → leads → CSV) | **Pass** |
| Structured data (19 page types) | All JSON-LD parses; no errors |
| Unknown URLs | Real **HTTP 404** (were soft 200s) |
| TypeScript · ESLint · `next build` · `npm audit` | Clean · clean · pass · 0 vulnerabilities |

---

## 1. Issues found and fixed

Severity: **Critical** blocks launch or exposes data/accounts · **High** material legal, security, SEO or accessibility failure · **Medium** should fix before launch · **Low** polish.

### Security

| # | Sev | Issue | Fix |
|---|---|---|---|
| S1 | **High** | Any signed-in account could rewrite its own profile email and "claim" an address an owner was about to invite, receiving that role (privilege escalation). | Migration `0004`: users can update only `full_name` (and `role` via owner-only RLS). Invites now resolve users from Supabase Auth, never from `profiles.email`. |
| S2 | Medium | No Content-Security-Policy or Cross-Origin-Opener-Policy. | Strict CSP added (self + your Supabase project only; no third-party scripts, frames or fonts; `object-src 'none'`, `frame-ancestors 'self'`, `upgrade-insecure-requests`); COOP `same-origin`. GA endpoints are added automatically only if analytics is enabled. |
| S3 | Medium | `/api/pv` accepted unlimited anonymous writes with arbitrary paths from any origin. | Same-origin + JSON-only, and only paths that can exist on the site are counted. |
| S4 | Medium | Form timing check was skippable; rate limit trusted a spoofable header, raced, and pooled users with no IP. | Scripted posts without the browser timestamp are dropped; IP taken from the platform header; IPv6 limited per /64; limit also enforced atomically in the database (trigger). |
| S5 | Medium | IP hash used a guessable fallback salt (reversible by brute force). | Keyed HMAC; falls back to a server secret, never a constant. |
| S6 | Medium | Password-reset and invite links were built from the request's `Origin` header (link poisoning). | Always built from `SITE_URL`. |
| S7 | Medium | Lead-notification recipient emails were readable by anyone via the public anon key. | Moved to a server-only column (`site_settings.notify_emails`) with column-level grants. |
| S8 | Low | SVG uploads allowed (can carry script). | SVG removed from the bucket, uploader and server validation. |
| S9 | Low | Media registration trusted client-supplied type, size and path. | Validated on the server (path pattern, allow-listed types, ≤10 MB, sane dimensions). |
| S10 | Low | Markdown allowed images from any site and a loose "internal link" test. | Images only from your media library or site; exact-hostname check for internal links. |
| S11 | Low | Image optimiser would proxy any Supabase project's files. | Pinned to your project. |
| S12 | Low | Portal and announcement links accepted any URL scheme. | Must start with `https://` or `/`. |
| S13 | Low | A stolen admin session could change the password. | Current password required unless the user signed in within the last 15 minutes (invite/reset links). |
| S14 | Low | Form option fields accepted arbitrary text. | Service, budget and timeline must match the offered options. |
| S15 | Low | No length limit on lead notes in the database. | 5,000-character check constraint. |

Already sound: server-only service key; every admin page and server action guarded by role; RLS on every table; Next's built-in CSRF protection for server actions; open-redirect checks on login/callback; CSV-injection escaping in exports; JSON-LD `<` escaping; sanitised Markdown; HSTS, nosniff, frame and referrer headers.

### Privacy & compliance

| # | Sev | Issue | Fix |
|---|---|---|---|
| P1 | **High** | Privacy Policy didn't match the code: claimed the user-agent was hashed (it was stored in plain text), omitted the stored referrer, named no processors, no legal bases, no transfer safeguards, and promised 24-month deletion that nothing performed. | Rewritten: controller identity, exact data collected, GDPR legal bases, processors (Supabase, Vercel, Resend, email provider), WhatsApp disclosure, international transfers, retention, security, and rights for UK/EU, US (incl. California), Canada, Australia and the Middle East. |
| P2 | **High** | Retention promised but not implemented. | `purge_personal_data()` + daily pg_cron job: network hash removed after 30 days, non-client enquiries deleted after 24 months, page-view counts after 25 months. |
| P3 | Medium | Browser user-agent stored with every enquiry (not needed). | No longer stored; referrer stored without query strings. |
| P4 | Medium | Consent checkbox said details are "never shared" (untrue: processors) and wasn't marked required. | Accurate wording, linked to the Privacy Policy, marked required and announced. |
| P5 | Medium | No Cookie Policy. | `/cookies` added: lists every cookie/storage item, explains the cookieless page counter and third-party content. |
| P6 | Medium | No consent mechanism if tracking is ever added. | Consent manager: banner with equal-weight Allow/Reject, nothing loads before a choice, "Cookie settings" in the footer. Active only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set. **No banner is shown today because the site sets no visitor cookies** (not required under GDPR/ePrivacy/PECR). |
| P7 | Low | Terms didn't identify the operator. | Terms and Privacy state TRD is operated by its founder as a sole proprietorship. |

Forms collect only name, email and message as required; company, phone, service, budget and timeline are optional.

### SEO

| # | Sev | Issue | Fix |
|---|---|---|---|
| E1 | **High** | Unknown blog, case study, service and website URLs returned **HTTP 200** (soft 404s), because a site-wide loading screen started streaming before `notFound()`. | Removed that loading file (the top progress bar still gives feedback); real 404s verified. In-layout 404 page added. |
| E2 | **High** | 27 of 34 titles over 60 characters; 20 descriptions over 160. | Title template shortened to "\| TRD"; every page and service title (≤60) and description (120–158) rewritten keyword-first. Dev-time warning for future over-length metadata. |
| E3 | **High** | Pakistan signals in site-wide schema: `+92` telephone in Organization/ContactPoint on every page, and "Urdu" as an available language. | Removed; footer shows "Message us on WhatsApp" instead of the number. |
| E4 | Medium | Service schema hard-coded a 10-country list that contradicted the site and couldn't be edited. | Uses the regions from Admin → Settings everywhere. |
| E5 | Medium | Case studies marked as `CreativeWork` with `sameAs` the client's site (claims the page *is* that site). | Case studies are `Article`s linked to the services used (`about`), with dates and publisher; showcase items use `about: WebSite`. |
| E6 | Medium | Blog `BlogPosting` had no image fallback (required for rich results) and a bare `mainEntityOfPage`. | Image fallback, `@id`, `url`, `isPartOf`, author URL. |
| E7 | Medium | Sitemap claimed every static page changed on every request. | Fixed content date; index pages use their newest item; drops pages canonicalised elsewhere. |
| E8 | Medium | Blog posts and showcase pages linked only to their index and contact. | "Related" services (and articles) on every post; related services on every website page; Insights added to the main navigation. |
| E9 | Medium | CMS pages could have very short descriptions. | Automatic fallback to body text, trimmed to ~155 characters. |
| E10 | Low | 16 service pages repeated the same two FAQ answers in their FAQ schema. | Shared answers still shown but excluded from schema. |
| E11 | Low | `/portals` (a sign-in hub) indexed and in the sitemap. | `noindex`, removed from sitemap. |
| E12 | Low | SVG-only logo in Organization schema; no Apple touch icon. | 512 px PNG logo + 180 px Apple icon. |
| E13 | Low | Non-standard `Host:` line in robots.txt; OG images always declared as 1200×630. | Removed; real dimensions passed for CMS images. |
| E14 | Low | Brand repeated in showcase titles ("… — Website by The Research Desk \| The Research Desk"). | "{Name} Website: Design & Build \| TRD". |

Already sound: absolute canonicals on every page; OG and Twitter cards; breadcrumbs on all inner pages; FAQ schema matches visible FAQs; drafts excluded; 301 map from the old site; one H1 per page; AVIF/WebP images; no hreflang/geo/PKR signals.

### Accessibility (WCAG 2.2 AA)

| # | Sev | Issue | Fix |
|---|---|---|---|
| A1 | **High** | Mobile menu: focus stayed on the page behind it, Tab walked through hidden content, Escape lost focus. | Focus moves into the menu, everything behind is `inert`, Escape returns focus to the menu button. |
| A2 | **High** | Form field borders 1.2:1 against the background (fails 1.4.11, 3:1). | Public and admin fields now 3.6:1. |
| A3 | **High** | Focus rings clipped inside cards (service cards, FAQ items). | Focus rings drawn inside cards. |
| A4 | Medium | Services dropdown: Escape dropped focus; tabbing out left it open. | Focus returns to the trigger; closes on blur. |
| A5 | Medium | WhatsApp button icon 2:1 against its green. | Dark glyph (≈10:1); labelled as opening a new tab; placed in a landmark. |
| A6 | Medium | Form: required fields and consent not announced properly; errors not linked; hint dropped on error; focus sent to a summary; placeholder 4.4:1; field focus outline suppressed. | All fixed: required note, `aria-hidden` stars, linked error IDs, first invalid field focused, placeholder 6.3:1, visible focus outline. |
| A7 | Medium | Admin media dialog had no focus management; uploader focus invisible; half-implemented tab pattern. | Focus moves in, is trapped, and returns; visible focus on uploader; toggle buttons with `aria-pressed`. |
| A8 | Medium | Content outside landmarks (announcement bar, WhatsApp button); comparison table not keyboard-scrollable; empty table header in a post. | Landmarks added; table region focusable and labelled; empty headers get a screen-reader label automatically. |
| A9 | Low | Service cards' link names included every bullet; "View project" without context; arrows read aloud; preview marked `aria-current`; filter changes not announced; no admin skip link; small reorder buttons. | All fixed. |

Contrast of every text colour token was computed and passes 4.5:1 on all surfaces.

### Trust & content

No fake reviews, testimonials, ratings, counters, client/project counts, revenue or performance statistics were found. The following were softened or corrected:

| # | Sev | Issue | Fix |
|---|---|---|---|
| C1 | Medium | "Migration without lost rankings" (a guarantee your Terms disclaim). | "Redirects planned to protect rankings". |
| C2 | Medium | "Usually within the hour on WhatsApp", flat "Reply within one working day". | "We aim to reply within one working day; WhatsApp is usually quicker." |
| C3 | Medium | "Never shared" (untrue given processors). | "Shared only with the people working on your request and the services we use to run it." |
| C4 | Low | "Faster to load, easier to rank", "end the status-update email", "stops answering the same questions", "never dependent on us". | Rephrased as honest intentions ("built for speed and search", "cut down", "fewer", "not locked in"). |
| C5 | Low | Homepage hero mock-up used realistic company names. | Caption now says "Illustrative example, not client data." |
| C6 | Low | Founding year and regions hard-coded on the homepage. | Read from Admin → Settings. |

### Images & licensing

| Asset | Status |
|---|---|
| Fonts (Geist, Geist Mono, Inter) | SIL OFL 1.1, self-hosted. **Licence file added** (`src/fonts/OFL.txt`) as the licence requires. |
| Logo, favicon, Apple icon, OG image | Your own mark, generated in code. No issues. |
| Hero product shot | Built in HTML/CSS, no third-party imagery. |
| Stock photography | **None used.** No attribution obligations. |
| Client website screenshots (Franko Beauty, Shoaib Caterers, ARMs Accounting) | Your own captures of your own work. **Get written permission from each client** before publishing the showcase entries and case studies (the admin already says "Publish only with the client's permission"). |

---

## 2. Owner actions before launch

**Must do**

1. **Run `supabase/migrations/0004_hardening.sql`** in the Supabase SQL Editor. Enable Database → Extensions → **pg_cron** first so the retention job is scheduled. Without this migration, fixes S1, S7 and P2 aren't live.
2. **Set environment variables in production:** `NEXT_PUBLIC_SITE_URL=https://www.theresearchdesks.com` and `IP_HASH_SALT` (run `openssl rand -hex 32`).
3. **Supabase → Authentication:** turn **off** "Allow new users to sign up". Set Redirect URLs to exactly `https://www.theresearchdesks.com/admin-site/auth/callback` (no wildcards). Consider enabling "Secure password change".
4. **Redirect the bare domain to www** (`theresearchdesks.com` → `www.theresearchdesks.com`, 301) in your host's domain settings.
5. **Client permission** for the three showcase sites and case studies (see Images).

**Legal (have a lawyer review; I didn't invent these)**

6. **Governing law and jurisdiction** are not stated in the Terms. Decide which country's law applies.
7. **Business address:** UK and EU rules for online services and the GDPR expect a contact address for the business. Add one (a registered or virtual office is fine) to the Terms, Privacy Policy and footer.
8. **EU/UK representative:** because TRD targets EU and UK clients without an establishment there, GDPR Article 27 (and the UK equivalent) may require an appointed representative. Ask your lawyer whether your volume of processing qualifies for the exemption.
9. **Academic services:** England (Skills and Post-16 Education Act 2022) and Australia (TEQSA Act, as amended in 2020) make it an offence to provide or advertise contract-cheating services to students. The site frames this work as guidance, analysis and editing and states the integrity responsibility. Confirm with counsel that what you actually deliver stays within that framing, particularly for students at English and Australian institutions.
10. Review the Privacy, Cookie, Terms and Refund pages as a whole.

**Confirm these claims are true (keep, edit in Admin, or remove)**

11. Founded 2021 (Settings → founding year; also the footer ©).
12. Clients in the UK, US, Canada, Europe, Australia and the Middle East. Each region should have at least one real client.
13. Delivery timelines (2–4 weeks for automations and websites, 4–10 weeks for a SaaS MVP) and the reply-time aims.
14. "We run our own operations on these systems" (the About page and the portal copy).
15. Partner commission terms (no cap, cash commission) must match your written partner terms. Academic subject coverage must match the specialists you actually have.

**After launch**

16. Submit `https://www.theresearchdesks.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools, and watch Coverage for 404s from old links.
17. Check real-world scores in PageSpeed Insights (field data takes about 28 days).
18. Add your social profiles in Settings (they feed `sameAs` in the Organization schema), and a Twitter/X handle if you have one.
19. Optional: a non-Pakistan virtual number for WhatsApp if you want to remove the +92 signal from `wa.me` links and the contact page entirely.

---

## 3. Structured data now on the site

| Page type | Schema |
|---|---|
| Every page | `Organization` + `ProfessionalService` (with areaServed, knowsAbout, contactPoint, logo), `WebSite` |
| Inner pages | `BreadcrumbList` (with `@id`) |
| Service pages and the Automation, Web Development and Academic hubs | `Service` (provider, areaServed, offer catalogue) + `FAQPage` |
| Home, Contact, Partner, Portals | `FAQPage` |
| Services, Case studies, Websites indexes | `ItemList` |
| Case study | `Article` linked to its `Service`s and the client site |
| Blog post | `BlogPosting` (image, dates, author, publisher, `isPartOf` WebSite) |
| Website showcase item | `CreativeWork` about the client `WebSite` |
| About | `AboutPage` |

## 4. Notes

1. **Files added:** `supabase/migrations/0004_hardening.sql`, `src/app/(site)/cookies/page.tsx`, `src/app/(site)/not-found.tsx`, `src/components/site/ConsentManager.tsx`, `src/lib/consent.ts`, `src/lib/related.ts`, `src/fonts/OFL.txt`, `public/logo-512.png`, `src/app/apple-icon.png`, this report. **Removed:** `src/app/(site)/loading.tsx`.
2. **Analytics:** leave `NEXT_PUBLIC_GA_MEASUREMENT_ID` empty to keep the current cookieless setup with no banner. Setting it turns on the consent banner, the CSP allowances and the Cookie Policy's analytics section automatically.
3. **Performance:** measured in a throttled, shared-CPU sandbox, where runs of the same page varied by up to 10 points. The homepage's extra cost is hydrating a long page. Inlining CSS was tested and made results worse, so it wasn't kept. Expect equal or better numbers from Vercel's edge on real devices; confirm with PageSpeed Insights after deploy.
