import Image from "next/image";
import Link from "next/link";
import { CTA } from "@/lib/cta";
import { notFound } from "next/navigation";
import { Breadcrumbs, Markdown } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { Arrow, JsonLd, SpecList, Tag } from "@/components/site/primitives";
import { getSettings, getWebsite, getWebsites } from "@/lib/cms/queries";
import { mediaDims, mediaUrl } from "@/lib/media";
import { relatedServices } from "@/lib/related";
import { breadcrumbLd, buildMetadata, creativeWorkLd, metaDescription } from "@/lib/seo";
import { serviceBySlug } from "@/lib/services";
import { hostOf } from "@/lib/utils";

export const revalidate = 3600;

export async function generateStaticParams() {
  const items = await getWebsites();
  return items.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: PageProps<"/websites/[slug]">) {
  const { slug } = await params;
  const w = await getWebsite(slug);
  if (!w) return {};
  return buildMetadata({
    path: `/websites/${w.slug}`,
    title: w.seo_title || `${w.name} Website: Design & Build`,
    description: metaDescription(w.seo_description || w.summary, w.description_md),
    image: mediaUrl(w.cover),
    imageSize: w.cover ? mediaDims(w.cover) : null,
  });
}

export default async function WebsitePage({ params }: PageProps<"/websites/[slug]">) {
  const { slug } = await params;
  const [w, settings] = await Promise.all([getWebsite(slug), getSettings()]);
  if (!w) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Websites", path: "/websites" },
    { name: w.name, path: `/websites/${w.slug}` },
  ];
  const cover = mediaUrl(w.cover);
  const mobile = mediaUrl(w.mobile);
  // Every showcase entry links into the matching service pages (website by default).
  const matched = relatedServices([w.name, w.summary, w.categories.map((c) => c.name).join(" "), w.scope.join(" ")].join(" "), 2);
  const related = [serviceBySlug("website-development")!, ...matched.filter((s) => s.slug !== "website-development")].slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          creativeWorkLd({
            name: w.name,
            description: w.summary,
            path: `/websites/${w.slug}`,
            image: cover,
            dateCreated: w.launched_on,
            keywords: w.technologies.map((t) => t.name),
            url: w.url,
          }),
        ]}
      />
      <section className="hero-glow border-b border-white/[0.06]">
        <div className="wrap pb-14 pt-10 sm:pt-14">
          <Breadcrumbs items={crumbs} />
          <div className="mt-12 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="label text-gold">Website{w.industry && ` · ${w.industry.name}`}</p>
              <h1 className="mt-6 text-h1 text-mist">{w.name}</h1>
              {w.summary && <p className="mt-7 max-w-[58ch] text-lede text-mist-2">{w.summary}</p>}
              {w.url && (
                <a href={w.url} target="_blank" rel="noopener noreferrer" className="btn btn-line-light mt-9">
                  Visit {hostOf(w.url)} <Arrow />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
            <aside className="lg:col-span-5" aria-label="Project details">
              <SpecList
                tone="light"
                items={[
                  { k: "Client", v: w.client_name },
                  { k: "Industry", v: w.industry?.name },
                  { k: "Type", v: w.categories.map((c) => c.name).join(", ") },
                  { k: "Our scope", v: w.scope.join(", ") },
                  { k: "Launched", v: w.launched_on?.slice(0, 7) },
                ]}
              />
              {w.technologies.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technology">
                  {w.technologies.map((t) => (
                    <li key={t.id}>
                      <Tag tone="light">{t.name}</Tag>
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          </div>
        </div>
      </section>

      {(cover || mobile) && (
        <section aria-label="Screens" className="bg-paper-2">
          <div className="wrap grid items-end gap-8 py-12 sm:py-16 lg:grid-cols-12">
            {cover && (
              <div className={mobile ? "lg:col-span-9" : "lg:col-span-12"}>
                <Image src={cover} alt={w.cover?.alt || `${w.name} desktop`} {...mediaDims(w.cover)} sizes="(min-width: 1024px) 940px, 100vw" priority className="h-auto w-full rounded-sm border border-paper-line" />
              </div>
            )}
            {mobile && (
              <div className="mx-auto w-2/3 max-w-[280px] lg:col-span-3 lg:w-full">
                <Image src={mobile} alt={w.mobile?.alt || `${w.name} on mobile`} {...mediaDims(w.mobile, [780, 1688])} sizes="280px" className="h-auto w-full rounded-[1.4rem] border-[6px] border-navy-900" />
              </div>
            )}
          </div>
        </section>
      )}

      <div className="wrap grid gap-12 py-16 sm:py-24 lg:grid-cols-12">
        <div className="lg:col-span-8 lg:col-start-4">
          {w.description_md && <Markdown md={w.description_md} />}
          {w.gallery.length > 0 && (
            <div className="mt-14 grid gap-8 md:grid-cols-2">
              {w.gallery.map((g, i) => (
                <figure key={g.id} className={g.device === "mobile" ? "" : "md:col-span-2"}>
                  <Image
                    src={mediaUrl(g.media)!}
                    alt={g.media.alt || g.caption || `${w.name} screen ${i + 1}`}
                    {...mediaDims(g.media)}
                    sizes="(min-width: 1024px) 840px, 100vw"
                    className="h-auto w-full rounded-sm border border-paper-line"
                  />
                  {g.caption && <figcaption className="mt-3 text-[0.88rem] text-ink-3">{g.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
          {w.case_study && (
            <div className="mt-14 border-t border-white/10 pt-6">
              <p className="label text-ink-3">Full case study</p>
              <Link href={`/case-studies/${w.case_study.slug}`} className="link-arrow mt-3 font-display text-[1.5rem] text-ink">
                {w.case_study.title} <Arrow />
              </Link>
            </div>
          )}
          <nav aria-label="Related services" className="mt-14 border-t border-white/10 pt-6">
            <p className="label text-ink-3">Related services</p>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
              {related.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="link-arrow text-ink">
                    {s.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/web-development" className="link-arrow text-ink-2 hover:text-ink">
                  Web development overview
                </Link>
              </li>
            </ul>
          </nav>
          <div className="mt-10">
            <Link href="/websites" className="link-arrow text-ink-2">
              <span aria-hidden="true">←</span> All websites
            </Link>
          </div>
        </div>
      </div>

      <CtaBand
        title="Want something built to this standard?"
        body={CTA["web-review"].body}
        whatsapp={settings.contact.whatsapp}
        waLabel={CTA["web-review"].offer}
        waMessage={CTA["web-review"].message(`the ${w.name} website you built`)}
      />
    </>
  );
}
