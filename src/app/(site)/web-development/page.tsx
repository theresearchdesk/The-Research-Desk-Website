import { HubPage } from "@/components/site/HubPage";
import { CTA } from "@/lib/cta";
import { SectionHead, ArrowLink } from "@/components/site/primitives";
import { WebsiteIndex } from "@/components/site/WebsiteIndex";
import { toIndexItems } from "@/components/site/website-items";
import { getCaseStudies, getFaqs, getSettings, getWebsites } from "@/lib/cms/queries";
import { buildMetadata } from "@/lib/seo";
import { services, servicesInGroup } from "@/lib/services";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/web-development",
    title: "Web Development Services",
    description:
      "Web development built in code: fast, SEO-ready company websites, e-commerce and database-backed web applications with an admin panel your team controls.",
  });
}

const faqsCode = [
  {
    id: "w1",
    question: "What's the difference between a website and a web application?",
    answer_md:
      "A website mostly publishes information and captures enquiries. A web application lets signed-in users create and change data: orders, bookings, projects, accounts. Many of our builds are both: a public site with an application and admin behind it.",
  },
  {
    id: "w2",
    question: "Will we lose our Google rankings when the site is rebuilt?",
    answer_md:
      "Not if the migration is handled properly. We map every existing URL to its new equivalent with permanent redirects, keep what ranks, and resubmit the sitemap at launch.",
  },
  {
    id: "w3",
    question: "Where is the site hosted and who pays for it?",
    answer_md:
      "Hosting (typically Vercel) and the database (typically Supabase) are set up in your name. Small sites usually fit on free or low-cost tiers; we tell you the expected running cost before you approve the build.",
  },
  {
    id: "w4",
    question: "How long does a website take to build?",
    answer_md: "Most company websites take 2–4 weeks from approved scope to launch. E-commerce and web applications take longer; your scope states the timeline.",
  },
  {
    id: "w5",
    question: "Can we update the website ourselves?",
    answer_md:
      "Yes. Pages, case studies, portfolio items, blog posts, FAQs, images and SEO fields are edited from a secure admin panel, with roles for each team member.",
  },
  {
    id: "w6",
    question: "Will the site work well on phones?",
    answer_md: "Yes. Every page is designed and tested for mobile first, and checked for speed and accessibility before launch.",
  },
  {
    id: "w7",
    question: "Do you redesign existing websites?",
    answer_md:
      "Yes. We review what currently brings you traffic and enquiries, keep what works, redirect every old URL and rebuild the rest, to protect the rankings you already have.",
  },
  {
    id: "w8",
    question: "What does it cost to run afterwards?",
    answer_md:
      "Hosting, database and domain costs depend on the size of the site. Many company sites run on free or low-cost plans. We tell you the expected monthly cost before you approve the build.",
  },
];

export default async function WebDevelopmentPage() {
  const [work, websites, cmsFaqs, settings] = await Promise.all([
    getCaseStudies(),
    getWebsites({ limit: 5 }),
    getFaqs("web-development"),
    getSettings(),
  ]);
  const slugs = new Set(servicesInGroup("web").map((s) => s.slug));
  const hubServices = [...servicesInGroup("web"), ...services.filter((s) => s.slug === "admin-panel-development")];

  return (
    <HubPage
      path="/web-development"
      crumbName="Web Development"
      label="03 · Web"
      title="Websites and web applications, engineered rather than assembled."
      lede="Built in code, not page builders, with page speed and technical SEO treated as requirements, and handed over with an admin panel so your team edits content without a developer."
      serviceType="Web development"
      services={hubServices}
      thesis={{
        heading: "A website is a system, not a brochure",
        points: [
          { title: "Speed is a requirement", body: "Server rendering, optimised images, self-hosted fonts and minimal JavaScript, measured against a performance budget before launch." },
          { title: "SEO starts at the sitemap", body: "URL structure, heading hierarchy, internal links and schema markup are designed with the information architecture, not bolted on." },
          { title: "Your team edits it", body: "Pages, portfolio items, case studies, blog posts, FAQs and SEO fields are managed from a secure admin with roles." },
          { title: "Leads land in your database", body: "Enquiries are stored, tracked through a pipeline and notified to the right person, not lost in an inbox." },
        ],
      }}
      comparison={{
        caption: "Page builder or custom build?",
        columns: ["Theme / page builder", "Custom build (our default)"],
        rows: [
          { label: "Speed", cells: ["Heavy scripts and plugins; often slow on mobile", "Only the code the page needs; fast by default"] },
          { label: "Editing", cells: ["Flexible, but easy to break layout and consistency", "Structured fields that keep design and SEO intact"] },
          { label: "Security", cells: ["Plugin updates are a constant exposure", "Small surface area, no third-party plugins"] },
          { label: "Fit", cells: ["Good for simple brochure sites on a tight budget", "Sites that need to rank, convert and connect to systems"] },
        ],
      }}
      work={work.filter((c) => c.service_slugs.some((s) => slugs.has(s)))}
      faqs={[...faqsCode, ...cmsFaqs]}
      whatsapp={settings.contact.whatsapp}
      cta={CTA.web}
    >
      {websites.length > 0 && (
        <section aria-labelledby="showcase" className="section border-t border-paper-line">
          <div className="wrap">
            <SectionHead label="Showcase" title={<span id="showcase">Recent websites</span>} />
            <div className="mt-14">
              <WebsiteIndex items={toIndexItems(websites)} />
            </div>
            <div className="mt-10">
              <ArrowLink href="/websites" className="text-ink">
                See every website we&apos;ve built
              </ArrowLink>
            </div>
          </div>
        </section>
      )}
    </HubPage>
  );
}
