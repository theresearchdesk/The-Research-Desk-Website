import Link from "next/link";
import { PageHero } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { CTA } from "@/lib/cta";
import { Arrow, ArrowLink, JsonLd } from "@/components/site/primitives";
import { getSettings } from "@/lib/cms/queries";
import { absoluteUrl, breadcrumbLd, buildMetadata } from "@/lib/seo";
import { serviceGroups, services, servicesInGroup } from "@/lib/services";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/services",
    title: "Automation, Software & Web Development Services",
    description:
      "All TRD services: Google Sheets and workflow automation, client and admin portals, SaaS, dashboards, web development, API integrations and AI automation.",
  });
}

export default async function ServicesPage() {
  const settings = await getSettings();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ];
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Services",
            itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: absoluteUrl(`/services/${s.slug}`) })),
          },
        ]}
      />
      <PageHero
        crumbs={crumbs}
        label="Service architecture"
        title="Everything we build, organised by the problem it solves."
        lede="Five disciplines. Most engagements combine two or three: an automation feeding a dashboard, a portal on top of an internal system, a website with an admin behind it."
      >
        <nav aria-label="Service groups" className="mt-10 flex flex-wrap gap-2">
          {serviceGroups.map((g) => (
            <a key={g.key} href={`#${g.key}`} className="rounded-sm border border-navy-line px-3 py-2 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-mist-2 hover:border-gold hover:text-gold">
              {g.index} {g.name}
            </a>
          ))}
          <a href="#research" className="rounded-sm border border-navy-line px-3 py-2 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-mist-3 hover:border-gold hover:text-gold">
            06 Research
          </a>
        </nav>
      </PageHero>

      {serviceGroups.map((g, gi) => (
        <section key={g.key} id={g.key} aria-labelledby={`${g.key}-title`} className={gi % 2 ? "section bg-paper-2" : "section"}>
          <div className="wrap grid gap-12 lg:grid-cols-12">
            <header className="lg:col-span-4">
              <p className="label border-t border-white/10 pt-4 text-gold-ink">§ {g.index}</p>
              <h2 id={`${g.key}-title`} className="mt-5 text-h2 text-ink">
                {g.name}
              </h2>
              <p className="mt-4 font-display text-[1.25rem] leading-snug text-ink-2">{g.statement}</p>
              <p className="mt-5 text-[0.98rem] leading-relaxed text-ink-2">{g.summary}</p>
              {g.hub && (
                <div className="mt-7">
                  <ArrowLink href={g.hub} className="text-ink">
                    {g.name} overview
                  </ArrowLink>
                </div>
              )}
            </header>
            <ul className="border-t border-white/10 lg:col-span-8">
              {servicesInGroup(g.key).map((s) => (
                <li key={s.slug} className="border-b border-paper-line">
                  <Link href={`/services/${s.slug}`} className="group grid gap-2 py-7 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-8">
                    <span>
                      <span className="block font-display text-[1.55rem] leading-tight text-ink group-hover:underline group-hover:decoration-accent group-hover:decoration-2 group-hover:underline-offset-[6px]">
                        {s.name}
                      </span>
                      <span className="mt-2 block max-w-[60ch] text-[0.98rem] leading-relaxed text-ink-2">{s.metaDescription}</span>
                    </span>
                    <Arrow className="mt-3 hidden text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-ink sm:block" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section id="research" aria-labelledby="research-title" className="border-t border-paper-line">
        <div className="wrap grid gap-8 py-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="label border-t border-white/10 pt-4 text-ink-3">§ 06 · Secondary practice</p>
            <h2 id="research-title" className="mt-5 text-[1.9rem] leading-tight text-ink">
              Research & Academic
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="max-w-[62ch] text-[1.02rem] leading-relaxed text-ink-2">
              Research guidance, methodology and statistics tutoring (SPSS, NVivo, R), thesis mentoring, proofreading and presentation coaching for
              students, researchers and organisations.
            </p>
            <div className="mt-6">
              <ArrowLink href="/academic" className="text-ink">
                Research guidance & tutoring
              </ArrowLink>
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="Not sure which service fits?" body={CTA.consulting.body} whatsapp={settings.contact.whatsapp} waLabel={CTA.consulting.offer} waMessage={CTA.consulting.message()} />
    </>
  );
}
