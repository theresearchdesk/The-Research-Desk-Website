# Analytics & SEO Setup: theresearchdesks.com

Google Analytics measures what visitors do after they arrive. It does not affect rankings.

What moves rankings is Google Search Console (telling Google about the site and fixing what it reports), content that answers buyer searches, internal links, reviews and links from other sites. This guide covers all of them in the order to do them.

---

## Part 1: Google Search Console (most important, do on launch day)

### 1. Add the property

- Go to search.google.com/search-console, then Add property.
- Choose **Domain** and enter `theresearchdesks.com`. This covers www, non-www, http and https in one.
- Google gives you a TXT record. Add it at your domain registrar (or Vercel → Domains → DNS if Vercel manages DNS) as type `TXT`, name `@`, and the value Google gives you.
- Click Verify. DNS can take anywhere from minutes to a few hours.

### 2. Submit the sitemap

- Sitemaps → enter `https://www.theresearchdesks.com/sitemap.xml` → Submit.
- The sitemap updates itself whenever you publish a case study, article or website in `/admin-site`.

### 3. Request indexing for the key pages

- URL Inspection → paste each URL → Request indexing. There is a daily limit of about 10, so spread it over a few days.
- **Day 1:**
  - `/`
  - `/automation`
  - `/services/google-sheets-automation`
  - `/services/google-apps-script-development`
  - `/services/client-portal-development`
  - `/services/dashboard-development`
  - `/services/admin-panel-development`
  - `/web-development`
  - `/case-studies`
  - `/contact`
- **Day 2:** the remaining service pages.
- **Day 3:** each case study and article.

### 4. Check after 3–7 days

- **Pages report (Indexing → Pages):**
  - "Page with redirect" for old URLs is **expected and fine**. The 301 redirects pass the old rankings to the new pages.
  - "Not found (404)" means an old URL has no redirect. Send me the list and I'll add redirects.
  - "Crawled – currently not indexed" on a service page means the page needs more unique content or more internal links to it.
- **Core Web Vitals and HTTPS reports:** should be all green.
- **Enhancements → Breadcrumbs:** should show as valid. For the other structured data (Organization, Service, FAQ, Article), test any page at search.google.com/test/rich-results.
  - Google no longer shows FAQ drop-downs in results for most businesses, but the FAQ markup still helps Google and AI assistants understand the page.

### 5. Weekly habit (15 minutes)

- Open Performance → Search results → Queries, set to the last 28 days, and sort by **Impressions**.
- **High impressions, low CTR:** the title or description isn't compelling. Edit it in `/admin-site` → SEO, or in the item's SEO fields.
- **Position 8–20:** the page is close. Add a section that answers that exact query, add an FAQ, and link to the page from 2–3 related pages.
- **A query with no matching page:** that's a new page from the roadmap in `GROWTH-COMPLIANCE-AUTHORITY-REVIEW.md`.

### 6. Link Search Console to Analytics

In GA4: Admin → Product links → Search Console links. You then see search queries next to conversions.

---

## Part 2: Bing Webmaster Tools (5 minutes)

- Go to bing.com/webmasters, choose **Import from Google Search Console**, and it copies everything.
- Bing also powers DuckDuckGo, Yahoo, and the search results used by ChatGPT and Copilot, so it matters more than its market share suggests.

---

## Part 3: Google Analytics 4

### 1. Create the property

- Go to analytics.google.com → Admin → Create → Property.
  - Name: **The Research Desk**.
  - Time zone and currency: your choice.
  - Industry: Business & Industrial.
  - Objective: **Generate leads**.
- Data stream → Web → `https://www.theresearchdesks.com` → stream name "Website".
- Leave **Enhanced measurement** ON. It covers page views (including page changes within the site), scrolls, outbound clicks and file downloads.
- Copy the **Measurement ID** (`G-XXXXXXXXXX`).

### 2. Turn it on in the website

- Vercel → Settings → Environment Variables → add `NEXT_PUBLIC_GA_MEASUREMENT_ID` = your `G-…` ID (Production and Preview).
- Redeploy.
- What happens automatically:
  - The cookie banner appears, because the site now uses analytics cookies.
  - GA loads only after a visitor clicks Accept or allows Analytics.
  - The Cookie Policy and Privacy Policy list Google Analytics.
  - The security policy allows Google's domains.
- **Expect lower numbers than reality.** Many UK and EU visitors decline cookies. That's normal and legally required. Your cookieless page counter in `/admin-site` → Analytics still counts everyone.

**Old GA ID:** the old site used `G-WYF8ZG8B6M`. Reuse it to keep your history in one place, or create a fresh property for a clean start. Reusing it is recommended.

### 3. Key events (conversions): already built into the site

These events are sent automatically once a visitor has allowed analytics:

| Event | When | Useful parameters |
|---|---|---|
| `whatsapp_click` | Any WhatsApp button or link (hero, CTA bands, floating button, footer) | `page_path`, `link_text` (e.g. "Get a free automation assessment") |
| `generate_lead` | Contact or partner form sent successfully | `method` (`contact_form` / `partner_form`), `service` |
| `email_click` | Any email link | `page_path` |
| `phone_click` | Any phone link | `page_path` |

In GA4, go to Admin → Events. The events appear within about 24 hours of the first click. Toggle **Mark as key event** on `whatsapp_click` and `generate_lead`.

Then register the parameters so you can report on them. Go to Admin → Custom definitions → Create custom dimension, scope **Event**, and add:

- `link_text`: shows which CTA wording converts.
- `method`
- `service`

### 4. Useful reports to build (Explore → Free form)

- **Which pages produce leads:** rows = Page path; values = Key events; filter Event name = `whatsapp_click` or `generate_lead`.
- **Which CTA wording works:** rows = `link_text`; values = Event count.
- **Where leads come from:** rows = Session source / medium; values = Key events.
- **Organic landing pages:** Reports → Engagement → Landing page, filtered by Session default channel group = Organic Search.

### 5. Recommended GA4 settings

- **Admin → Data retention:** set to 14 months. The default is 2.
- **Admin → Data filters:** internal traffic.
  - Admin → Data streams → Configure tag settings → Define internal traffic → add your office or home IP.
  - Then activate the filter so your own visits aren't counted.
- **Admin → Data collection:**
  - Leave Google signals OFF. The site already disables it, and it needs extra consent.
  - Leave granular location and device data at the defaults.
- **Referral exclusions:** Configure tag settings → List unwanted referrals → add `script.google.com` and `googleusercontent.com`, so returns from the portals don't count as new visits.

---

## Part 4: Google Business Profile (big for trust and local and brand search)

- Complete every field:
  - Categories: primary **Software company**. Secondary: Website designer, Computer consultant, Business management consultant.
  - Services list: mirror your service pages.
  - Description.
  - Opening hours.
  - Website: `https://www.theresearchdesks.com`.
  - WhatsApp chat button.
- Upload real photos: team, workspace, screenshots of systems you built.
- Post a Google update twice a month: a new case study or a short tip, with a link to the page.
- **Reviews are the single biggest factor here.** Ask every happy client for a Google review with a direct link: Business Profile → Ask for reviews. Reply to every review.
- The Maps link is already in the site's Organization schema. You added it in Settings.

---

## Part 5: What's already done on the site (no action needed)

- **Page tags:** unique titles and meta descriptions on every page, canonical URLs, and Open Graph and Twitter images.
- **Structured data:**
  - Organization, WebSite and Service on the service pages.
  - FAQPage on pages with FAQs.
  - BreadcrumbList.
  - Article on the blog.
  - Article on case studies.
  - CreativeWork on the websites showcase.
- **Crawling and indexing:**
  - A sitemap that updates automatically, plus `robots.txt`.
  - The admin and portals are hidden from Google.
  - 301 redirects from every old URL, so existing rankings carry over.
  - One www address. Make sure the bare domain redirects to www in Vercel → Domains.
- **Page quality:** fast static pages, image optimisation (AVIF/WebP), mobile layout, accessibility (0 axe violations), and HTTPS with security headers.
- **Internal links:** service ↔ case study ↔ article links, breadcrumbs and a related-services block.
- **Content:** location-neutral, so there are no signals limiting you to one country.

---

## Part 6: What actually grows rankings (ongoing)

1. **New pages from the roadmap.** Aim for about 2 a month, each targeting one real buyer search (e.g. "google sheets dashboard developer", "apps script web app", "client portal for small business"). Start with the CRITICAL list in the review doc.
2. **Case studies.** One per service you want to rank for. Include real numbers, screenshots and the problem in the client's words. Tag the related services so they show on those service pages.
3. **Refresh instead of rewriting.** Every 3 months, update your top 10 pages with new screenshots, an extra FAQ and current tools. Google rewards pages that are kept up to date.
4. **Links from other sites** (quality over quantity):
   - Directory profiles: Clutch, GoodFirms, DesignRush, Upwork/Fiverr profile links, and LinkedIn company page.
   - Google Workspace community and Stack Overflow answers on Apps Script, with a link where genuinely useful.
   - Client websites: a "Website by The Research Desk" footer link, with the client's permission.
   - Guest articles on accounting, operations and small-business blogs, linking to a matching solution page.
   - Never buy links or use link-exchange schemes. They can get the site penalised.
5. **Consistent business name everywhere.** Use "The Research Desk", with the same website, email and WhatsApp on Google Business Profile, LinkedIn, directories and invoices.
6. **Avoid:**
   - Auto-generated articles.
   - Location landing pages ("Apps Script developer London", "…Manchester", …).
   - Keyword-stuffed titles.
   - Academic blog content.
   - Fake reviews.

---

## Part 7: Timeline to expect

| When | What you'll see |
|---|---|
| Week 1 | Pages indexed; redirects recognised |
| Weeks 2–6 | Rankings fluctuate while Google re-evaluates the new site. This is normal after a redesign, so don't change URLs during this period |
| Months 2–3 | Impressions rise for service keywords, and the first organic leads |
| Months 4–12 | Steady growth as roadmap pages, case studies and reviews add up |

---

## Checklist

**Launch day**

- [ ] Search Console domain property verified
- [ ] Sitemap submitted
- [ ] Indexing requested for the top 10 pages
- [ ] Bing imported from Search Console
- [ ] Bare domain → www redirect in Vercel

**Once you want GA**

- [ ] `NEXT_PUBLIC_GA_MEASUREMENT_ID` set and redeployed
- [ ] Data retention set to 14 months
- [ ] Internal traffic filter set up
- [ ] Referral exclusions added
- [ ] `whatsapp_click` and `generate_lead` marked as key events
- [ ] `link_text`, `method` and `service` custom dimensions created
- [ ] Search Console linked to GA4

**Monthly**

- [ ] 2 new roadmap pages or case studies
- [ ] Search Console query review
- [ ] 2 Google Business Profile posts
- [ ] Review requests to recent clients
