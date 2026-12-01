import Image from "next/image";
import Link from "next/link";
import { CTA } from "@/lib/cta";
import { notFound } from "next/navigation";
import { Breadcrumbs, Markdown } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/primitives";
import { getPost, getPosts, getSettings } from "@/lib/cms/queries";
import { readingMinutes } from "@/lib/markdown";
import { mediaDims, mediaUrl } from "@/lib/media";
import { relatedServices } from "@/lib/related";
import { articleLd, breadcrumbLd, buildMetadata, metaDescription } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const revalidate = 3600;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return {};
  return buildMetadata({
    path: `/blog/${p.slug}`,
    title: p.seo_title || p.title,
    description: metaDescription(p.seo_description || p.excerpt, p.body_md),
    image: mediaUrl(p.cover),
    imageSize: p.cover ? mediaDims(p.cover) : null,
    type: "article",
    publishedTime: p.published_at,
    modifiedTime: p.updated_at,
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [p, settings, all] = await Promise.all([getPost(slug), getSettings(), getPosts()]);
  if (!p) notFound();
  // Internal links: the services this article is about, and other articles on the same subject.
  const related = relatedServices([p.title, p.excerpt, p.tags.join(" "), p.category?.name ?? ""].join(" "));
  const morePosts = all
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({ o, score: (o.category?.id && o.category.id === p.category?.id ? 2 : 0) + o.tags.filter((t) => p.tags.includes(t)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.o);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/blog" },
    { name: p.title, path: `/blog/${p.slug}` },
  ];
  const cover = mediaUrl(p.cover);
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          articleLd({
            title: p.title,
            description: p.excerpt,
            path: `/blog/${p.slug}`,
            image: cover,
            published: p.published_at,
            modified: p.updated_at,
            author: p.author_name,
          }),
        ]}
      />
      <article>
        <header className="hero-glow border-b border-white/[0.06]">
          <div className="wrap pb-16 pt-10 sm:pt-14">
            <Breadcrumbs items={crumbs} />
            <div className="mx-auto mt-12 max-w-3xl">
              <p className="label text-gold">
                {p.category?.name ?? "Insight"} · {readingMinutes(p.body_md)} min read
              </p>
              <h1 className="mt-6 text-h1 text-mist">{p.title}</h1>
              {p.excerpt && <p className="mt-6 text-lede text-mist-2">{p.excerpt}</p>}
              <p className="mt-8 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-mist-3">
                {p.author_name && <>{p.author_name} · </>}
                <time dateTime={p.published_at ?? undefined}>{formatDate(p.published_at)}</time>
              </p>
            </div>
          </div>
        </header>
        {cover && (
          <div className="wrap max-w-5xl pt-12">
            <Image src={cover} alt={p.cover?.alt || p.title} {...mediaDims(p.cover)} sizes="(min-width: 1024px) 960px, 100vw" priority className="h-auto w-full rounded-sm border border-paper-line" />
          </div>
        )}
        <div className="wrap py-16 sm:py-20">
          <Markdown md={p.body_md} className="mx-auto" />
          {p.tags.length > 0 && (
            <p className="mx-auto mt-12 max-w-[68ch] border-t border-paper-line pt-6 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-ink-3">
              Filed under {p.tags.join(" · ")}
            </p>
          )}
          {(related.length > 0 || morePosts.length > 0) && (
            <aside aria-labelledby="related-title" className="mx-auto mt-14 max-w-[68ch] border-t border-paper-line pt-10">
              <h2 id="related-title" className="label text-gold">
                Related
              </h2>
              {related.length > 0 && (
                <ul className="mt-5 space-y-3">
                  {related.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="link-arrow text-ink">
                        {s.name} <span className="text-ink-3">· service</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {morePosts.length > 0 && (
                <ul className="mt-5 space-y-3">
                  {morePosts.map((m) => (
                    <li key={m.slug}>
                      <Link href={`/blog/${m.slug}`} className="link-arrow text-ink-2 hover:text-ink">
                        {m.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          )}
          <div className="mx-auto mt-10 max-w-[68ch]">
            <Link href="/blog" className="link-arrow text-ink-2">
              <span aria-hidden="true">←</span> All insights
            </Link>
          </div>
        </div>
      </article>
      <CtaBand
        title={related[0] ? `Want this applied to your business?` : undefined}
        body={(related[0] ? CTA[related[0].group] : CTA.general).body}
        whatsapp={settings.contact.whatsapp}
        waLabel={(related[0] ? CTA[related[0].group] : CTA.general).offer}
        waMessage={`Hi TRD team, I read "${p.title}" and I'd like to discuss how it applies to us.\n\nWhat we do today:\nWhat we'd like to happen:`}
      />
    </>
  );
}
