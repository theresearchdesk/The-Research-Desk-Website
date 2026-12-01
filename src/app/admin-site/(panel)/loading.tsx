import { Spinner } from "@/components/admin/client";

/** Shown instantly inside the admin shell while the next page loads. */
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="flex items-center gap-3 text-ink-3">
        <Spinner className="h-5 w-5 text-accent" />
        <span className="text-[0.95rem]">Loading…</span>
      </div>
      <div className="mt-8 space-y-3" aria-hidden="true">
        <div className="skeleton h-9 w-72 max-w-full" />
        <div className="skeleton h-4 w-[28rem] max-w-full" />
        <div className="mt-8 overflow-hidden rounded-xl border border-white/[0.06]">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-6 border-b border-white/[0.05] px-5 py-4 last:border-0">
              <div className="skeleton h-4 w-2/5" />
              <div className="skeleton h-4 w-1/6" />
              <div className="skeleton ml-auto h-6 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
