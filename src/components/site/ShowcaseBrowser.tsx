"use client";
import { useMemo, useState } from "react";
import { cx } from "@/lib/utils";
import { WebsiteIndex, type WebsiteIndexItem } from "./WebsiteIndex";

export function ShowcaseBrowser({ items }: { items: WebsiteIndexItem[] }) {
  const categories = useMemo(() => [...new Set(items.flatMap((i) => i.categories))].sort(), [items]);
  const [filter, setFilter] = useState<string | null>(null);
  const shown = filter ? items.filter((i) => i.categories.includes(filter)) : items;

  return (
    <div>
      {categories.length > 1 && (
        <div role="group" aria-label="Filter by type" className="mb-10 flex flex-wrap gap-2">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={cx(
                "rounded-sm border px-3 py-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] transition-colors",
                filter === c ? "border-ink bg-ink text-paper" : "border-paper-line text-ink-2 hover:border-ink",
              )}
            >
              {c ?? `All (${items.length})`}
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {shown.length} {shown.length === 1 ? "website" : "websites"} shown
      </p>
      <WebsiteIndex key={filter ?? "all"} items={shown} />
    </div>
  );
}
