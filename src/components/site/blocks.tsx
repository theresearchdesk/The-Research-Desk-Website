import Image from "next/image";
import Link from "next/link";
import { renderMarkdown } from "@/lib/markdown";
import { mediaDims, mediaUrl } from "@/lib/media";
import { serviceGroups, servicesInGroup } from "@/lib/services";
import { cx, hostOf, pad2 } from "@/lib/utils";
import type { CaseStudy, Faq } from "@/lib/cms/types";
import { Arrow, Tag } from "./primitives";

export function Markdown({
  md,
  className,
  light,
  baseLevel,
}: {
  md: string | null | undefined;
  className?: string;
  light?: boolean;
  baseLevel?: number;
}) {
  const html = renderMarkdown(md, { baseLevel });
  if (!html) return null;
  return (
    <div
      className={cx("prose-trd", light && "prose-light", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function Breadcrumbs({
  items,
}: {
  items: Array<{ name: string; path: string }>;
}) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-mist-3">
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === items.length - 1 ? (
              <span aria-current="page" className="text-mist-2">
                {it.name}
              </span>
            ) : (
              <Link
                href={it.path}
                className="transition-colors hover:text-accent"
              >
                {it.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Dark page header used by every inner page. */
export function PageHero({
  crumbs,
  label,
  title,
  lede,
  children,
}: {
  crumbs: Array<{ name: string; path: string }>;
  label: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="hero-glow relative overflow-hidden border-b border-white/[0.06]">
      <div className="wrap relative pb-16 pt-10 sm:pb-24 sm:pt-14">
        <Breadcrumbs items={crumbs} />
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="label flex items-center gap-2.5 border-t border-white/10 pt-4 text-gold">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-accent"
                aria-hidden="true"
              />
              {label}
            </p>
          </div>
          <div className="lg:col-span-9">
            <h1 className="max-w-[20ch] text-h1">{title}</h1>
            {lede && (
              <div className="mt-7 max-w-[60ch] text-lede text-ink-2">
                {lede}
              </div>
            )}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqList({
  faqs,
}: {
  faqs: Array<Pick<Faq, "id" | "question" | "answer_md">>;
  tone?: "dark" | "light";
}) {
  if (!faqs.length) return null;
  return (
    <div className="space-y-3">
      {faqs.map((f, i) => (
        <details
          key={f.id}
          className="card group reveal open:border-white/[0.14] open:bg-white/[0.035]"
        >
          <summary className="flex cursor-pointer list-none items-start gap-5 px-6 py-5 [&::-webkit-details-marker]:hidden">
            <span className="label mt-1.5 w-7 shrink-0 text-gold">
              {pad2(i + 1)}
            </span>
            <span className="flex-1 font-display text-[1.12rem] font-medium leading-snug tracking-[-0.01em] text-ink">
              {f.question}
            </span>
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 font-mono text-sm leading-none text-ink-3 transition-[transform,color,border-color] group-open:rotate-45 group-open:border-accent/50 group-open:text-accent"
            >
              +
            </span>
          </summary>
          <div className="px-6 pb-6 sm:pl-[4.25rem]">
            <Markdown md={f.answer_md} baseLevel={3} />
          </div>
        </details>
      ))}
    </div>
  );
}

export const processSteps = [
  {
    title: "Brief",
    body: "You describe the problem in your own words: a form, an email or a call. We ask about the process, not just the feature list.",
    artifact: "Written brief",
  },
  {
    title: "Study",
    body: "We look at the real material: your sheets, current tools, sample data and the people involved. Most scope mistakes are avoided here.",
    artifact: "Process map",
  },
  {
    title: "Scope",
    body: "You receive fixed deliverables, a timeline and a price. Nothing is charged and no code is written until you approve it.",
    artifact: "Scope & quotation",
  },
  {
    title: "Build",
    body: "Work happens in stages with a link you can click through, not a status report. Changes are discussed against the scope, openly.",
    artifact: "Staging link",
  },
  {
    title: "Handover",
    body: "Source code, documentation and credentials in your accounts, plus a walkthrough for the people who'll use it.",
    artifact: "Handover pack",
  },
];

export function ProcessSteps({}: { tone?: "dark" | "light" }) {
  return (
    <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {processSteps.map((s, i) => (
        <li
          key={s.title}
          data-spotlight
          className="card card-hover reveal flex flex-col p-6"
        >
          <span className="relative flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-accent/40 bg-navy-900 font-mono text-[0.7rem] text-accent">
              {pad2(i + 1)}
            </span>
            <span className="label text-ink-3">Stage</span>
          </span>
          <h3 className="mt-5 text-h3">{s.title}</h3>
          <p className="mt-3 flex-1 text-[0.94rem] leading-relaxed text-ink-2">
            {s.body}
          </p>
          <p className="mt-6 flex items-center gap-2 border-t border-white/[0.06] pt-4 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-gold">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-sm bg-gold"
            />
            {s.artifact}
          </p>
        </li>
      ))}
    </ol>
  );
}

/** Capabilities as an index of five disciplines (cards), each linking to its services. */
export function CapabilityIndex() {
  return (
    <div className="grid gap-4">
      {serviceGroups.map((g) => {
        const items = servicesInGroup(g.key);
        return (
          <div
            key={g.key}
            data-spotlight
            className="card card-hover reveal grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:gap-12"
          >
            <div className="lg:col-span-5">
              <div className="flex items-baseline gap-4">
                <span className="label text-gold">{g.index}</span>
                <h3 className="text-[1.5rem] leading-tight tracking-[-0.025em]">
                  {g.hub ? (
                    <Link
                      href={g.hub}
                      className="transition-colors hover:text-accent-soft"
                    >
                      {g.name}
                    </Link>
                  ) : (
                    g.name
                  )}
                </h3>
              </div>
              <p className="mt-3 max-w-md pl-8 text-[0.96rem] leading-relaxed text-ink-2">
                {g.statement}
              </p>
            </div>
            <ul className="grid gap-x-8 sm:grid-cols-2 lg:col-span-7">
              {items.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="group/link flex items-center justify-between gap-4 border-b border-white/[0.06] py-3 text-[0.97rem] text-ink-2 transition-colors hover:border-accent/40 hover:text-ink"
                  >
                    <span>{s.name}</span>
                    <Arrow className="text-ink-3 transition-all group-hover/link:translate-x-1 group-hover/link:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function CaseStudyRow({ cs, index }: { cs: CaseStudy; index: number }) {
  const cover = mediaUrl(cs.cover);
  const dims = mediaDims(cs.cover);
  const client = cs.client_confidential
    ? "Confidential client"
    : cs.client_name;
  return (
    <article className="group reveal grid gap-8 border-b border-white/[0.06] py-12 lg:grid-cols-12 lg:gap-12">
      {/* Without a cover image the text takes the full row instead of sitting next to an empty frame. */}
      <div className={cover ? "lg:col-span-5" : "lg:col-span-9"}>
        <p className="label text-ink-3">
          <span className="text-gold">{pad2(index + 1)}</span>
          {cs.industry && <> · {cs.industry.name}</>}
          {cs.year && <> · {cs.year}</>}
        </p>
        <h3 className="mt-4 text-[1.75rem] leading-[1.12] tracking-[-0.03em]">
          <Link
            href={`/case-studies/${cs.slug}`}
            className="transition-colors hover:text-accent-soft"
          >
            {cs.title}
          </Link>
        </h3>
        {client && <p className="mt-2 text-[0.95rem] text-ink-3">{client}</p>}
        <p className="mt-5 max-w-[48ch] text-[1rem] leading-relaxed text-ink-2">
          {cs.summary}
        </p>
        {cs.technologies.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technology">
            {cs.technologies.slice(0, 6).map((t) => (
              <li key={t.id}>
                <Tag>{t.name}</Tag>
              </li>
            ))}
          </ul>
        )}
        <Link
          href={`/case-studies/${cs.slug}`}
          className="link-arrow mt-8 text-ink"
        >
          Read the case study<span className="sr-only">: {cs.title}</span>{" "}
          <Arrow className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      {cover && (
        <div className="lg:col-span-7">
          <Link
            href={`/case-studies/${cs.slug}`}
            tabIndex={-1}
            aria-hidden="true"
            className="card block"
          >
            <Image
              src={cover}
              alt={cs.cover?.alt || ""}
              width={dims.width}
              height={dims.height}
              sizes="(min-width: 1024px) 55vw, 100vw"
              priority={index === 0}
              className="h-auto w-full transition-transform duration-700 ease-[var(--ease-out-quart)] group-hover:scale-[1.015]"
            />
          </Link>
        </div>
      )}
    </article>
  );
}

export function ExternalHost({ url }: { url: string | null }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="link-arrow text-ink"
    >
      {hostOf(url)} <Arrow />
    </a>
  );
}
