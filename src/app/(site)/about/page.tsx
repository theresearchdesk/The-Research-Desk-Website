import { PageHero } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd, SectionHead, SpecList } from "@/components/site/primitives";
import { getSettings } from "@/lib/cms/queries";
import { whatsappLink } from "@/lib/site";
import { absoluteUrl, breadcrumbLd, buildMetadata } from "@/lib/seo";
import { pad2 } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/about",
    title: "About The Research Desk",
    description:
      "How The Research Desk grew from running its own operations on automated systems into building automation, software and websites for other businesses.",
  });
}

const refusals = [
  "Start building before a written scope has been approved.",
  "Recommend software you don't need, including our own.",
  "Keep your code, accounts or data in our name.",
  "Publish reviews, statistics or results we can't verify.",
];

export default async function AboutPage() {
  const settings = await getSettings();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ];
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            url: absoluteUrl("/about"),
            mainEntity: { "@id": `${absoluteUrl("/")}#organization` },
          },
        ]}
      />
      <PageHero
        crumbs={crumbs}
        label="About TRD"
        title="We learned to build systems by running on them."
        lede="The Research Desk started in 2021 as a research and academic practice. Running it meant coordinating clients, specialists, deadlines, files and payments across countries and time zones, so we built the software to do it."
      />

      <section aria-labelledby="story" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="label border-t border-white/10 pt-4 text-gold-ink">§ 01 · Story</p>
          </div>
          <div className="prose-trd lg:col-span-7">
            <h2 id="story" className="!mt-0 text-h2 text-ink">
              From a research desk to a systems practice
            </h2>
            <p>
              Our first system wasn&apos;t for a client. It was for us: a Google Sheets and Apps Script operation with separate portals for clients, for our
              research specialists and for administration, plus automated deadline reminders, status notifications and PDF invoices generated straight from
              the records.
            </p>
            <p>
              It worked, and other business owners started asking how. Agencies wanted the same portals. Shops wanted the same invoicing. Service companies
              wanted the same reminders. Automation, internal software and web development grew from a side capability into the core of what TRD does.
            </p>
            <p>
              We still run on our own work, and we&apos;re currently moving our own operations from Apps Script to a Next.js and Supabase platform, the same
              migration path we recommend to clients who outgrow spreadsheets. When we advise you on it, we&apos;re describing a road we&apos;re on.
            </p>
            <p>
              Research and academic support continues as a secondary practice, run with the same standards of confidentiality and process.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="facts" className="section bg-paper-2">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="label border-t border-white/10 pt-4 text-gold-ink">§ 02 · Facts</p>
          </div>
          <div className="lg:col-span-7">
            <h2 id="facts" className="text-h2 text-ink">
              The short version
            </h2>
            <div className="mt-10">
              <SpecList
                items={[
                  { k: "Founded", v: String(settings.foundingYear) },
                  { k: "Founder", v: `${settings.founder.name}, ${settings.founder.role}` },
                  { k: "Focus", v: "Business automation, internal systems, client portals, SaaS and web development" },
                  { k: "Also", v: "Research consulting and academic support" },
                  { k: "Clients in", v: settings.regions.join(", ") },
                  { k: "Works", v: "Remotely, with calls scheduled in your working hours" },
                  { k: "Contact", v: settings.contact.email },
                  { k: "WhatsApp", v: <a href={whatsappLink(settings.contact.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">{settings.contact.whatsappDisplay}</a> },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="refuse" className="section">
        <div className="wrap">
          <SectionHead index="03" label="Standards" title={<span id="refuse">Things we won&apos;t do</span>} intro="Trust is easier to earn with commitments than with claims. These are ours." />
          <ol className="mt-14 grid gap-4 md:grid-cols-2 col-indent">
            {refusals.map((r, i) => (
              <li key={r} data-spotlight className="card card-hover reveal grid grid-cols-[2.5rem_1fr] p-6 text-[1.04rem] leading-relaxed text-ink">
                <span className="label pt-1.5 text-gold-ink">{pad2(i + 1)}</span>
                {r}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand title="Talk to the people who'd build it." whatsapp={settings.contact.whatsapp} />
    </>
  );
}
