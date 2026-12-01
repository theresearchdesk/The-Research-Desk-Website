import Link from "next/link";
import { CaseStudyRow, FaqList, processSteps } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { Arrow, ArrowLink, JsonLd, SectionHead, Tag, WhatsAppIcon } from "@/components/site/primitives";
import { HeroProductShot } from "@/components/site/HeroProductShot";
import { whatsappLink, type SiteSettings } from "@/lib/site";
import { CTA } from "@/lib/cta";
import { serviceBySlug } from "@/lib/services";
import { WebsiteIndex } from "@/components/site/WebsiteIndex";
import { toIndexItems } from "@/components/site/website-items";
import { getCaseStudies, getFaqsOrDefault, getPageSections, getSettings, getWebsites } from "@/lib/cms/queries";
import { homeSections, resolveSections, rows, str, type ResolvedSection } from "@/lib/cms/sections";
import { buildMetadata, faqLd } from "@/lib/seo";
import { pad2 } from "@/lib/utils";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    path: "/",
    title: "Business Automation & Custom Software | TRD",
    absoluteTitle: true,
    description:
      "The Research Desk builds business automation, Google Sheets and Apps Script systems, client portals, dashboards, SaaS and websites for growing teams.",
  });
}

export default async function HomePage() {
  const [stored, caseStudies, websites, faqs, settings] = await Promise.all([
    getPageSections("home"),
    getCaseStudies({ limit: 4 }),
    getWebsites({ limit: 6 }),
    getFaqsOrDefault("home"),
    getSettings(),
  ]);

  const featuredWork = caseStudies.filter((c) => c.featured).length ? caseStudies.filter((c) => c.featured) : caseStudies;
  const sections = resolveSections(homeSections, stored).filter((s) => {
    if (!s.enabled) return false;
    if (s.key === "work") return featuredWork.length > 0;
    if (s.key === "websites") return websites.length > 0;
    return true;
  });

  // Numbered sections (§ 01, § 02…) follow the visible order, excluding hero and CTA.
  let n = 0;
  const idx = () => pad2(++n);

  const render = (s: ResolvedSection) => {
    const c = s.content;
    switch (s.key) {
      case "hero":
        return <Hero key={s.key} c={c} settings={settings} />;
      case "symptoms":
        return <Symptoms key={s.key} c={c} index={idx()} whatsapp={settings.contact.whatsapp} />;
      case "capabilities":
        return (
          <section key={s.key} aria-labelledby="capabilities" className="section">
            <div className="wrap">
              <SectionHead index={idx()} label="Services" title={<span id="capabilities">{str(c.heading)}</span>} intro={str(c.intro)} />
              <ServiceCards />
            </div>
          </section>
        );
      case "work":
        return (
          <section key={s.key} aria-labelledby="work" className="section">
            <div className="wrap">
              <SectionHead index={idx()} label="Case studies" title={<span id="work">{str(c.heading)}</span>} intro={str(c.intro)} />
              <div className="mt-12 border-t border-white/10">
                {featuredWork.slice(0, 3).map((cs, i) => (
                  <CaseStudyRow key={cs.id} cs={cs} index={i} />
                ))}
              </div>
              <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
                <ArrowLink href="/case-studies" className="text-ink">
                  All case studies
                </ArrowLink>
                <a href={whatsappLink(settings.contact.whatsapp, CTA.general.message("I've looked at your work"))} target="_blank" rel="noopener noreferrer" className="link-arrow text-ink-2 hover:text-ink">
                  Discuss something similar on WhatsApp <Arrow />
                  <span className="sr-only"> (opens WhatsApp in a new tab)</span>
                </a>
              </div>
            </div>
          </section>
        );
      case "websites":
        return (
          <section key={s.key} aria-labelledby="websites" className="section bg-paper-2">
            <div className="wrap">
              <SectionHead index={idx()} label="Websites" title={<span id="websites">{str(c.heading)}</span>} intro={str(c.intro)} />
              <div className="mt-14">
                <WebsiteIndex items={toIndexItems(websites)} />
              </div>
              <div className="mt-10">
                <ArrowLink href="/websites" className="text-ink">
                  The full showcase
                </ArrowLink>
              </div>
            </div>
          </section>
        );
      case "process":
        return (
          <section key={s.key} id="process" aria-labelledby="process-title" className="section blueprint">
            <div className="wrap">
              <SectionHead index={idx()} label="Process" title={<span id="process-title">{str(c.heading)}</span>} intro={str(c.intro)} />
              <ProcessCompact />
            </div>
          </section>
        );
      case "principles":
        return <Principles key={s.key} c={c} index={idx()} />;
      case "stack":
        return <Stack key={s.key} c={c} index={idx()} />;
      case "academic":
        return (
          <section key={s.key} aria-labelledby="academic-band" className="py-14">
            <div className="wrap reveal">
              <div data-spotlight className="card grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <p className="label text-ink-3 lg:col-span-3">Secondary practice</p>
              <div className="lg:col-span-6">
                <h2 id="academic-band" className="text-[1.35rem] leading-snug tracking-[-0.02em]">
                  {str(c.heading)}
                </h2>
                <p className="mt-2 text-[0.98rem] text-ink-2">{str(c.body)}</p>
              </div>
              <div className="lg:col-span-3 lg:text-right">
                <ArrowLink href="/academic" className="text-ink">
                  Research & academic
                </ArrowLink>
              </div>
              </div>
            </div>
          </section>
        );
      case "faq":
        return (
          <section key={s.key} aria-labelledby="faq" className="section">
            <JsonLd data={faqLd(faqs.slice(0, 6))} />
            <div className="wrap">
              <SectionHead index={idx()} label="FAQ" title={<span id="faq">{str(c.heading)}</span>} />
              <div className="mt-12 col-indent">
                <FaqList faqs={faqs.slice(0, 6)} />
              </div>
            </div>
          </section>
        );
      case "cta":
        return <CtaBand key={s.key} title={str(c.heading)} body={str(c.body)} whatsapp={settings.contact.whatsapp} />;
      default:
        return null;
    }
  };

  return <>{sections.map(render)}</>;
}

const PILLARS = [
  { href: "/automation", name: "Automation", desc: "Sheets, Apps Script and workflows" },
  { href: "/services#software", name: "Software", desc: "Portals, admin panels and SaaS" },
  { href: "/web-development", name: "Web development", desc: "Websites, stores and web apps" },
  { href: "/services/internal-business-systems", name: "Business systems", desc: "Dashboards, integrations and AI" },
];

function Hero({ c, settings }: { c: Record<string, unknown>; settings: SiteSettings }) {
  return (
    <section className="hero-glow relative overflow-hidden border-b border-white/[0.06]">
      <div className="wrap relative pt-12 sm:pt-16 lg:pt-16">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <h1 className="max-w-[15ch] text-display lg:text-[4.6rem]">{str(c.heading)}</h1>
            <p className="mt-7 max-w-[44ch] text-lede text-ink-2">{str(c.subheading)}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a href={whatsappLink(settings.contact.whatsapp, CTA.general.message())} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                <WhatsAppIcon />
                {str(c.primaryLabel, "Discuss your project")}
                <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
              </a>
              <Link href={str(c.secondaryHref, "/case-studies")} className="btn btn-line-light">
                {str(c.secondaryLabel, "See our work")} <Arrow />
              </Link>
            </div>
            <p className="mt-5 text-[0.85rem] text-ink-3">Free first conversation · No obligation · NDA on request</p>
          </div>
          <div className="lg:col-span-5">
            <HeroProductShot className="mx-auto w-full max-w-[560px]" />
          </div>
        </div>
        <nav aria-label="What we do" className="mt-14 lg:mt-12">
          <ul className="grid grid-cols-2 border-t border-white/[0.08] lg:grid-cols-4">
            {PILLARS.map((p, i) => (
              <li key={p.href} className="border-b border-white/[0.06] even:border-l even:border-l-white/[0.06] lg:border-b-0 lg:border-l lg:border-l-white/[0.06] lg:first:border-l-0">
                <Link href={p.href} className="group block px-1 py-6 sm:px-5 sm:py-7 lg:first:pl-0">
                  <span className="label text-gold">{pad2(i + 1)}</span>
                  <span className="mt-2 flex items-center gap-2 font-display text-[1.15rem] font-semibold tracking-[-0.02em] text-ink sm:text-[1.3rem]">
                    {p.name}
                    <Arrow className="text-ink-3 transition-all group-hover:translate-x-1 group-hover:text-accent" />
                  </span>
                  <span className="mt-1 block text-[0.85rem] leading-snug text-ink-3">{p.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}

/** Four service cards: each discipline, its headline services, and a way in. */
const SERVICE_CARDS = [
  { href: "/automation", name: "Automation", cta: "Explore automation", line: "Remove the manual work between your tools.", slugs: ["google-sheets-automation", "google-apps-script-development", "dashboard-development", "business-process-automation"] },
  { href: "/services#software", name: "Software development", cta: "Explore software", line: "The internal systems your team runs the business on.", slugs: ["client-portal-development", "admin-panel-development", "internal-business-systems", "custom-saas-development"] },
  { href: "/web-development", name: "Web development", cta: "Explore web development", line: "Websites and platforms engineered, not assembled.", slugs: ["website-development", "ecommerce-development", "web-application-development"] },
  { href: "/services#ai", name: "AI, integrations & consulting", cta: "Explore AI & integrations", line: "Connect your systems and decide what to build first.", slugs: ["ai-automation", "api-integration", "technical-consulting"] },
];

function ServiceCards() {
  return (
    <ul className="mt-14 grid gap-4 md:grid-cols-2">
      {SERVICE_CARDS.map((card, i) => (
        <li key={card.href} data-spotlight className="card card-hover reveal group/card flex flex-col p-7 sm:p-9">
          <span className="label text-gold">{pad2(i + 1)}</span>
          <h3 className="mt-4 text-[1.6rem] leading-tight tracking-[-0.03em]">
            <Link href={card.href} className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft">
              {card.name}
              <Arrow className="h-4 w-4 text-accent transition-transform group-hover/card:translate-x-1" />
            </Link>
          </h3>
          <p className="mt-2 text-[1rem] text-ink-2">{card.line}</p>
          <ul className="mt-7 flex flex-1 flex-wrap content-start gap-2">
            {card.slugs.map((slug) => {
              const svc = serviceBySlug(slug);
              return svc ? (
                <li key={slug}>
                  <Link
                    href={`/services/${slug}`}
                    className="group/chip inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.06] py-1.5 pl-3.5 pr-3 text-[0.87rem] text-ink transition-colors hover:border-accent/60 hover:bg-accent/[0.14] focus-visible:border-accent"
                  >
                    {svc.name}
                    <svg viewBox="0 0 12 12" className="h-3 w-3 text-accent transition-transform group-hover/chip:translate-x-0.5" fill="none" aria-hidden="true">
                      <path d="M4.5 2.5 8 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </li>
              ) : null;
            })}
          </ul>
          <Link href={card.href} className="btn btn-line-light mt-8 self-start py-2.5 text-[0.9rem]">
            {card.cta} <Arrow />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Symptoms({ c, index, whatsapp }: { c: Record<string, unknown>; index: string; whatsapp: string }) {
  const cards = rows<{ before: string; after: string }>(c.rows).slice(0, 6);
  return (
    <section aria-labelledby="symptoms" className="section bg-paper-2">
      <div className="wrap">
        <SectionHead index={index} label="The problem" title={<span id="symptoms">{str(c.heading)}</span>} />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2">
          {cards.map((r, i) => (
            <li key={i} className="card reveal p-6 sm:p-7">
              <p className="text-[0.98rem] leading-relaxed text-ink-3">
                <span className="sr-only">Today: </span>
                {r.before}
              </p>
              <p className="mt-4 flex gap-3 border-t border-white/[0.06] pt-4 text-[1.02rem] leading-relaxed text-ink">
                <span className="sr-only">With a system: </span>
                <span className="mt-[0.72em] inline-block h-0.5 w-3 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <span>{r.after}</span>
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-6">
          <a href={whatsappLink(whatsapp, CTA.automation.message())} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
            <WhatsAppIcon /> {CTA.automation.offer}
            <span className="sr-only"> (opens WhatsApp in a new tab)</span>
          </a>
          <p className="text-[0.9rem] text-ink-3">Tell us which one. We&apos;ll reply with what we&apos;d automate first.</p>
        </div>
      </div>
    </section>
  );
}

/** The five stages at a glance: name and the document each one produces. */
function ProcessCompact() {
  return (
    <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-5">
      {processSteps.map((step, i) => (
        <li key={step.title} className="reveal flex items-center gap-4 bg-navy-900 px-5 py-4 sm:block sm:p-6">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/40 font-mono text-[0.7rem] text-accent">{pad2(i + 1)}</span>
          <h3 className="text-[1.1rem] font-semibold tracking-[-0.02em] sm:mt-5 sm:text-[1.2rem]">{step.title}</h3>
          <p className="ml-auto font-mono text-[0.65rem] uppercase tracking-[0.12em] text-gold sm:ml-0 sm:mt-2 sm:text-[0.7rem]">{step.artifact}</p>
        </li>
      ))}
    </ol>
  );
}

function Principles({ c, index }: { c: Record<string, unknown>; index: string }) {
  const items = rows<{ title: string; body: string }>(c.items).slice(0, 4);
  return (
    <section aria-labelledby="principles" className="section">
      <div className="wrap">
        <SectionHead index={index} label="Commitments" title={<span id="principles">{str(c.heading)}</span>} />
        <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => (
            <li key={p.title} className="reveal border-t border-white/10 pt-5">
              <h3 className="text-[1.15rem] font-semibold tracking-[-0.02em]">{p.title}</h3>
              <p className="mt-2 text-[0.94rem] leading-relaxed text-ink-2">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Stack({ c, index }: { c: Record<string, unknown>; index: string }) {
  const groups = rows<{ layer: string; items: string }>(c.groups);
  return (
    <section aria-labelledby="stack" className="section bg-paper-2">
      <div className="wrap">
        <SectionHead index={index} label="Technology" title={<span id="stack">{str(c.heading)}</span>} />
        <dl className="card reveal mt-14 col-indent">
          {groups.map((g) => (
            <div key={g.layer} className="grid gap-3 border-b border-white/[0.06] px-6 py-5 last:border-0 sm:grid-cols-[10rem_1fr] sm:gap-8">
              <dt className="label pt-1.5 text-ink-3">{g.layer}</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {String(g.items)
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean)
                    .map((x) => (
                      <li key={x}>
                        <Tag>{x}</Tag>
                      </li>
                    ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
