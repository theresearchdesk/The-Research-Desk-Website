"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cx, pad2 } from "@/lib/utils";

export interface WebsiteIndexItem {
  slug: string;
  name: string;
  industry: string | null;
  categories: string[];
  technologies: string[];
  year: string | null;
  host: string | null;
  cover: { url: string; width: number; height: number; alt: string } | null;
}

/**
 * Editorial index of built websites. On large screens, the row under the
 * pointer (or keyboard focus) drives a pinned preview; on small screens each
 * row shows its own screenshot inline.
 */
export function WebsiteIndex({ items }: { items: WebsiteIndexItem[] }) {
  const [active, setActive] = useState(0);
  const current = items[active] ?? items[0];
  // The pinned preview only exists when there are screenshots to show.
  const hasCovers = items.some((w) => w.cover);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <ol
        className={cx(
          "border-t border-white/10",
          hasCovers ? "lg:col-span-6" : "lg:col-span-12",
        )}
      >
        {items.map((w, i) => (
          <li key={w.slug} className="border-b border-paper-line">
            <Link
              href={`/websites/${w.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-6"
            >
              <span
                className={cx(
                  "label transition-colors",
                  i === active ? "text-gold-ink" : "text-ink-3",
                )}
              >
                {pad2(i + 1)}
              </span>
              <span>
                <span
                  className={cx(
                    "block font-display text-[1.65rem] leading-tight transition-colors sm:text-[1.9rem]",
                    i === active
                      ? "text-ink"
                      : "text-ink-2 group-hover:text-ink",
                  )}
                >
                  {w.name}
                </span>
                <span className="mt-1.5 block text-[0.9rem] text-ink-3">
                  {[w.industry, w.categories.slice(0, 2).join(" · ")]
                    .filter(Boolean)
                    .join(" — ")}
                </span>
              </span>
              <span className="label text-ink-3">{w.year}</span>
              {w.cover && (
                <span className="col-span-3 mt-5 block overflow-hidden rounded-sm border border-paper-line lg:hidden">
                  <Image
                    src={w.cover.url}
                    alt={w.cover.alt}
                    width={w.cover.width}
                    height={w.cover.height}
                    sizes="100vw"
                    className="h-auto w-full"
                  />
                </span>
              )}
            </Link>
          </li>
        ))}
      </ol>
      {hasCovers && (
        <div className="hidden lg:col-span-6 lg:block">
          <div className="sticky top-28">
            {current?.cover && (
              <figure>
                <div className="overflow-hidden rounded-lg border border-white/10 bg-navy-950 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)]">
                  <div className="flex items-center gap-3 border-b border-navy-line px-4 py-2.5">
                    <span className="flex gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-navy-600" />
                      <span className="h-2 w-2 rounded-full bg-navy-600" />
                      <span className="h-2 w-2 rounded-full bg-navy-600" />
                    </span>
                    <span className="truncate font-mono text-[0.72rem] text-mist-3">
                      {current.host ?? current.slug}
                    </span>
                  </div>
                  <Image
                    key={current.slug}
                    src={current.cover.url}
                    alt={current.cover.alt}
                    width={current.cover.width}
                    height={current.cover.height}
                    sizes="45vw"
                    className="h-auto w-full"
                  />
                </div>
                {current.technologies.length > 0 && (
                  <figcaption className="mt-4 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-ink-3">
                    Built with {current.technologies.slice(0, 5).join(" · ")}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
