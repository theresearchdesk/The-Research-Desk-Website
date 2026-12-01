import Link from "next/link";
import type { CtaCopy } from "@/lib/cta";
import { whatsappLink } from "@/lib/site";
import { CaseStudyRow, FaqList, PageHero, ProcessSteps } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { Arrow, JsonLd, SectionHead } from "@/components/site/primitives";
import type { CaseStudy } from "@/lib/cms/types";
import { breadcrumbLd, faqLd, serviceLd } from "@/lib/seo";
import type { Service } from "@/lib/services";
import { pad2 } from "@/lib/utils";

export interface Comparison {
  caption: string;
  columns: string[];
  rows: Array<{ label: string; cells: string[] }>;
}

export function HubPage(props: {
  path: string;
  crumbName: string;
  label: string;
  title: string;
  lede: string;
  serviceType: string;
  services: Service[];
  thesis: { heading: string; points: Array<{ title: string; body: string }> };
  comparison?: Comparison;
  work: CaseStudy[];
  faqs: Array<{ id: string; question: string; answer_md: string }>;
  whatsapp: string;
  /** Which conversion offer to use (see lib/cta.ts). */
  cta: CtaCopy;
  children?: React.ReactNode;
}) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: props.crumbName, path: props.path },
  ];
  let n = 0;
  const idx = () => pad2(++n);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          serviceLd({ name: props.crumbName, description: props.lede, path: props.path, serviceType: props.serviceType, offers: props.services.map((s) => s.name) }),
          faqLd(props.faqs),
        ]}
      />
      <PageHero crumbs={crumbs} label={props.label} title={props.title} lede={props.lede}>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <a href={whatsappLink(props.whatsapp, props.cta.message())} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
            {props.cta.offer} <Arrow />
            <span className="sr-only"> (opens WhatsApp in a new tab)</span>
          </a>
          <a href="#services" className="btn btn-line-light">
            Browse services
          </a>
        </div>
        <p className="mt-4 text-[0.88rem] text-mist-3">Free first conversation · No obligation · You own the code</p>
      </PageHero>

      <section aria-labelledby="thesis" className="section">
        <div className="wrap">
          <SectionHead index={idx()} label="Point of view" title={<span id="thesis">{props.thesis.heading}</span>} />
          <ol className="mt-14 grid gap-4 md:grid-cols-2 col-indent">
            {props.thesis.points.map((p, i) => (
              <li key={p.title} data-spotlight className="card card-hover reveal p-7">
                <span className="label text-gold">{pad2(i + 1)}</span>
                <h3 className="mt-3 text-h3 text-ink">{p.title}</h3>
                <p className="mt-2 text-[0.98rem] leading-relaxed text-ink-2">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="services" aria-labelledby="services-title" className="section bg-paper-2">
        <div className="wrap">
          <SectionHead index={idx()} label="Services" title={<span id="services-title">What this covers</span>} />
          <ul className="mt-14 grid gap-4 md:grid-cols-2">
            {props.services.map((s) => (
              <li key={s.slug} data-spotlight className="card card-hover reveal">
                <Link href={`/services/${s.slug}`} aria-labelledby={`svc-${s.slug}`} className="group relative flex h-full flex-col p-7 sm:p-8">
                  <h3 id={`svc-${s.slug}`} className="text-[1.4rem] leading-tight tracking-[-0.025em]">{s.name}</h3>
                  <p className="mt-3 flex-1 text-[0.98rem] leading-relaxed text-ink-2">{s.lede.split(". ")[0]}.</p>
                  <ul className="mt-6 space-y-1.5">
                    {s.deliverables.slice(0, 4).map((d) => (
                      <li key={d.title} className="flex items-center gap-3 text-[0.9rem] text-ink-2">
                        <span className="h-px w-3 bg-accent" aria-hidden="true" />
                        {d.title}
                      </li>
                    ))}
                  </ul>
                  <span className="link-arrow mt-8 text-ink">
                    {s.name} in detail <Arrow className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {props.comparison && (
        <section aria-labelledby="compare" className="section">
          <div className="wrap">
            <SectionHead index={idx()} label="Trade-offs" title={<span id="compare">{props.comparison.caption}</span>} />
            <div className="card reveal mt-14 overflow-x-auto col-indent" tabIndex={0} role="region" aria-label={`${props.comparison.caption} (scrolls sideways on small screens)`}>
              <table className="w-full min-w-[640px] border-collapse text-left text-[0.95rem]">
                <caption className="sr-only">{props.comparison.caption}</caption>
                <thead>
                  <tr className="border-b border-white/15">
                    <th scope="col" className="label w-40 px-6 pb-4 pt-5 font-normal text-ink-3">
                      <span className="sr-only">Criterion</span>
                    </th>
                    {props.comparison.columns.map((c) => (
                      <th key={c} scope="col" className="pb-4 pr-6 pt-5 font-display text-[1.05rem] font-semibold tracking-[-0.015em] text-ink">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {props.comparison.rows.map((r) => (
                    <tr key={r.label} className="border-b border-white/[0.06] align-top last:border-0">
                      <th scope="row" className="label px-6 py-4 pt-[1.15rem] font-normal text-ink-3">
                        {r.label}
                      </th>
                      {r.cells.map((cell, i) => (
                        <td key={i} className="py-4 pr-6 leading-relaxed text-ink-2">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {props.children}

      {props.work.length > 0 && (
        <section aria-labelledby="work" className="section border-t border-paper-line">
          <div className="wrap">
            <SectionHead index={idx()} label="Proof" title={<span id="work">Case studies</span>} />
            <div className="mt-12 border-t border-white/10">
              {props.work.slice(0, 3).map((cs, i) => (
                <CaseStudyRow key={cs.id} cs={cs} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="process" className="section blueprint">
        <div className="wrap">
          <SectionHead index={idx()} label="Process" title={<span id="process">From brief to handover</span>} />
          <div className="mt-14">
            <ProcessSteps />
          </div>
        </div>
      </section>

      {props.faqs.length > 0 && (
        <section aria-labelledby="faq" className="section">
          <div className="wrap">
            <SectionHead index={idx()} label="FAQ" title={<span id="faq">Common questions</span>} />
            <div className="mt-12 col-indent">
              <FaqList faqs={props.faqs} />
            </div>
          </div>
        </section>
      )}

      <CtaBand body={props.cta.body} whatsapp={props.whatsapp} waLabel={props.cta.offer} waMessage={props.cta.message()} />
    </>
  );
}
