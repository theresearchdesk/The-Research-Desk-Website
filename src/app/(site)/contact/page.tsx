import { CTA } from "@/lib/cta";
import { WhatsAppIcon } from "@/components/site/primitives";
import { FaqList, PageHero } from "@/components/site/blocks";
import { LeadForm } from "@/components/site/LeadForm";
import { JsonLd } from "@/components/site/primitives";
import { getFaqsOrDefault, getSettings } from "@/lib/cms/queries";
import { breadcrumbLd, buildMetadata, faqLd } from "@/lib/seo";
import { serviceInterestOptions } from "@/lib/services";
import { whatsappLink } from "@/lib/site";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/contact",
    title: "Contact TRD: Start a Project",
    description:
      "Tell us what you do by hand today and what a good result looks like. We reply with questions or a written scope. The first conversation is free.",
  });
}

export default async function ContactPage() {
  const [settings, faqs] = await Promise.all([getSettings(), getFaqsOrDefault("contact")]);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(faqs)]} />
      <PageHero
        crumbs={crumbs}
        label="Start a project"
        title="Tell us what's slowing the business down."
        lede="A few sentences is enough. We'll reply with questions or a suggested next step, not a sales sequence."
      />
      <section className="section">
        <div className="wrap grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-8">
              <h2 className="label text-ink-3">Quickest: start on WhatsApp</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {(["automation", "software", "web", "consulting"] as const).map((k) => (
                  <li key={k}>
                    <a
                      href={whatsappLink(settings.contact.whatsapp, CTA[k].message())}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-[0.9rem] text-ink transition-colors hover:border-accent/50 hover:bg-white/[0.06]"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-[#4ade80]" />
                      {CTA[k].offer}
                      <span className="sr-only"> (opens WhatsApp in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[0.9rem] text-ink-3">Or send the details below and we&apos;ll reply by email.</p>
            </div>
            <h2 className="sr-only">Project form</h2>
            <>
              <div data-spotlight className="card p-6 sm:p-8"><LeadForm
                form="contact"
                services={serviceInterestOptions}
                budgets={settings.forms.budgets}
                timelines={settings.forms.timelines}
              /></div>
            </>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9" aria-labelledby="direct">
            <h2 id="direct" className="label border-t border-white/10 pt-4 text-ink-3">
              Direct
            </h2>
            <dl className="mt-6 space-y-6">
              <div>
                <dt className="label text-ink-3">Email</dt>
                <dd className="mt-1.5">
                  <a href={`mailto:${settings.contact.email}`} className="font-display text-[1.25rem] font-semibold tracking-[-0.02em] text-ink underline decoration-accent decoration-2 underline-offset-4">
                    {settings.contact.email}
                  </a>
                  <p className="mt-1 text-[0.9rem] text-ink-3">We aim to reply within one working day.</p>
                </dd>
              </div>
              <div>
                <dt className="label text-ink-3">WhatsApp</dt>
                <dd className="mt-1.5">
                  <a href={whatsappLink(settings.contact.whatsapp, CTA.general.message())} target="_blank" rel="noopener noreferrer" className="font-display text-[1.25rem] font-semibold tracking-[-0.02em] text-ink underline decoration-accent decoration-2 underline-offset-4">
                    {settings.contact.whatsappDisplay}
                  </a>
                  <p className="mt-1 text-[0.9rem] text-ink-3">Fastest for quick questions during working hours.</p>
                </dd>
              </div>
            </dl>
            <div className="mt-12 border-t border-white/10 pt-4">
              <h2 className="label text-ink-3">What happens next</h2>
              <ol className="mt-5 space-y-4">
                {[
                  "We read your message and reply with questions or a time to talk.",
                  "A short call or exchange to understand the process and see real examples.",
                  "A written scope with deliverables, timeline and fixed price. You decide.",
                ].map((t, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] text-[0.95rem] leading-relaxed text-ink-2">
                    <span className="label pt-1 text-gold-ink">0{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>
      {faqs.length > 0 && (
        <section aria-labelledby="faq" className="border-t border-paper-line bg-paper-2">
          <div className="wrap grid gap-10 py-20 lg:grid-cols-12">
            <h2 id="faq" className="text-h2 text-ink lg:col-span-4">
              Before you write
            </h2>
            <div className="lg:col-span-8">
              <FaqList faqs={faqs} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
