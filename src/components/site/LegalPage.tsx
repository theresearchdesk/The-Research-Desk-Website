import { JsonLd } from "./primitives";
import { PageHero } from "./blocks";
import { breadcrumbLd } from "@/lib/seo";

/** Shared layout for legal pages: hero, contents list and readable prose. */
export function LegalPage({
  path,
  title,
  lede,
  sections,
}: {
  path: string;
  title: string;
  lede: string;
  sections: Array<{ id: string; title: string; body: React.ReactNode }>;
}) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: title, path },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero crumbs={crumbs} label="Legal" title={title} lede={lede} />
      <div className="wrap grid gap-12 py-16 sm:py-20 lg:grid-cols-12">
        <nav aria-label="Contents" className="hidden lg:col-span-3 lg:block">
          <ol className="sticky top-28 space-y-2.5 border-t border-white/10 pt-4">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex gap-3 text-[0.88rem] text-ink-3 transition-colors hover:text-ink">
                  <span className="font-mono text-[0.72rem] text-gold">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="prose-trd lg:col-span-8 lg:col-start-5">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2 className={i === 0 ? "!mt-0" : undefined}>
                {i + 1}. {s.title}
              </h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
