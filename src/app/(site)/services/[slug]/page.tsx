import Link from "next/link";
import { whatsappLink } from "@/lib/site";
import { CTA } from "@/lib/cta";
import { notFound } from "next/navigation";
import { CaseStudyRow, FaqList, PageHero } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { Arrow, JsonLd, SectionHead, Tag } from "@/components/site/primitives";
import { getCaseStudies, getFaqs, getSettings } from "@/lib/cms/queries";
import { breadcrumbLd, buildMetadata, faqLd, serviceLd } from "@/lib/seo";
import { groupByKey, serviceBySlug, services } from "@/lib/services";
import { commonServiceFaqs, serviceFaqs } from "@/lib/service-faqs";
import { pad2 } from "@/lib/utils";

export const revalidate = 3600;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) return {};
  return buildMetadata({ path: `/services/${s.slug}`, title: s.metaTitle, description: s.metaDescription });
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) notFound();
  const group = groupByKey(s.group);
  const cta = CTA[s.group];

  const [allWork, cmsFaqs, settings] = await Promise.all([getCaseStudies(), getFaqs(`service:${s.slug}`), getSettings()]);
  const work = allWork.filter((c) => c.service_slugs.includes(s.slug)).slice(0, 3);
  const faqs = [
    ...[...s.faqs, ...(serviceFaqs[s.slug] ?? [])].map((f, i) => ({ id: `code-${i}`, question: f.q, answer_md: f.a })),
    ...cmsFaqs.map((f) => ({ id: f.id, question: f.question, answer_md: f.answer_md })),
    ...commonServiceFaqs.map((f, i) => ({ id: `common-${i}`, question: f.q, answer_md: f.a })),
  ];
  const related = s.related.map(serviceBySlug).filter((x): x is NonNullable<typeof x> => Boolean(x));

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: s.name, path: `/services/${s.slug}` },
  ];

  let n = 0;
  const idx = () => pad2(++n);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          serviceLd({
            name: s.name,
            description: s.metaDescription,
            path: `/services/${s.slug}`,
            serviceType: s.name,
            offers: s.deliverables.map((d) => d.title),
            regions: settings.regions,
          }),
          // The shared pricing/ownership answers appear on every service page, so they're
          // left out of the structured data to keep each page's FAQ schema unique.
          faqLd(faqs.filter((f) => !f.id.startsWith("common-"))),
        ]}
      />
      <PageHero crumbs={crumbs} label={`${group.index} · ${group.name}`} title={s.h1} lede={s.lede}>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <a href={whatsappLink(settings.contact.whatsapp, cta.message(s.name))} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
            {cta.offer} <Arrow />
            <span className="sr-only"> (opens WhatsApp in a new tab)</span>
          </a>
          <Link href={`/contact?service=${encodeURIComponent(s.name)}`} className="btn btn-line-light">
            Send a written brief
          </Link>
        </div>
        <p className="mt-4 text-[0.88rem] text-mist-3">Free first conversation · No obligation · You own the code</p>
      </PageHero>

      {s.signals.length > 0 && (
        <section aria-labelledby="signals" className="section">
          <div className="wrap">
            <SectionHead index={idx()} label="Is this you?" title={<span id="signals">You&apos;re likely in the right place if…</span>} />
            <ul className="card reveal mt-12 col-indent">
              {s.signals.map((sig, i) => (
                <li key={i} className="grid grid-cols-[2.5rem_1fr] border-b border-white/[0.06] px-6 py-5 text-[1.04rem] leading-relaxed text-ink last:border-0">
                  <span className="label pt-1.5 text-gold-ink">{pad2(i + 1)}</span>
                  {sig}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[1rem] text-ink-2 col-indent">
              Sound familiar?{" "}
              <a href={whatsappLink(settings.contact.whatsapp, cta.message(s.name))} target="_blank" rel="noopener noreferrer" className="link-arrow text-ink underline-offset-4 hover:underline">
                Tell us which one on WhatsApp <Arrow />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              and we&apos;ll suggest where to start.
            </p>
          </div>
        </section>
      )}

      <section aria-labelledby="deliverables" className="section bg-paper-2">
        <div className="wrap">
          <SectionHead index={idx()} label="Deliverables" title={<span id="deliverables">What we build</span>} />
          <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {s.deliverables.map((d, i) => (
              <li key={d.title} data-spotlight className="card card-hover reveal grid grid-cols-[2.5rem_1fr] p-6">
                <span className="label pt-2 text-gold-ink">{pad2(i + 1)}</span>
                <div>
                  <h3 className="text-h3 text-ink">{d.title}</h3>
                  <p className="mt-2 text-[0.98rem] leading-relaxed text-ink-2">{d.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="approach" className="section blueprint">
        <div className="wrap">
          <SectionHead tone="light" index={idx()} label="Approach" title={<span id="approach">How we build it</span>} />
          <div className="mt-14 grid gap-12 lg:grid-cols-12">
            <ol className="border-t border-navy-line lg:col-span-8 lg:col-start-4">
              {s.approach.map((a) => (
                <li key={a.title} className="grid gap-2 border-b border-navy-line py-7 sm:grid-cols-[14rem_1fr] sm:gap-8">
                  <h3 className="font-display text-[1.25rem] leading-snug text-mist">{a.title}</h3>
                  <p className="text-[0.98rem] leading-relaxed text-mist-2">{a.body}</p>
                </li>
              ))}
            </ol>
          </div>
          {s.stack.length > 0 && (
            <div className="mt-14 col-indent">
              <p className="label text-mist-3">Typical stack</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {s.stack.map((t) => (
                  <li key={t}>
                    <Tag tone="light">{t}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {work.length > 0 && (
        <section aria-labelledby="work" className="section">
          <div className="wrap">
            <SectionHead index={idx()} label="Proof" title={<span id="work">Related case studies</span>} />
            <div className="mt-12 border-t border-white/10">
              {work.map((cs, i) => (
                <CaseStudyRow key={cs.id} cs={cs} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section aria-labelledby="faq" className="section border-t border-paper-line">
          <div className="wrap">
            <SectionHead index={idx()} label="FAQ" title={<span id="faq">Questions about {s.name.toLowerCase()}</span>} />
            <div className="mt-12 col-indent">
              <FaqList faqs={faqs} />
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related" className="border-t border-paper-line bg-paper-2">
          <div className="wrap py-16">
            <h2 id="related" className="label text-ink-3">
              Often combined with
            </h2>
            <ul className="mt-6 grid gap-x-10 border-t border-white/10 md:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/services/${r.slug}`} className="group flex items-center justify-between border-b border-paper-line py-5 font-display text-[1.3rem] text-ink">
                    {r.name}
                    <Arrow className="text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand
        title={`Ready to talk about ${s.name.toLowerCase()}?`}
        body={cta.body}
        whatsapp={settings.contact.whatsapp}
        waLabel={cta.offer}
        waMessage={cta.message(s.name)}
        briefHref={`/contact?service=${encodeURIComponent(s.name)}`}
      />
    </>
  );
}
