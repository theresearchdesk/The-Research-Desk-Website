import Link from "next/link";
import { CaseStudyRow, PageHero } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { CTA } from "@/lib/cta";
import { ArrowLink, JsonLd } from "@/components/site/primitives";
import { getCaseStudies, getSettings } from "@/lib/cms/queries";
import { absoluteUrl, breadcrumbLd, buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/case-studies",
    title: "Case Studies — Automation, Software & Web Projects",
    description:
      "How TRD solved real operational problems: the brief, the process, the system we built, its architecture, screenshots, technology stack and outcome.",
  });
}

export default async function CaseStudiesPage() {
  const [items, settings] = await Promise.all([getCaseStudies(), getSettings()]);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Case studies", path: "/case-studies" },
  ];

  const groups = new Map<string, typeof items>();
  for (const cs of items) {
    const key = cs.category?.name ?? "Projects";
    groups.set(key, [...(groups.get(key) ?? []), cs]);
  }

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          items.length
            ? {
                "@context": "https://schema.org",
                "@type": "ItemList",
                itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.title, url: absoluteUrl(`/case-studies/${c.slug}`) })),
              }
            : null,
        ]}
      />
      <PageHero
        crumbs={crumbs}
        label="Case studies"
        title="The problem, the system, and what changed."
        lede="Every case study follows the same structure: the brief as the client described it, how we worked, what we built, how it's put together, and the outcome. Figures are published only when they can be verified."
      >
        {groups.size > 1 && (
          <nav aria-label="Categories" className="mt-10 flex flex-wrap gap-2">
            {[...groups.keys()].map((g) => (
              <a key={g} href={`#${encodeURIComponent(g)}`} className="rounded-sm border border-navy-line px-3 py-2 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-mist-2 hover:border-gold hover:text-gold">
                {g} ({groups.get(g)!.length})
              </a>
            ))}
          </nav>
        )}
      </PageHero>

      {items.length === 0 ? (
        <section className="section">
          <div className="wrap grid gap-10 lg:grid-cols-12">
            <p className="label border-t border-white/10 pt-4 text-ink-3 lg:col-span-3">In preparation</p>
            <div className="lg:col-span-7">
              <h2 className="text-h2 text-ink">Case studies are being written up with our clients.</h2>
              <p className="mt-6 text-lede text-ink-2">
                We publish a project only with the client&apos;s permission, real screenshots and figures we can stand behind. In the meantime you can browse
                the websites we&apos;ve shipped, or ask us for a walkthrough of a comparable system on a call.
              </p>
              <div className="mt-8 flex flex-wrap gap-6">
                <ArrowLink href="/websites" className="text-ink">
                  Website showcase
                </ArrowLink>
                <Link href="/contact" className="link-arrow text-ink">
                  Request a walkthrough
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : (
        [...groups.entries()].map(([name, list], gi) => (
          <section key={name} id={encodeURIComponent(name)} aria-label={name} className={gi % 2 ? "section bg-paper-2" : "section"}>
            <div className="wrap">
              <h2 className={groups.size > 1 ? "label text-ink-3" : "sr-only"}>{name}</h2>
              <div className="mt-6 border-t border-white/10">
                {list.map((cs, i) => (
                  <CaseStudyRow key={cs.id} cs={cs} index={i} />
                ))}
              </div>
            </div>
          </section>
        ))
      )}

      <CtaBand title="Have a similar problem?" body={CTA.general.body} whatsapp={settings.contact.whatsapp} waLabel="Tell us about yours on WhatsApp" waMessage={CTA.general.message("I've read your case studies")} />
    </>
  );
}
