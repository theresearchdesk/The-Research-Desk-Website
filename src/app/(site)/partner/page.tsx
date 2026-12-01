import { FaqList, PageHero } from "@/components/site/blocks";
import { LeadForm } from "@/components/site/LeadForm";
import { JsonLd, SectionHead } from "@/components/site/primitives";
import { getFaqsOrDefault } from "@/lib/cms/queries";
import { breadcrumbLd, buildMetadata, faqLd } from "@/lib/seo";
import { pad2 } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/partner",
    title: "Partner With Us: Referral & Agency Partners",
    description:
      "Refer clients or white-label automation, software and web development with TRD. Written scopes, fixed prices and NDAs for agency partners.",
  });
}

const tracks = [
  {
    key: "referral",
    name: "Referral partners",
    for: "Consultants, accountants, freelancers, clients and anyone who hears “we're drowning in spreadsheets”.",
    points: [
      "Introduce a business that needs automation, software or a website, or an organisation that needs research consulting.",
      "You earn a cash commission once the project you referred is completed and paid. Not store credit, not a discount.",
      "No cap on the number of referrals or the amount you can earn.",
      "Payouts by bank transfer, Wise or Remitly.",
    ],
  },
  {
    key: "agency",
    name: "Agency & delivery partners",
    for: "Marketing, design and IT agencies whose clients ask for automation, integrations or internal tools.",
    points: [
      "We scope and build the systems work behind your client relationship, under NDA.",
      "You keep the client relationship; we deliver documented, handover-ready work.",
      "Written scope and fixed price per project, so you can quote with confidence.",
      "Ideal for Google Workspace automation, portals, dashboards and Next.js builds.",
    ],
  },
];

export default async function PartnerPage() {
  const faqs = await getFaqsOrDefault("partner");
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Partner with us", path: "/partner" },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(faqs)]} />
      <PageHero
        crumbs={crumbs}
        label="Partnerships"
        title="Send us the right projects. Share in the result."
        lede="Two ways to work with TRD: introduce clients and earn a commission on completed work, or bring us in as the delivery team behind your agency."
      />

      <section aria-labelledby="tracks" className="section">
        <div className="wrap">
          <SectionHead index="01" label="Tracks" title={<span id="tracks">Choose how you&apos;d like to partner</span>} />
          <div className="mt-14 grid gap-4 lg:grid-cols-2">
            {tracks.map((t, i) => (
              <article key={t.key} data-spotlight className="card card-hover reveal flex flex-col p-8 sm:p-10">
                <p className="label text-gold">Track {pad2(i + 1)}</p>
                <h3 className="mt-4 text-h2 text-ink">{t.name}</h3>
                <p className="mt-3 text-[0.98rem] text-ink-3">{t.for}</p>
                <ul className="mt-8 space-y-4 border-t border-paper-line pt-6">
                  {t.points.map((p) => (
                    <li key={p} className="grid grid-cols-[1.5rem_1fr] text-[1rem] leading-relaxed text-ink-2">
                      <span className="mt-3 h-px w-3 bg-accent" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="apply" className="section bg-paper-2">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="label border-t border-white/10 pt-4 text-gold-ink">§ 02</p>
            <h2 id="apply" className="mt-5 text-h2 text-ink">
              Apply to partner
            </h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-ink-2">
              Tell us who you work with and how you&apos;d like to partner. We&apos;ll reply with the terms and your referral identifier.
            </p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <>
              <div data-spotlight className="card p-6 sm:p-8"><LeadForm
                form="partner"
                partnerTypes={["Referral partner", "Agency / delivery partner", "Not sure yet"]}
                submitLabel="Send application"
                messageLabel="About you and your clients"
                messagePlaceholder="Who you work with, what kind of projects you see, and how you'd like to partner."
              /></div>
            </>
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section aria-labelledby="faq" className="section">
          <div className="wrap">
            <SectionHead index="03" label="FAQ" title={<span id="faq">Partner questions</span>} />
            <div className="mt-12 col-indent">
              <FaqList faqs={faqs} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
