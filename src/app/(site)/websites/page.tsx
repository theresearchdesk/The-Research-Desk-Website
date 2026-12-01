import Image from "next/image";
import Link from "next/link";
import { CTA } from "@/lib/cta";
import { PageHero } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { Arrow, ArrowLink, JsonLd, SpecList } from "@/components/site/primitives";
import { ShowcaseBrowser } from "@/components/site/ShowcaseBrowser";
import { toIndexItems } from "@/components/site/website-items";
import { getSettings, getWebsites } from "@/lib/cms/queries";
import { mediaDims, mediaUrl } from "@/lib/media";
import { absoluteUrl, breadcrumbLd, buildMetadata } from "@/lib/seo";
import { hostOf } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/websites",
    title: "Website Showcase — Websites & Platforms Built by TRD",
    description:
      "Company websites, e-commerce stores and web platforms designed and built by The Research Desk, with the industry, scope and technology behind each one.",
  });
}

export default async function WebsitesPage() {
  const [items, settings] = await Promise.all([getWebsites(), getSettings()]);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Websites", path: "/websites" },
  ];
  const spotlight = items.find((w) => w.featured && w.cover) ?? null;
  const rest = spotlight ? items.filter((w) => w.id !== spotlight.id) : items;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          items.length
            ? {
                "@context": "https://schema.org",
                "@type": "ItemList",
                itemListElement: items.map((w, i) => ({ "@type": "ListItem", position: i + 1, name: w.name, url: absoluteUrl(`/websites/${w.slug}`) })),
              }
            : null,
        ]}
      />
      <PageHero
        crumbs={crumbs}
        label="Showcase"
        title="Websites we've designed, built and handed over."
        lede="Each entry lists what we were responsible for and the stack underneath. Live links go to the client's site as it runs today."
      />

      {spotlight && (
        <section aria-labelledby="spotlight" className="border-b border-paper-line bg-paper-2">
          <div className="wrap grid gap-10 py-16 sm:py-20 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-8">
              <Link href={`/websites/${spotlight.slug}`} className="group block overflow-hidden rounded-lg border border-white/10 bg-navy-950 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)]">
                <div className="flex items-center gap-3 border-b border-navy-line px-4 py-2.5">
                  <span className="flex gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-navy-600" />
                    <span className="h-2 w-2 rounded-full bg-navy-600" />
                    <span className="h-2 w-2 rounded-full bg-navy-600" />
                  </span>
                  <span className="font-mono text-[0.72rem] text-mist-3">{hostOf(spotlight.url) || spotlight.slug}</span>
                </div>
                <Image
                  src={mediaUrl(spotlight.cover)!}
                  alt={spotlight.cover?.alt || `${spotlight.name} website`}
                  {...mediaDims(spotlight.cover)}
                  sizes="(min-width: 1024px) 800px, 100vw"
                  priority
                  className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.01]"
                />
              </Link>
            </div>
            <div className="lg:col-span-4">
              <p className="label text-gold-ink">Spotlight</p>
              <h2 id="spotlight" className="mt-4 text-h2 text-ink">
                {spotlight.name}
              </h2>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink-2">{spotlight.summary}</p>
              <div className="mt-8">
                <SpecList
                  items={[
                    { k: "Industry", v: spotlight.industry?.name },
                    { k: "Scope", v: spotlight.scope.join(", ") },
                    { k: "Stack", v: spotlight.technologies.map((t) => t.name).join(", ") },
                    { k: "Launched", v: spotlight.launched_on?.slice(0, 4) },
                  ]}
                />
              </div>
              <Link href={`/websites/${spotlight.slug}`} className="link-arrow mt-8 text-ink">
                View project<span className="sr-only">: {spotlight.name}</span> <Arrow />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section aria-label="All websites" className="section">
        <div className="wrap">
          {items.length === 0 ? (
            <div className="grid gap-10 lg:grid-cols-12">
              <p className="label border-t border-white/10 pt-4 text-ink-3 lg:col-span-3">In preparation</p>
              <div className="lg:col-span-7">
                <h2 className="text-h2 text-ink">The showcase is being assembled.</h2>
                <p className="mt-6 text-lede text-ink-2">
                  We&apos;re adding projects as clients approve them for publication. Ask for links to recent sites relevant to your industry and we&apos;ll
                  send them directly.
                </p>
                <div className="mt-8">
                  <ArrowLink href="/contact" className="text-ink">
                    Ask for examples
                  </ArrowLink>
                </div>
              </div>
            </div>
          ) : (
            <ShowcaseBrowser items={toIndexItems(rest.length ? rest : items)} />
          )}
        </div>
      </section>

      <CtaBand title="Need a website that works as hard as your team?" body={CTA.web.body} whatsapp={settings.contact.whatsapp} waLabel={CTA.web.offer} waMessage={CTA.web.message()} />
    </>
  );
}
