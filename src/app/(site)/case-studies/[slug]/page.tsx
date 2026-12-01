import Image from "next/image";
import Link from "next/link";
import { CTA } from "@/lib/cta";
import { notFound } from "next/navigation";
import { Breadcrumbs, Markdown } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { Arrow, JsonLd, SpecList, Tag } from "@/components/site/primitives";
import { getCaseStudies, getCaseStudy, getSettings } from "@/lib/cms/queries";
import { mediaDims, mediaUrl } from "@/lib/media";
import { breadcrumbLd, buildMetadata, caseStudyLd, metaDescription } from "@/lib/seo";
import { serviceBySlug } from "@/lib/services";
import { hostOf, pad2 } from "@/lib/utils";

export const revalidate = 3600;

export async function generateStaticParams() {
  const items = await getCaseStudies();
  return items.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  const cs = await getCaseStudy(slug);
  if (!cs) return {};
  return buildMetadata({
    path: `/case-studies/${cs.slug}`,
    title: cs.seo_title || (cs.title.length > 38 ? `${cs.title.slice(0, 38).replace(/\s+\S*$/, "")}… | Case Study` : `${cs.title} | Case Study`),
    description: metaDescription(cs.seo_description || cs.summary, cs.problem_md),
    image: mediaUrl(cs.og) || mediaUrl(cs.cover),
    imageSize: cs.og ? mediaDims(cs.og) : cs.cover ? mediaDims(cs.cover) : null,
    type: "article",
    publishedTime: cs.published_at,
    modifiedTime: cs.updated_at,
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  const [cs, all, settings] = await Promise.all([getCaseStudy(slug), getCaseStudies(), getSettings()]);
  if (!cs) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Case studies", path: "/case-studies" },
    { name: cs.title, path: `/case-studies/${cs.slug}` },
  ];
  const cover = mediaUrl(cs.cover);
  const coverDims = mediaDims(cs.cover);
  const archImg = mediaUrl(cs.architecture_image);
  const i = all.findIndex((c) => c.slug === cs.slug);
  const next = all.length > 1 ? all[(i + 1) % all.length] : null;
  const linkedServices = cs.service_slugs.map(serviceBySlug).filter((s): s is NonNullable<typeof s> => Boolean(s));

  const chapters = [
    { id: "problem", title: "Problem", md: cs.problem_md },
    { id: "process", title: "Process", md: cs.process_md },
    { id: "solution", title: "Solution", md: cs.solution_md },
    { id: "architecture", title: "Architecture", md: cs.architecture_md, image: archImg },
    { id: "screenshots", title: "Screenshots", gallery: cs.gallery },
    { id: "outcome", title: "Outcome", md: cs.outcome_md },
  ].filter((c) => (c.md && c.md.trim()) || c.image || (c.gallery && c.gallery.length));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          caseStudyLd({
            title: cs.title,
            description: cs.summary,
            path: `/case-studies/${cs.slug}`,
            image: cover,
            published: cs.published_at,
            modified: cs.updated_at,
            services: cs.service_slugs,
            liveUrl: cs.live_url,
            clientName: cs.client_confidential ? null : cs.client_name,
            keywords: cs.technologies.map((t) => t.name),
          }),
        ]}
      />

      <section className="hero-glow border-b border-white/[0.06]">
        <div className="wrap pb-16 pt-10 sm:pt-14">
          <Breadcrumbs items={crumbs} />
          <div className="mt-12 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="label text-gold">
                Case study{cs.category && ` · ${cs.category.name}`}
              </p>
              <h1 className="mt-6 text-h1 text-mist">{cs.title}</h1>
              {cs.summary && <p className="mt-7 max-w-[58ch] text-lede text-mist-2">{cs.summary}</p>}
            </div>
            <aside className="lg:col-span-5" aria-label="Project details">
              <SpecList
                tone="light"
                items={[
                  { k: "Client", v: cs.client_confidential ? "Confidential" : cs.client_name },
                  { k: "Industry", v: cs.industry?.name },
                  { k: "Year", v: cs.year },
                  { k: "Duration", v: cs.duration },
                  { k: "Engagement", v: cs.engagement },
                  {
                    k: "Services",
                    v: linkedServices.length ? (
                      <span className="flex flex-col gap-1">
                        {linkedServices.map((s) => (
                          <Link key={s.slug} href={`/services/${s.slug}`} className="hover:text-gold">
                            {s.name}
                          </Link>
                        ))}
                      </span>
                    ) : null,
                  },
                  {
                    k: "Live",
                    v: cs.live_url ? (
                      <a href={cs.live_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-gold">
                        {hostOf(cs.live_url)} <Arrow />
                      </a>
                    ) : null,
                  },
                ]}
              />
              {cs.technologies.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technology stack">
                  {cs.technologies.map((t) => (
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

      {cover && (
        <div className="bg-paper-2">
          <div className="wrap py-10 sm:py-14">
            <Image
              src={cover}
              alt={cs.cover?.alt || `${cs.title} — overview`}
              width={coverDims.width}
              height={coverDims.height}
              sizes="(min-width: 1344px) 1248px, 100vw"
              priority
              className="h-auto w-full rounded-sm border border-paper-line"
            />
          </div>
        </div>
      )}

      {cs.metrics.length > 0 && (
        <section aria-label="Results" className="border-b border-paper-line">
          <dl className="wrap grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {cs.metrics.map((m, k) => (
              <div key={k} className="card p-6">
                <dt className="label text-ink-3">{m.label}</dt>
                <dd className="mt-3 font-display text-[2rem] font-semibold leading-none tracking-[-0.03em] text-ink">{m.value}</dd>
                {m.context && <dd className="mt-2 text-[0.88rem] text-ink-3">{m.context}</dd>}
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="wrap grid gap-12 py-16 sm:py-24 lg:grid-cols-12">
        <nav aria-label="Contents" className="hidden lg:col-span-3 lg:block">
          <ol className="sticky top-28 space-y-3 border-t border-white/10 pt-4">
            {chapters.map((c, k) => (
              <li key={c.id}>
                <a href={`#${c.id}`} className="flex gap-3 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-ink-3 hover:text-ink">
                  <span className="text-gold-ink">{pad2(k + 1)}</span>
                  {c.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="space-y-20 lg:col-span-9">
          {chapters.map((c, k) => (
            <section key={c.id} id={c.id} aria-labelledby={`${c.id}-h`} className="scroll-mt-28">
              <p className="label text-gold-ink">§ {pad2(k + 1)}</p>
              <h2 id={`${c.id}-h`} className="mt-3 text-h2 text-ink">
                {c.title}
              </h2>
              {c.md && <Markdown md={c.md} className="mt-6" baseLevel={3} />}
              {c.image && (
                <figure className="mt-8">
                  <Image
                    src={c.image}
                    alt={cs.architecture_image?.alt || `${cs.title} — architecture diagram`}
                    {...mediaDims(cs.architecture_image)}
                    sizes="(min-width: 1024px) 900px, 100vw"
                    className="h-auto w-full rounded-sm border border-paper-line bg-paper-2"
                  />
                  {cs.architecture_image?.caption && <figcaption className="mt-3 text-[0.88rem] text-ink-3">{cs.architecture_image.caption}</figcaption>}
                </figure>
              )}
              {c.gallery && c.gallery.length > 0 && (
                <div className="mt-8 grid gap-8 md:grid-cols-2">
                  {c.gallery.map((g, gi) => {
                    const url = mediaUrl(g.media)!;
                    const wide = gi === 0 || (g.media.width ?? 0) > (g.media.height ?? 0) * 1.6;
                    return (
                      <figure key={g.id} className={wide ? "md:col-span-2" : ""}>
                        <Image
                          src={url}
                          alt={g.media.alt || g.caption || `${cs.title} screenshot ${gi + 1}`}
                          {...mediaDims(g.media)}
                          sizes={wide ? "(min-width: 1024px) 900px, 100vw" : "(min-width: 768px) 450px, 100vw"}
                          className="h-auto w-full rounded-sm border border-paper-line"
                        />
                        {(g.caption || g.media.caption) && (
                          <figcaption className="mt-3 flex gap-3 text-[0.88rem] text-ink-3">
                            <span className="label text-gold-ink">Fig. {gi + 1}</span>
                            {g.caption || g.media.caption}
                          </figcaption>
                        )}
                      </figure>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      {next && next.slug !== cs.slug && (
        <section className="border-t border-paper-line bg-paper-2">
          <Link href={`/case-studies/${next.slug}`} className="wrap group flex flex-col gap-3 py-14 sm:flex-row sm:items-center sm:justify-between">
            <span>
              <span className="label text-ink-3">Next case study</span>
              <span className="mt-2 block font-display text-[1.9rem] leading-tight text-ink group-hover:underline group-hover:decoration-accent group-hover:decoration-2 group-hover:underline-offset-8">
                {next.title}
              </span>
            </span>
            <Arrow className="h-5 w-5 text-ink transition-transform group-hover:translate-x-1" />
          </Link>
        </section>
      )}

      <CtaBand
        title="Have a similar problem?"
        body={(linkedServices[0] ? CTA[linkedServices[0].group] : CTA.general).body}
        whatsapp={settings.contact.whatsapp}
        waLabel="Tell us about yours on WhatsApp"
        waMessage={`Hi TRD team, I read your case study "${cs.title}". We have a similar situation.\n\nWhat we do today:\nWhat we'd like to happen:\nTools we use:`}
      />
    </>
  );
}
