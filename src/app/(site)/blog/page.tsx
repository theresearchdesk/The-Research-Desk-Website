import Link from "next/link";
import { PageHero } from "@/components/site/blocks";
import { CtaBand } from "@/components/site/CtaBand";
import { CTA } from "@/lib/cta";
import { Arrow, ArrowLink, JsonLd } from "@/components/site/primitives";
import { getPosts, getSettings } from "@/lib/cms/queries";
import { breadcrumbLd, buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const revalidate = 3600;

export function generateMetadata() {
  return buildMetadata({
    path: "/blog",
    title: "Insights on Automation, Software & the Web",
    description:
      "Practical articles on Google Sheets and Apps Script automation, workflow tools, client portals, website migrations and running a business on real systems.",
  });
}

export default async function BlogPage() {
  const [posts, settings] = await Promise.all([getPosts(), getSettings()]);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/blog" },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero crumbs={crumbs} label="Insights" title="Notes from building systems." lede="Practical guides and decisions from our work in automation, business software and the web." />
      <section className="section">
        <div className="wrap">
          {posts.length === 0 ? (
            <div className="grid gap-10 lg:grid-cols-12">
              <p className="label border-t border-white/10 pt-4 text-ink-3 lg:col-span-3">No posts yet</p>
              <div className="lg:col-span-7">
                <p className="text-lede text-ink-2">New articles are on the way. Meanwhile, the service pages explain how we approach each type of work.</p>
                <div className="mt-6">
                  <ArrowLink href="/services" className="text-ink">
                    Browse services
                  </ArrowLink>
                </div>
              </div>
            </div>
          ) : (
            <ol className="border-t border-white/10">
              {posts.map((p) => (
                <li key={p.id} className="border-b border-paper-line">
                  <Link href={`/blog/${p.slug}`} className="group grid gap-3 py-9 lg:grid-cols-12 lg:gap-12">
                    <span className="label text-ink-3 lg:col-span-3">
                      {formatDate(p.published_at, { year: "numeric", month: "short", day: "numeric" })}
                      {p.category && <span className="block pt-1.5 text-gold-ink">{p.category.name}</span>}
                    </span>
                    <span className="lg:col-span-8">
                      <span className="block font-display text-[1.8rem] leading-tight text-ink group-hover:underline group-hover:decoration-accent group-hover:decoration-2 group-hover:underline-offset-[6px]">
                        {p.title}
                      </span>
                      {p.excerpt && <span className="mt-3 block max-w-[64ch] text-[1rem] leading-relaxed text-ink-2">{p.excerpt}</span>}
                    </span>
                    <Arrow className="hidden text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-ink lg:col-span-1 lg:mt-3 lg:block" />
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
      <CtaBand
        title="Reading about a problem you have?"
        body={CTA.automation.body}
        whatsapp={settings.contact.whatsapp}
        waLabel={CTA.automation.offer}
        waMessage={CTA.automation.message("after reading your insights")}
      />
    </>
  );
}
